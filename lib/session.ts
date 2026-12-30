// Signed cookies for the customer (Dosa Club login) and staff (control app).
import { cookies } from "next/headers";
import { hmacHex, safeEqual } from "./crypto";

export type StaffRole = "owner" | "staff";
const CUSTOMER_COOKIE = "ff_c";
const STAFF_COOKIE = "ff_s";

export function sessionSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production" && process.env.DEMO_MODE !== "true") {
    throw new Error("SESSION_SECRET must be set (32+ characters)");
  }
  return "demo-only-secret-change-me-demo-only-secret";
}

async function sign(payload: Record<string, unknown>): Promise<string> {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${await hmacHex(sessionSecret(), body)}`;
}

async function verify<T>(token: string | undefined): Promise<T | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  if (!safeEqual(sig, await hmacHex(sessionSecret(), body))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString()) as T & { exp: number };
    if (p.exp < Date.now()) return null;
    return p;
  } catch {
    return null;
  }
}

const cookieOpts = (maxAgeSec: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: maxAgeSec,
});

export async function setCustomerSession(phone: string) {
  const days = 90;
  (await cookies()).set(CUSTOMER_COOKIE, await sign({ phone, exp: Date.now() + days * 86400_000 }), cookieOpts(days * 86400));
}
export async function getCustomerPhone(): Promise<string | null> {
  const p = await verify<{ phone: string }>((await cookies()).get(CUSTOMER_COOKIE)?.value);
  return p?.phone ?? null;
}
export async function clearCustomerSession() {
  (await cookies()).delete(CUSTOMER_COOKIE);
}

export async function setStaffSession(role: StaffRole) {
  const hours = 14; // one shift
  (await cookies()).set(STAFF_COOKIE, await sign({ role, exp: Date.now() + hours * 3600_000 }), cookieOpts(hours * 3600));
}
export async function getStaffRole(): Promise<StaffRole | null> {
  const p = await verify<{ role: StaffRole }>((await cookies()).get(STAFF_COOKIE)?.value);
  return p?.role ?? null;
}
export async function clearStaffSession() {
  (await cookies()).delete(STAFF_COOKIE);
}

/** PINs come from env. In demo mode (no PINs set) the PINs are 1234 (owner) and 0000 (staff). */
export function roleForPin(pin: string): StaffRole | null {
  const owner = process.env.OWNER_PIN || (isDemo() ? "1234" : "");
  const staff = process.env.STAFF_PIN || (isDemo() ? "0000" : "");
  if (owner && safeEqual(pin, owner)) return "owner";
  if (staff && safeEqual(pin, staff)) return "staff";
  return null;
}

export function isDemo(): boolean {
  return process.env.DEMO_MODE === "true" || !process.env.DATABASE_URL;
}
