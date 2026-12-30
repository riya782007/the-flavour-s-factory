// In-memory store used when DATABASE_URL is not set (local dev and demo previews).
// Data resets when the server restarts. Never use for the live restaurant.
import { categories, menuItems } from "../menu-seed";
import type { Customer, LedgerEntry, MenuItem, MessageLog, Offer, Order, Settings } from "../types";
import { defaultOffers, defaultSettings } from "./defaults";
import type { NewOrder, Store } from "./types";

interface Db {
  items: MenuItem[];
  offers: Offer[];
  settings: Settings;
  orders: Order[];
  customers: Map<string, Customer>;
  ledger: LedgerEntry[];
  messages: MessageLog[];
  otps: Map<string, { hash: string; expiresAt: string; attempts: number }>;
}

const g = globalThis as unknown as { __ffdb?: Db };
function db(): Db {
  if (!g.__ffdb) {
    g.__ffdb = {
      items: structuredClone(menuItems),
      offers: structuredClone(defaultOffers),
      settings: { ...defaultSettings },
      orders: [],
      customers: new Map(),
      ledger: [],
      messages: [],
      otps: new Map(),
    };
  }
  return g.__ffdb;
}

const uid = () => crypto.randomUUID();
const istDay = (iso: string) => new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 10);

export const memoryStore: Store = {
  kind: "memory",
  async getMenu() {
    return { categories, items: db().items };
  },
  async updateItem(id, patch) {
    const it = db().items.find((i) => i.id === id);
    if (!it) return null;
    Object.assign(it, patch);
    return it;
  },
  async listOffers() {
    return db().offers;
  },
  async getOfferByCode(code) {
    return db().offers.find((o) => o.code.toUpperCase() === code.toUpperCase()) ?? null;
  },
  async upsertOffer(offer) {
    const list = db().offers;
    const i = list.findIndex((o) => o.id === offer.id);
    if (i >= 0) list[i] = offer;
    else list.push(offer);
    return offer;
  },
  async getSettings() {
    return db().settings;
  },
  async updateSettings(patch) {
    Object.assign(db().settings, patch);
    return db().settings;
  },
  async createOrder(o: NewOrder) {
    const now = new Date().toISOString();
    const today = istDay(now);
    const token = 100 + db().orders.filter((x) => istDay(x.createdAt) === today).length + 1;
    const order: Order = { ...o, id: uid(), token, createdAt: now, updatedAt: now };
    db().orders.push(order);
    return order;
  },
  async getOrder(id) {
    return db().orders.find((o) => o.id === id) ?? null;
  },
  async findOrderByRazorpayId(rid) {
    return db().orders.find((o) => o.razorpayOrderId === rid) ?? null;
  },
  async listOrders({ sinceIso, statuses, limit = 200 }) {
    return db()
      .orders.filter((o) => (!sinceIso || o.createdAt >= sinceIso) && (!statuses || statuses.includes(o.status)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  },
  async updateOrder(id, patch) {
    const o = db().orders.find((x) => x.id === id);
    if (!o) return null;
    Object.assign(o, patch, { updatedAt: new Date().toISOString() });
    return o;
  },
  async getCustomer(phone) {
    return db().customers.get(phone) ?? null;
  },
  async getCustomerByReferral(code) {
    for (const c of db().customers.values()) if (c.referralCode === code.toUpperCase()) return c;
    return null;
  },
  async upsertCustomer(c) {
    db().customers.set(c.phone, c);
    return c;
  },
  async listCustomers({ limit = 500, lapsedDays, search }) {
    let list = [...db().customers.values()];
    if (lapsedDays) {
      const cutoff = Date.now() - lapsedDays * 86400_000;
      list = list.filter((c) => c.lastOrderAt && Date.parse(c.lastOrderAt) < cutoff);
    }
    if (search) {
      const s = search.toLowerCase();
      list = list.filter((c) => c.phone.includes(s) || (c.name ?? "").toLowerCase().includes(s));
    }
    return list.sort((a, b) => (b.lastOrderAt ?? "").localeCompare(a.lastOrderAt ?? "")).slice(0, limit);
  },
  async customerOrders(phone, limit = 10) {
    return db()
      .orders.filter((o) => o.customerPhone === phone)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  },
  async applyPoints(e) {
    const c = db().customers.get(e.phone);
    if (!c) throw new Error("No such customer");
    const next = c.pointsBalance + e.delta;
    if (next < 0) throw new Error("Not enough points");
    c.pointsBalance = next;
    if (e.delta > 0 && e.reason !== "reverse") c.lifetimePoints += e.delta;
    db().ledger.push({ ...e, id: uid(), createdAt: new Date().toISOString() });
    return next;
  },
  async ledger(phone, limit = 20) {
    return db().ledger.filter((l) => l.phone === phone).slice(-limit).reverse();
  },
  async logMessage(m) {
    const row: MessageLog = { ...m, id: uid(), createdAt: new Date().toISOString() };
    db().messages.unshift(row);
    db().messages.length = Math.min(db().messages.length, 1000);
    return row;
  },
  async updateMessageStatus(providerId, status, error) {
    const m = db().messages.find((x) => x.providerId === providerId);
    if (m) Object.assign(m, { status, error });
  },
  async listMessages(limit = 100) {
    return db().messages.slice(0, limit);
  },
  async saveOtp(phone, hash, expiresAt) {
    db().otps.set(phone, { hash, expiresAt, attempts: 0 });
  },
  async checkOtp(phone, hash) {
    const row = db().otps.get(phone);
    if (!row || Date.parse(row.expiresAt) < Date.now() || row.attempts >= 5) return false;
    if (row.hash !== hash) {
      row.attempts++;
      return false;
    }
    db().otps.delete(phone);
    return true;
  },
};
