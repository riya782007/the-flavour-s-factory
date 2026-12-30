import { fail, json, readJson, requireStaff } from "@/lib/http";
import { getStore } from "@/lib/store";
import type { Settings } from "@/lib/types";

export async function GET() {
  const denied = await requireStaff();
  if (denied) return denied;
  return json({ settings: await getStore().getSettings() });
}

export async function PATCH(req: Request) {
  const body = await readJson<Partial<Settings>>(req);
  // Staff can pause orders and set prep time; the rest is owner-only.
  const staffKeys = ["acceptingOrders", "avgPrepMinutes"];
  const denied = await requireStaff(Object.keys(body).every((k) => staffKeys.includes(k)) ? "staff" : "owner");
  if (denied) return denied;
  const patch: Partial<Settings> = {};
  if (body.acceptingOrders !== undefined) patch.acceptingOrders = !!body.acceptingOrders;
  if (body.avgPrepMinutes !== undefined) {
    if (!Number.isInteger(body.avgPrepMinutes) || body.avgPrepMinutes < 3 || body.avgPrepMinutes > 90) return fail("Prep time 3 to 90 minutes");
    patch.avgPrepMinutes = body.avgPrepMinutes;
  }
  if (body.announcement !== undefined) patch.announcement = String(body.announcement).slice(0, 160);
  if (body.googleReviewUrl !== undefined) {
    if (body.googleReviewUrl && !/^https:\/\/(g\.page|maps\.app\.goo\.gl|search\.google\.com|www\.google\.com)\//.test(body.googleReviewUrl)) return fail("Paste your Google review link");
    patch.googleReviewUrl = body.googleReviewUrl || undefined;
  }
  for (const k of ["packingPaise", "rupeesPerPoint", "pointValuePaise", "maxRedeemPercent", "gstPercent"] as const) {
    if (body[k] !== undefined) {
      if (!Number.isInteger(body[k]) || (body[k] as number) < 0) return fail(`Bad value for ${k}`);
      patch[k] = body[k] as number;
    }
  }
  return json({ settings: await getStore().updateSettings(patch) });
}
