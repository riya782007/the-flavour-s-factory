// Postgres store (Supabase or Neon). Uses DATABASE_URL; the browser never talks to the DB.
// Apply supabase/migrations/*.sql first.
import postgres from "postgres";
import { categories as seedCategories, menuItems as seedItems } from "../menu-seed";
import type { Customer, LedgerEntry, MenuCategory, MenuItem, MessageLog, Offer, Order, Settings } from "../types";
import { defaultOffers, defaultSettings } from "./defaults";
import type { NewOrder, Store } from "./types";

type Sql = ReturnType<typeof postgres>;
const g = globalThis as unknown as { __ffsql?: Sql };
function sql(): Sql {
  if (!g.__ffsql) {
    g.__ffsql = postgres(process.env.DATABASE_URL!, {
      prepare: false, // works with Supabase's transaction pooler (port 6543)
      max: 3,
      idle_timeout: 20,
      ssl: process.env.DATABASE_SSL === "disable" ? false : "require",
    });
  }
  return g.__ffsql;
}

// postgres.js wants its own JSON type for jsonb parameters.
const j = (v: unknown) => sql().json(v as Parameters<Sql["json"]>[0]);

let seeded = false;
async function ensureSeed() {
  if (seeded) return;
  const db = sql();
  const [{ n }] = await db<{ n: number }[]>`select count(*)::int as n from menu_items`;
  if (n === 0) {
    for (const c of seedCategories) await db`insert into menu_categories (id, name, emoji, sort) values (${c.id}, ${c.name}, ${c.emoji}, ${c.sort}) on conflict do nothing`;
    for (const it of seedItems) await db`insert into menu_items (id, category_id, sort, data) values (${it.id}, ${it.categoryId}, ${it.sort}, ${j(it)}) on conflict do nothing`;
    for (const o of defaultOffers) await db`insert into offers (id, code, data) values (${o.id}, ${o.code}, ${j(o)}) on conflict do nothing`;
  }
  await db`insert into settings (id, data) values (1, ${j(defaultSettings)}) on conflict do nothing`;
  seeded = true;
}

interface OrderRow { id: string; token: number; created_at: Date; updated_at: Date; data: Order }
const toOrder = (r: OrderRow): Order => ({ ...r.data, id: r.id, token: r.token, createdAt: r.created_at.toISOString(), updatedAt: r.updated_at.toISOString() });

interface CustomerRow { data: Customer; points_balance: number; lifetime_points: number }
const toCustomer = (r: CustomerRow): Customer => ({ ...r.data, pointsBalance: r.points_balance, lifetimePoints: r.lifetime_points });

