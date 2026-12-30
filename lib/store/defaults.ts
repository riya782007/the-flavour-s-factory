import type { Offer, Settings } from "../types";

export const defaultSettings: Settings = {
  acceptingOrders: true,
  avgPrepMinutes: 12,
  packingPaise: 1000,
  gstPercent: 5,
  rupeesPerPoint: 10,
  pointValuePaise: 100,
  maxRedeemPercent: 30,
  googleReviewUrl: process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL || undefined,
  announcement: "Order ahead from your office in CP and skip the queue. Your dosa is ready when you walk in.",
};

export const defaultOffers: Offer[] = [
  {
    id: "of-welcome", code: "WELCOME50", title: "₹50 off your first order",
    description: "Joining the Dosa Club? Your first direct order gets ₹50 off above ₹249.",
    kind: "flat", value: 5000, minOrderPaise: 24900, firstOrderOnly: true, active: true,
  },
  {
    id: "of-coffee-hour", code: "COFFEEHOUR", title: "Coffee hour: 20% off drinks orders",
    description: "Weekdays 3 to 6 pm. Beat the post-lunch slump.",
    kind: "percent", value: 20, maxDiscountPaise: 10000, minOrderPaise: 10000,
    startMinute: 15 * 60, endMinute: 18 * 60, days: [1, 2, 3, 4, 5], active: true, autoApply: true,
  },
  {
    id: "of-direct", code: "DIRECT10", title: "10% off when you order direct",
    description: "Cheaper than delivery apps. Pick-up and dine-in only.",
    kind: "percent", value: 10, maxDiscountPaise: 15000, minOrderPaise: 29900,
    modes: ["takeaway", "dinein"], active: true,
  },
];
