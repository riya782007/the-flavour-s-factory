import { NextResponse } from "next/server";
import { getStaffRole, type StaffRole } from "./session";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
export const fail = (message: string, status = 400) => json({ error: message }, status);

/** Returns null when allowed, or a 401/403 response. */
export async function requireStaff(min: StaffRole = "staff"): Promise<NextResponse | null> {
  const role = await getStaffRole();
  if (!role) return fail("Please sign in", 401);
  if (min === "owner" && role !== "owner") return fail("Owner only", 403);
  return null;
}

// Best-effort per-instance rate limit. Put Cloudflare/Vercel firewall rules in front for real limits.
const hits = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) {
    hits.set(key, { n: 1, reset: now + windowMs });
    if (hits.size > 5000) hits.clear();
    return true;
  }
  h.n++;
  return h.n <= max;
}

export function clientIp(req: Request): string {
  return req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

export async function readJson<T>(req: Request, maxBytes = 32_000): Promise<T> {
  const text = await req.text();
  if (text.length > maxBytes) throw new Error("Request too large");
  return JSON.parse(text) as T;
}
