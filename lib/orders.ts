// Order placement and status changes. Server-only.
import { makeCode, pointsForOrder, REFERRAL_BONUS, toE164, WELCOME_BONUS } from "./loyalty";
import { computeTotals, offerApplies, offerDiscount, PricingError } from "./pricing";
import { createRazorpayOrder, razorpayEnabled } from "./payments/razorpay";
import { getStore } from "./store";
import type { CartLine, Customer, Offer, Order, OrderMode, OrderStatus } from "./types";
import { sendTemplate } from "./whatsapp";

export interface PlaceOrderInput {
  lines: CartLine[];
  mode: OrderMode;
  table?: string;
  name?: string;
  phone?: string;
  offerCode?: string;
  pointsToRedeem?: number;
  payment: "upi_online" | "counter";
  note?: string;
  waUpdates?: boolean; // order updates (utility)
  waMarketing?: boolean; // offers (marketing) — explicit, unticked by default
  referralCode?: string;
  source?: Order["source"];
  address?: string;
  sessionPhone?: string | null; // logged-in Dosa Club member
}

export class OrderError extends Error {}

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function bestAutoOffer(offers: Offer[], ctx: { subtotalPaise: number; mode: OrderMode; firstOrder: boolean }, menu: Parameters<typeof offerDiscount>[2]) {
  let best: { offer: Offer; discount: number } | null = null;
  for (const o of offers) {
    if (!o.autoApply || !offerApplies(o, ctx).ok) continue;
    const d = offerDiscount(o, ctx.subtotalPaise, menu);
    if (!best || d > best.discount) best = { offer: o, discount: d };
  }
  return best?.offer;
}

export async function placeOrder(input: PlaceOrderInput): Promise<{ order: Order; razorpayKeyId?: string }> {
  const store = getStore();
  const settings = await store.getSettings();
  if (!settings.acceptingOrders) throw new OrderError("We're not taking online orders right now. Please order at the counter.");
  if (!["dinein", "takeaway", "delivery"].includes(input.mode)) throw new OrderError("Pick dine-in or pick-up");
  if (input.mode === "delivery" && !process.env.DELIVERY_ENABLED) throw new OrderError("Delivery isn't available yet");
  const table = input.table?.trim().toUpperCase().slice(0, 8);
  if (table && !/^[A-Z0-9-]{1,8}$/.test(table)) throw new OrderError("Unknown table");

  const phone = input.phone ? toE164(input.phone) : null;
  if (input.phone && !phone) throw new OrderError("Enter a valid 10-digit mobile number");
  if (input.mode !== "dinein" && !phone) throw new OrderError("Add your mobile number so we can tell you when it's ready");
  const name = input.name?.trim().slice(0, 40) || undefined;

  const { items } = await store.getMenu();
  const menu = new Map(items.map((i) => [i.id, i]));
  let customer = phone ? await store.getCustomer(phone) : null;
  const firstOrder = !customer || (customer.visits === 0 && (await store.customerOrders(customer.phone, 1)).length === 0);

  // Only a logged-in member can spend points on their own number.
  const canRedeem = !!(customer && input.sessionPhone && input.sessionPhone === phone);

  let offer: Offer | undefined;
  if (input.offerCode) {
    offer = (await store.getOfferByCode(input.offerCode.trim())) ?? undefined;
    if (!offer) throw new OrderError("That code isn't valid");
  }
  let totals;
  try {
    if (!offer) {
      const pre = computeTotals({ lines: input.lines, menu, settings, mode: input.mode, firstOrder });
      offer = await bestAutoOffer(await store.listOffers(), { subtotalPaise: pre.subtotalPaise, mode: input.mode, firstOrder }, menu);
    }
    totals = computeTotals({
      lines: input.lines, menu, settings, mode: input.mode, offer, firstOrder,
      pointsToRedeem: canRedeem ? input.pointsToRedeem : 0,
      pointsBalance: customer?.pointsBalance ?? 0,
    });
  } catch (e) {
    if (e instanceof PricingError) throw new OrderError(e.message);
    throw e;
  }

  if (phone) {
    const now = new Date().toISOString();
    if (!customer) {
      let referredBy: string | undefined;
      if (input.referralCode) {
        const ref = await store.getCustomerByReferral(input.referralCode.trim());
        if (ref && ref.phone !== phone) referredBy = ref.phone;
      }
      customer = await store.upsertCustomer({
        phone, name, pointsBalance: 0, lifetimePoints: 0, visits: 0, totalSpentPaise: 0, firstSeenAt: now,
        waOptIn: !!input.waMarketing, waOptInAt: input.waMarketing ? now : undefined,
        waOptInSource: input.waMarketing ? (table ? "qr" : "website") : undefined,
        referralCode: makeCode(6), referredBy, preferences: {},
      });
      await store.applyPoints({ phone, delta: WELCOME_BONUS, reason: "bonus", refId: "welcome" });
    } else {
      const patch: Partial<Customer> = {};
      if (name && !customer.name) patch.name = name;
      if (input.waMarketing && !customer.waOptIn) Object.assign(patch, { waOptIn: true, waOptInAt: now, waOptInSource: table ? "qr" : "website" });
      if (Object.keys(patch).length) customer = await store.upsertCustomer({ ...customer, ...patch });
    }
  }

  const online = input.payment === "upi_online" && razorpayEnabled();
  let order = await store.createOrder({
    mode: input.mode,
    table,
    customerPhone: phone ?? undefined,
    customerName: name ?? customer?.name,
    lines: totals.lines,
    subtotalPaise: totals.subtotalPaise,
    discountPaise: totals.discountPaise + totals.pointsDiscountPaise,
    pointsRedeemed: totals.pointsRedeemed,
    taxPaise: totals.taxPaise,
    packingPaise: totals.packingPaise,
    totalPaise: totals.totalPaise,
    offerCode: offer?.code,
    status: "placed",
    paymentMethod: online ? "upi_online" : "counter",
    paymentStatus: online ? "pending" : "unpaid",
    note: input.note?.slice(0, 200),
    pointsEarned: 0,
    etaMinutes: settings.avgPrepMinutes,
    address: input.address?.slice(0, 300),
    source: input.source ?? (table ? "qr" : "web"),
    waUpdates: input.waUpdates !== false,
  });

  if (totals.pointsRedeemed > 0 && phone) {
    await store.applyPoints({ phone, delta: -totals.pointsRedeemed, reason: "redeem", refId: order.id });
  }

  if (online) {
    const rzp = await createRazorpayOrder(order.totalPaise, `ff_${order.token}_${order.id.slice(0, 8)}`);
    order = (await store.updateOrder(order.id, { razorpayOrderId: rzp.id }))!;
    return { order, razorpayKeyId: process.env.RAZORPAY_KEY_ID };
  }
  await notifyConfirmed(order);
  return { order };
}

