// Dosa Club rules (draft, owner to confirm): 1 point per ₹10 paid, 1 point = ₹1 off,
// tiers by lifetime points, every 5th order gets a bonus, double points in birthday month.
import type { Customer, Settings, Tier } from "./types";

export const TIERS: { tier: Tier; min: number; multiplier: number; perk: string }[] = [
  { tier: "Idli", min: 0, multiplier: 1, perk: "1 point per ₹10" },
  { tier: "Dosa", min: 500, multiplier: 1.25, perk: "25% more points + free filter coffee on your birthday" },
  { tier: "Masala", min: 1500, multiplier: 1.5, perk: "50% more points, priority pick-up, chef's specials first" },
];

export const FIFTH_VISIT_BONUS = 50;
export const REFERRAL_BONUS = 100;
export const WELCOME_BONUS = 50;

export function tierFor(lifetimePoints: number) {
  let t = TIERS[0];
  for (const x of TIERS) if (lifetimePoints >= x.min) t = x;
  return t;
}

export function nextTier(lifetimePoints: number) {
  return TIERS.find((t) => t.min > lifetimePoints);
}

export function pointsForOrder(args: {
  paidPaise: number;
  customer: Pick<Customer, "lifetimePoints" | "visits" | "birthday">;
  settings: Settings;
  now?: Date;
}): { base: number; bonus: number; total: number; reasons: string[] } {
  const { paidPaise, customer, settings } = args;
  const reasons: string[] = [];
  const raw = Math.floor(paidPaise / (settings.rupeesPerPoint * 100));
  const tier = tierFor(customer.lifetimePoints);
  let base = Math.floor(raw * tier.multiplier);
  if (tier.multiplier > 1) reasons.push(`${tier.tier} tier boost`);
  const now = args.now ?? new Date();
  const month = String(new Date(now.getTime() + 330 * 60_000).getUTCMonth() + 1).padStart(2, "0");
  if (customer.birthday && customer.birthday.slice(0, 2) === month) {
    base *= 2;
    reasons.push("Birthday month double points");
  }
  let bonus = 0;
  if ((customer.visits + 1) % 5 === 0) {
    bonus += FIFTH_VISIT_BONUS;
    reasons.push("Every 5th order bonus");
  }
  return { base, bonus, total: base + bonus, reasons };
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L
export function makeCode(len = 6): string {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

/** Normalise an Indian mobile number to E.164. Returns null if invalid. */
export function toE164(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  let d = digits;
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (!/^[6-9]\d{9}$/.test(d)) return null;
  return "+91" + d;
}

export function maskPhone(e164: string): string {
  return e164.slice(0, 3) + " ••••• " + e164.slice(-4);
}
