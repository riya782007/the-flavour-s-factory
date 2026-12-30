import { randomDigits, sha256Hex } from "@/lib/crypto";
import { clientIp, fail, json, rateLimit, readJson } from "@/lib/http";
import { toE164 } from "@/lib/loyalty";
import { isDemo, sessionSecret } from "@/lib/session";
import { getStore } from "@/lib/store";
import { sendTemplate, whatsappMode } from "@/lib/whatsapp";

export async function POST(req: Request) {
  const { phone: raw } = await readJson<{ phone: string }>(req);
  const phone = toE164(raw ?? "");
  if (!phone) return fail("Enter a valid 10-digit mobile number");
  if (!rateLimit(`otp:${clientIp(req)}`, 5, 15 * 60_000) || !rateLimit(`otp:${phone}`, 3, 15 * 60_000)) return fail("Too many codes. Try again in 15 minutes.", 429);
  const code = randomDigits(6);
  await getStore().saveOtp(phone, await sha256Hex(sessionSecret() + phone + code), new Date(Date.now() + 10 * 60_000).toISOString());
  await sendTemplate({ phone, template: "otp", vars: [code] });
  // Demo previews have no WhatsApp yet, so the code is shown on screen. Never in live mode.
  const showCode = whatsappMode() === "dry_run" && isDemo();
  return json({ ok: true, demoCode: showCode ? code : undefined });
}
