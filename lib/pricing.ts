import type { CartLine, MenuItem, Offer, OrderMode, PricedLine, Settings } from "./types";

export class PricingError extends Error {}

export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return "₹" + rupees.toLocaleString("en-IN", { maximumFractionDigits: rupees % 1 === 0 ? 0 : 2, minimumFractionDigits: rupees % 1 === 0 ? 0 : 2 });
}

/** Current IST minutes-from-midnight and weekday. */
export function istNow(date = new Date()): { minute: number; day: number } {
  const ist = new Date(date.getTime() + 330 * 60_000);
  return { minute: ist.getUTCHours() * 60 + ist.getUTCMinutes(), day: ist.getUTCDay() };
}

export function priceLine(item: MenuItem, line: CartLine): PricedLine {
  if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 50) throw new PricingError("Bad quantity");
  const chosen = new Set(line.choiceIds);
  let unit = item.pricePaise;
  const labels: string[] = [];
  for (const group of item.optionGroups) {
    const picked = group.choices.filter((c) => chosen.has(c.id));
    if (picked.length > group.max) throw new PricingError(`Too many choices for ${group.label}`);
    if (picked.length < group.min) {
      // Default to the first choice for required single-choice groups.
      const first = group.choices[0];
      if (group.min === 1 && first) {
        picked.push(first);
      } else throw new PricingError(`Choose ${group.label}`);
    }
    for (const c of picked) {
      unit += c.pricePaise;
      labels.push(c.label);
    }
  }
  // Reject choice ids that don't belong to this item.
  const known = new Set(item.optionGroups.flatMap((g) => g.choices.map((c) => c.id)));
  for (const id of chosen) if (!known.has(id)) throw new PricingError("Unknown option");
  if (line.meal) {
    if (!item.mealUpgrade) throw new PricingError("No meal for this item");
    unit += item.mealUpgrade.pricePaise;
    labels.push("Meal");
  }
  return {
    ...line,
    note: line.note?.slice(0, 140),
    name: item.name,
    unitPaise: unit,
    totalPaise: unit * line.qty,
    choiceLabels: labels,
    diet: item.diet,
  };
}

export interface OfferContext {
  subtotalPaise: number;
  mode: OrderMode;
  firstOrder: boolean;
  now?: Date;
}

export function offerApplies(offer: Offer, ctx: OfferContext): { ok: true } | { ok: false; reason: string } {
  if (!offer.active) return { ok: false, reason: "This offer has ended" };
  if (ctx.subtotalPaise < offer.minOrderPaise) return { ok: false, reason: `Add items worth ${formatINR(offer.minOrderPaise - ctx.subtotalPaise)} more to use ${offer.code}` };
  if (offer.firstOrderOnly && !ctx.firstOrder) return { ok: false, reason: "Only for your first order" };
  if (offer.modes && !offer.modes.includes(ctx.mode)) return { ok: false, reason: "Not valid for this order type" };
  const { minute, day } = istNow(ctx.now);
  if (offer.days && !offer.days.includes(day)) return { ok: false, reason: "Not valid today" };
  if (offer.startMinute != null && offer.endMinute != null && (minute < offer.startMinute || minute >= offer.endMinute))
    return { ok: false, reason: "Not valid at this time" };
  return { ok: true };
}

export function offerDiscount(offer: Offer, subtotalPaise: number, menu: Map<string, MenuItem>): number {
  let d = 0;
  if (offer.kind === "percent") d = Math.floor((subtotalPaise * offer.value) / 100);
  else if (offer.kind === "flat") d = offer.value;
  else if (offer.kind === "free_item" && offer.freeItemId) d = menu.get(offer.freeItemId)?.pricePaise ?? 0;
  if (offer.maxDiscountPaise != null) d = Math.min(d, offer.maxDiscountPaise);
  return Math.max(0, Math.min(d, subtotalPaise));
}

export interface Totals {
  lines: PricedLine[];
  subtotalPaise: number;
  discountPaise: number;
  pointsRedeemed: number;
  pointsDiscountPaise: number;
  packingPaise: number;
  taxPaise: number;
  totalPaise: number;
}

export function computeTotals(args: {
  lines: CartLine[];
  menu: Map<string, MenuItem>;
  settings: Settings;
  mode: OrderMode;
  offer?: Offer;
  firstOrder: boolean;
  pointsToRedeem?: number;
  pointsBalance?: number;
  now?: Date;
}): Totals {
  const { menu, settings, mode } = args;
  if (args.lines.length === 0) throw new PricingError("Your cart is empty");
  if (args.lines.length > 40) throw new PricingError("Too many lines");
  const lines = args.lines.map((l) => {
    const item = menu.get(l.itemId);
    if (!item) throw new PricingError("An item is no longer on the menu");
    if (!item.available) throw new PricingError(`${item.name} is sold out right now`);
    return priceLine(item, l);
  });
  const subtotal = lines.reduce((s, l) => s + l.totalPaise, 0);
  let discount = 0;
  if (args.offer) {
    const ok = offerApplies(args.offer, { subtotalPaise: subtotal, mode, firstOrder: args.firstOrder, now: args.now });
    if (!ok.ok) throw new PricingError(ok.reason);
    discount = offerDiscount(args.offer, subtotal, menu);
  }
  // Points: capped at maxRedeemPercent of the bill after discount, and at the balance.
  const afterDiscount = subtotal - discount;
  let points = Math.max(0, Math.floor(args.pointsToRedeem ?? 0));
  points = Math.min(points, args.pointsBalance ?? 0);
  const maxPointsPaise = Math.floor((afterDiscount * settings.maxRedeemPercent) / 100);
  points = Math.min(points, Math.floor(maxPointsPaise / settings.pointValuePaise));
  const pointsPaise = points * settings.pointValuePaise;
  const packing = mode === "dinein" ? 0 : settings.packingPaise;
  const taxable = afterDiscount - pointsPaise + packing;
  const tax = Math.round((taxable * settings.gstPercent) / 100);
  return {
    lines,
    subtotalPaise: subtotal,
    discountPaise: discount,
    pointsRedeemed: points,
    pointsDiscountPaise: pointsPaise,
    packingPaise: packing,
    taxPaise: tax,
    totalPaise: taxable + tax,
  };
}
