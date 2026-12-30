import { fail, json, readJson } from "@/lib/http";
import { toE164 } from "@/lib/loyalty";
import { bestAutoOffer } from "@/lib/orders";
import { computeTotals, PricingError } from "@/lib/pricing";
import { getCustomerPhone } from "@/lib/session";
import { getStore } from "@/lib/store";
import type { CartLine, Offer, OrderMode } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await readJson<{ lines: CartLine[]; mode: OrderMode; offerCode?: string; phone?: string; pointsToRedeem?: number }>(req);
    const store = getStore();
    const [{ items }, settings, offers] = await Promise.all([store.getMenu(), store.getSettings(), store.listOffers()]);
    const menu = new Map(items.map((i) => [i.id, i]));
    const phone = body.phone ? toE164(body.phone) : null;
    const customer = phone ? await store.getCustomer(phone) : null;
    const sessionPhone = await getCustomerPhone();
    const firstOrder = !customer || (customer.visits === 0 && (await store.customerOrders(customer.phone, 1)).length === 0);
    let offer: Offer | undefined;
    let offerError: string | undefined;
    if (body.offerCode) {
      offer = (await store.getOfferByCode(body.offerCode.trim())) ?? undefined;
      if (!offer) offerError = "That code isn't valid";
    }
    const base = computeTotals({ lines: body.lines, menu, settings, mode: body.mode, firstOrder });
    if (!offer && !offerError) offer = await bestAutoOffer(offers, { subtotalPaise: base.subtotalPaise, mode: body.mode, firstOrder }, menu);
    let totals;
    try {
      totals = computeTotals({
        lines: body.lines, menu, settings, mode: body.mode, offer, firstOrder,
        pointsToRedeem: sessionPhone && sessionPhone === phone ? body.pointsToRedeem : 0,
        pointsBalance: customer?.pointsBalance ?? 0,
      });
    } catch (e) {
      if (!(e instanceof PricingError)) throw e;
      offerError = e.message;
      offer = undefined;
      totals = base;
    }
    return json({ ...totals, offerCode: offer?.code, offerTitle: offer?.title, offerError, canRedeem: !!(sessionPhone && sessionPhone === phone), pointsBalance: sessionPhone === phone ? customer?.pointsBalance ?? 0 : 0 });
  } catch (e) {
    return fail(e instanceof PricingError ? e.message : "Couldn't price your cart");
  }
}
