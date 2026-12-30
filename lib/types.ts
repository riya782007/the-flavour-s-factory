// Shared types. All money is integer paise, never floats.

export type Diet = "veg" | "nonveg" | "egg" | "jain";
export type OrderMode = "dinein" | "takeaway" | "delivery";
export type OrderStatus = "placed" | "accepted" | "preparing" | "ready" | "completed" | "cancelled";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "refunded" | "failed";
export type Tier = "Idli" | "Dosa" | "Masala";

export interface OptionChoice {
  id: string;
  label: string;
  pricePaise: number; // extra price on top of the item
}

export interface OptionGroup {
  id: string;
  label: string;
  min: number; // 0 = optional
  max: number; // 1 = single choice
  choices: OptionChoice[];
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  nameHi?: string;
  description: string;
  pricePaise: number;
  diet: Diet;
  kcal?: number;
  spice?: 0 | 1 | 2 | 3;
  image?: string;
  tags: string[]; // bestseller, new, chef, trending, under199
  available: boolean;
  /** BK style "make it a meal": adds these items for mealPricePaise extra. */
  mealUpgrade?: { label: string; pricePaise: number; includes: string[] };
  optionGroups: OptionGroup[];
  sort: number;
}

export interface MenuCategory {
  id: string;
  name: string;
  emoji: string;
  sort: number;
}

export interface CartLine {
  itemId: string;
  qty: number;
  choiceIds: string[]; // selected option choice ids
  meal: boolean;
  note?: string;
}

export interface PricedLine extends CartLine {
  name: string;
  unitPaise: number;
  totalPaise: number;
  choiceLabels: string[];
  diet: Diet;
}

export interface Offer {
  id: string;
  code: string;
  title: string;
  description: string;
  kind: "percent" | "flat" | "free_item";
  value: number; // percent (e.g. 10) or paise (flat)
  freeItemId?: string;
  minOrderPaise: number;
  maxDiscountPaise?: number;
  /** Happy-hour window, IST minutes from midnight. */
  startMinute?: number;
  endMinute?: number;
  days?: number[]; // 0=Sun..6=Sat in IST
  firstOrderOnly?: boolean;
  modes?: OrderMode[];
  active: boolean;
  autoApply?: boolean;
}

export interface Order {
  id: string;
  token: number; // short pick-up number shown on the board
  createdAt: string;
  updatedAt: string;
  mode: OrderMode;
  table?: string;
  customerPhone?: string; // E.164
  customerName?: string;
  lines: PricedLine[];
  subtotalPaise: number;
  discountPaise: number;
  pointsRedeemed: number;
  taxPaise: number;
  packingPaise: number;
  totalPaise: number;
  offerCode?: string;
  status: OrderStatus;
  paymentMethod: "upi_online" | "counter";
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  note?: string;
  pointsEarned: number;
  etaMinutes: number;
  address?: string;
  source: "web" | "qr" | "whatsapp" | "kiosk" | "staff";
  rating?: number;
  waUpdates?: boolean;
}

export interface Preferences {
  spice?: "mild" | "medium" | "hot";
  jain?: boolean;
  lessOil?: boolean;
  noOnion?: boolean;
  favouriteDosa?: { batter: string; crisp: string; ghee: string; filling: string };
  usual?: CartLine[];
}

export interface Customer {
  phone: string; // E.164
  name?: string;
  birthday?: string; // MM-DD
  pointsBalance: number;
  lifetimePoints: number;
  visits: number;
  totalSpentPaise: number;
  firstSeenAt: string;
  lastOrderAt?: string;
  waOptIn: boolean;
  waOptInAt?: string;
  waOptInSource?: string;
  referralCode: string;
  referredBy?: string;
  preferences: Preferences;
}

export interface LedgerEntry {
  id: string;
  phone: string;
  delta: number;
  reason: "earn" | "redeem" | "bonus" | "reverse" | "referral" | "birthday";
  refId?: string;
  createdAt: string;
}

export interface MessageLog {
  id: string;
  phone: string;
  kind: "template" | "text";
  template?: string;
  body?: string;
  status: "queued" | "sent" | "delivered" | "read" | "failed" | "dry_run" | "received";
  providerId?: string;
  error?: string;
  campaign?: string;
  createdAt: string;
}

export interface Settings {
  acceptingOrders: boolean;
  avgPrepMinutes: number;
  packingPaise: number;
  gstPercent: number; // restaurant service GST, 5% without ITC
  rupeesPerPoint: number; // ₹ spent per point earned
  pointValuePaise: number; // value of 1 point when redeemed
  maxRedeemPercent: number; // cap points redemption to % of bill
  googleReviewUrl?: string;
  announcement?: string;
}
