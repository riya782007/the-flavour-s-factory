import { fail, json, readJson } from "@/lib/http";
import { makeCode, nextTier, tierFor } from "@/lib/loyalty";
import { getCustomerPhone } from "@/lib/session";
import { getStore } from "@/lib/store";
import type { Customer, Preferences } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const phone = await getCustomerPhone();
  if (!phone) return json({ signedIn: false });
  const store = getStore();
  let c = await store.getCustomer(phone);
  if (!c) {
    c = await store.upsertCustomer({
      phone, pointsBalance: 0, lifetimePoints: 0, visits: 0, totalSpentPaise: 0, firstSeenAt: new Date().toISOString(),
      waOptIn: false, referralCode: makeCode(6), preferences: {},
    });
  }
  const [orders, ledger] = await Promise.all([store.customerOrders(phone, 8), store.ledger(phone, 15)]);
  return json({
    signedIn: true,
    customer: c,
    tier: tierFor(c.lifetimePoints),
    next: nextTier(c.lifetimePoints) ?? null,
    orders: orders.map((o) => ({ id: o.id, token: o.token, createdAt: o.createdAt, totalPaise: o.totalPaise, status: o.status, lines: o.lines })),
    ledger,
  });
}

export async function PATCH(req: Request) {
  const phone = await getCustomerPhone();
  if (!phone) return fail("Please sign in", 401);
  const body = await readJson<{ name?: string; birthday?: string; waOptIn?: boolean; preferences?: Preferences }>(req);
  const store = getStore();
  const c = await store.getCustomer(phone);
  if (!c) return fail("Not found", 404);
  const next: Customer = { ...c };
  if (body.name !== undefined) next.name = body.name.trim().slice(0, 40) || undefined;
  if (body.birthday !== undefined) {
    if (body.birthday && !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(body.birthday)) return fail("Birthday should look like 08-24");
    if (c.birthday && c.birthday !== body.birthday) return fail("Birthday can only be set once. Ask the staff to change it.");
    next.birthday = body.birthday || undefined;
  }
  if (body.waOptIn !== undefined && body.waOptIn !== c.waOptIn) {
    next.waOptIn = body.waOptIn;
    next.waOptInAt = new Date().toISOString();
    next.waOptInSource = "club_page";
  }
  if (body.preferences) {
    const p = body.preferences;
    next.preferences = {
      ...c.preferences,
      spice: p.spice && ["mild", "medium", "hot"].includes(p.spice) ? p.spice : c.preferences.spice,
      jain: p.jain ?? c.preferences.jain,
      lessOil: p.lessOil ?? c.preferences.lessOil,
      noOnion: p.noOnion ?? c.preferences.noOnion,
      favouriteDosa: p.favouriteDosa ?? c.preferences.favouriteDosa,
    };
  }
  return json({ customer: await store.upsertCustomer(next) });
}