export async function notifyConfirmed(order: Order) {
  if (!order.customerPhone || order.waUpdates === false) return;
  await sendTemplate({
    phone: order.customerPhone,
    template: "order_confirmed",
    vars: [order.customerName || "there", String(order.token), String(order.etaMinutes), `${siteUrl()}/track/${order.id}`],
  }).catch(() => undefined);
}

const NEXT: Record<OrderStatus, OrderStatus[]> = {
  placed: ["accepted", "preparing", "cancelled"],
  accepted: ["preparing", "ready", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["completed"],
  completed: [],
  cancelled: [],
};

export async function setOrderStatus(id: string, status: OrderStatus): Promise<Order> {
  const store = getStore();
  const order = await store.getOrder(id);
  if (!order) throw new OrderError("Order not found");
  if (!NEXT[order.status].includes(status)) throw new OrderError(`Can't move from ${order.status} to ${status}`);
  let updated = (await store.updateOrder(id, { status }))!;

  if (status === "ready" && updated.customerPhone && updated.waUpdates !== false) {
    await sendTemplate({ phone: updated.customerPhone, template: "order_ready", vars: [updated.customerName || "Hi", String(updated.token)] }).catch(() => undefined);
  }
  if (status === "cancelled" && updated.customerPhone && updated.pointsRedeemed > 0) {
    await store.applyPoints({ phone: updated.customerPhone, delta: updated.pointsRedeemed, reason: "reverse", refId: id });
  }
  if (status === "completed") updated = await awardForCompleted(updated);
  return updated;
}

async function awardForCompleted(order: Order): Promise<Order> {
  const store = getStore();
  if (!order.customerPhone) return order;
  const settings = await store.getSettings();
  const c = await store.getCustomer(order.customerPhone);
  if (!c) return order;
  const pts = pointsForOrder({ paidPaise: order.totalPaise - order.taxPaise, customer: c, settings });
  if (pts.total > 0) await store.applyPoints({ phone: c.phone, delta: pts.total, reason: "earn", refId: order.id });
  const firstVisit = c.visits === 0;
  const fresh = (await store.getCustomer(c.phone))!;
  await store.upsertCustomer({
    ...fresh,
    visits: fresh.visits + 1,
    totalSpentPaise: fresh.totalSpentPaise + order.totalPaise,
    lastOrderAt: new Date().toISOString(),
    preferences: { ...fresh.preferences, usual: order.lines.map(({ itemId, qty, choiceIds, meal }) => ({ itemId, qty, choiceIds, meal })) },
  });
  if (firstVisit && c.referredBy) {
    await store.applyPoints({ phone: c.referredBy, delta: REFERRAL_BONUS, reason: "referral", refId: c.phone }).catch(() => undefined);
    await store.applyPoints({ phone: c.phone, delta: REFERRAL_BONUS, reason: "referral", refId: c.referredBy }).catch(() => undefined);
  }
  return (await store.updateOrder(order.id, { pointsEarned: pts.total }))!;
}