export const postgresStore: Store = {
  kind: "postgres",
  async getMenu() {
    await ensureSeed();
    const cats = await sql()<MenuCategory[]>`select id, name, emoji, sort from menu_categories order by sort`;
    const rows = await sql()<{ data: MenuItem }[]>`select data from menu_items order by sort`;
    return { categories: [...cats], items: rows.map((r) => r.data) };
  },
  async updateItem(id, patch) {
    const rows = await sql()<{ data: MenuItem }[]>`update menu_items set data = data || ${j(patch)}, updated_at = now() where id = ${id} returning data`;
    return rows[0]?.data ?? null;
  },
  async listOffers() {
    await ensureSeed();
    const rows = await sql()<{ data: Offer }[]>`select data from offers order by created_at`;
    return rows.map((r) => r.data);
  },
  async getOfferByCode(code) {
    const rows = await sql()<{ data: Offer }[]>`select data from offers where upper(code) = upper(${code})`;
    return rows[0]?.data ?? null;
  },
  async upsertOffer(o) {
    await sql()`insert into offers (id, code, data) values (${o.id}, ${o.code}, ${j(o)})
      on conflict (id) do update set code = excluded.code, data = excluded.data`;
    return o;
  },
  async getSettings() {
    await ensureSeed();
    const rows = await sql()<{ data: Settings }[]>`select data from settings where id = 1`;
    return { ...defaultSettings, ...(rows[0]?.data ?? {}) };
  },
  async updateSettings(patch) {
    const rows = await sql()<{ data: Settings }[]>`update settings set data = data || ${j(patch)} where id = 1 returning data`;
    return { ...defaultSettings, ...rows[0].data };
  },
  async createOrder(o: NewOrder) {
    const rows = await sql().begin(async (tx) => {
      // One lock per IST day so two orders never get the same token.
      await tx`select pg_advisory_xact_lock(hashtext('ff_token_' || (now() at time zone 'Asia/Kolkata')::date::text))`;
      return tx<OrderRow[]>`
        insert into orders (token, token_day, status, payment_status, customer_phone, razorpay_order_id, total_paise, data)
        values (
          (select coalesce(max(token), 100) + 1 from orders where token_day = (now() at time zone 'Asia/Kolkata')::date),
          (now() at time zone 'Asia/Kolkata')::date,
          ${o.status}, ${o.paymentStatus}, ${o.customerPhone ?? null}, ${o.razorpayOrderId ?? null}, ${o.totalPaise}, ${j(o)}
        ) returning id, token, created_at, updated_at, data`;
    });
    return toOrder(rows[0] as unknown as OrderRow);
  },
  async getOrder(id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const rows = await sql()<OrderRow[]>`select id, token, created_at, updated_at, data from orders where id = ${id}`;
    return rows[0] ? toOrder(rows[0]) : null;
  },
  async findOrderByRazorpayId(rid) {
    const rows = await sql()<OrderRow[]>`select id, token, created_at, updated_at, data from orders where razorpay_order_id = ${rid}`;
    return rows[0] ? toOrder(rows[0]) : null;
  },
  async listOrders({ sinceIso, statuses, limit = 200 }) {
    const db = sql();
    const rows = await db<OrderRow[]>`
      select id, token, created_at, updated_at, data from orders
      where (${sinceIso ?? null}::timestamptz is null or created_at >= ${sinceIso ?? null}::timestamptz)
        and (${statuses ? statuses : null}::text[] is null or status = any(${statuses ? statuses : null}::text[]))
      order by created_at desc limit ${limit}`;
    return rows.map(toOrder);
  },
  async updateOrder(id, patch) {
    const { id: _i, token: _t, createdAt: _c, updatedAt: _u, ...rest } = patch;
    void _i; void _t; void _c; void _u;
    const rows = await sql()<OrderRow[]>`
      update orders set data = data || ${j(rest)}, updated_at = now(),
        status = coalesce(${rest.status ?? null}, status),
        payment_status = coalesce(${rest.paymentStatus ?? null}, payment_status),
        razorpay_order_id = coalesce(${rest.razorpayOrderId ?? null}, razorpay_order_id)
      where id = ${id} returning id, token, created_at, updated_at, data`;
    return rows[0] ? toOrder(rows[0]) : null;
  },
  async getCustomer(phone) {
    const rows = await sql()<CustomerRow[]>`select data, points_balance, lifetime_points from customers where phone = ${phone}`;
    return rows[0] ? toCustomer(rows[0]) : null;
  },
  async getCustomerByReferral(code) {
    const rows = await sql()<CustomerRow[]>`select data, points_balance, lifetime_points from customers where referral_code = ${code.toUpperCase()}`;
    return rows[0] ? toCustomer(rows[0]) : null;
  },
  async upsertCustomer(c) {
    // Balances are owned by applyPoints; never overwritten here.
    const { pointsBalance: _p, lifetimePoints: _l, ...data } = c;
    void _p; void _l;
    await sql()`insert into customers (phone, referral_code, last_order_at, wa_opt_in, data)
      values (${c.phone}, ${c.referralCode}, ${c.lastOrderAt ?? null}, ${c.waOptIn}, ${j(data)})
      on conflict (phone) do update set data = excluded.data, last_order_at = excluded.last_order_at, wa_opt_in = excluded.wa_opt_in`;
    return (await this.getCustomer(c.phone))!;
  },
  async listCustomers({ limit = 500, lapsedDays, search }) {
    const s = search ? `%${search.toLowerCase()}%` : null;
    const rows = await sql()<CustomerRow[]>`
      select data, points_balance, lifetime_points from customers
      where (${lapsedDays ?? null}::int is null or last_order_at < now() - make_interval(days => ${lapsedDays ?? 0}))
        and (${s}::text is null or phone like ${s} or lower(data->>'name') like ${s})
      order by last_order_at desc nulls last limit ${limit}`;
    return rows.map(toCustomer);
  },
  async customerOrders(phone, limit = 10) {
    const rows = await sql()<OrderRow[]>`select id, token, created_at, updated_at, data from orders where customer_phone = ${phone} order by created_at desc limit ${limit}`;
    return rows.map(toOrder);
  },
  async applyPoints(e) {
    const rows = await sql().begin(async (tx) => {
      const r = await tx<{ points_balance: number }[]>`
        update customers set points_balance = points_balance + ${e.delta},
          lifetime_points = lifetime_points + ${e.delta > 0 && e.reason !== "reverse" ? e.delta : 0}
        where phone = ${e.phone} and points_balance + ${e.delta} >= 0 returning points_balance`;
      if (!r[0]) throw new Error("Not enough points");
      await tx`insert into points_ledger (phone, delta, reason, ref_id) values (${e.phone}, ${e.delta}, ${e.reason}, ${e.refId ?? null})`;
      return r;
    });
    return (rows[0] as { points_balance: number }).points_balance;
  },
  async ledger(phone, limit = 20) {
    const rows = await sql()<{ id: string; phone: string; delta: number; reason: LedgerEntry["reason"]; ref_id: string | null; created_at: Date }[]>`
      select id, phone, delta, reason, ref_id, created_at from points_ledger where phone = ${phone} order by created_at desc limit ${limit}`;
    return rows.map((r) => ({ id: r.id, phone: r.phone, delta: r.delta, reason: r.reason, refId: r.ref_id ?? undefined, createdAt: r.created_at.toISOString() }));
  },
  async logMessage(m) {
    const rows = await sql()<{ id: string; created_at: Date }[]>`
      insert into messages (phone, provider_id, status, data) values (${m.phone}, ${m.providerId ?? null}, ${m.status}, ${j(m)}) returning id, created_at`;
    return { ...m, id: rows[0].id, createdAt: rows[0].created_at.toISOString() };
  },
  async updateMessageStatus(providerId, status, error) {
    await sql()`update messages set status = ${status}, data = data || ${j({ status, error: error ?? null })} where provider_id = ${providerId}`;
  },
  async listMessages(limit = 100) {
    const rows = await sql()<{ id: string; created_at: Date; data: MessageLog }[]>`select id, created_at, data from messages order by created_at desc limit ${limit}`;
    return rows.map((r) => ({ ...r.data, id: r.id, createdAt: r.created_at.toISOString() }));
  },
  async saveOtp(phone, hash, expiresAt) {
    await sql()`insert into otp_codes (phone, code_hash, expires_at, attempts) values (${phone}, ${hash}, ${expiresAt}, 0)
      on conflict (phone) do update set code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0`;
  },
  async checkOtp(phone, hash) {
    const rows = await sql()<{ ok: boolean }[]>`
      update otp_codes set attempts = attempts + 1 where phone = ${phone} and expires_at > now() and attempts < 5
      returning (code_hash = ${hash}) as ok`;
    if (rows[0]?.ok) {
      await sql()`delete from otp_codes where phone = ${phone}`;
      return true;
    }
    return false;
  },
};
