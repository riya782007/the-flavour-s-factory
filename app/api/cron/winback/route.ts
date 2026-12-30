// Daily win-back. Call with header Authorization: Bearer CRON_SECRET
// (Vercel Cron, Cloudflare Cron Trigger or any scheduler). Dry run unless WINBACK_DRY_RUN=false.
import { fail, json } from "@/lib/http";
import { runCampaign } from "@/lib/campaigns";
import { safeEqual } from "@/lib/crypto";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const got = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "");
  if (!secret || !safeEqual(got, secret)) return fail("unauthorised", 401);
  const dryRun = process.env.WINBACK_DRY_RUN !== "false";
  const winback = await runCampaign({ kind: "winback", lapsedDays: 30, dryRun });
  const birthday = await runCampaign({ kind: "birthday", dryRun });
  return json({ dryRun, winback, birthday });
}
