import { json } from "@/lib/http";
import { razorpayEnabled } from "@/lib/payments/razorpay";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = getStore();
  const [{ categories, items }, offers, settings] = await Promise.all([store.getMenu(), store.listOffers(), store.getSettings()]);
  return json({
    categories,
    items,
    offers: offers.filter((o) => o.active).map(({ code, title, description, autoApply, minOrderPaise }) => ({ code, title, description, autoApply, minOrderPaise })),
    settings: {
      acceptingOrders: settings.acceptingOrders,
      avgPrepMinutes: settings.avgPrepMinutes,
      packingPaise: settings.packingPaise,
      gstPercent: settings.gstPercent,
      pointValuePaise: settings.pointValuePaise,
      maxRedeemPercent: settings.maxRedeemPercent,
      announcement: settings.announcement,
      onlinePayments: razorpayEnabled(),
    },
  });
}
