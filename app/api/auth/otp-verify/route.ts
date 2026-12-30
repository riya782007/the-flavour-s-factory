import { sha256Hex } from "@/lib/crypto";
import { fail, json, readJson } from "@/lib/http";
import { toE164 } from "@/lib/loyalty";
import { sessionSecret, setCustomerSession } from "@/lib/session";
import { getStore } from "@/lib/store";

export async function POST(req: Request) {
  const { phone: raw, code } = await readJson<{ phone: string; code: string }>(req);
  const phone = toE164(raw ?? "");
  if (!phone || !/^\d{6}$/.test(code ?? "")) return fail("Enter the 6-digit code");
  const ok = await getStore().checkOtp(phone, await sha256Hex(sessionSecret() + phone + code));
  if (!ok) return fail("That code didn't work. Check it or ask for a new one.");
  await setCustomerSession(phone);
  return json({ ok: true });
}
