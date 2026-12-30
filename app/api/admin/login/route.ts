import { clientIp, fail, json, rateLimit, readJson } from "@/lib/http";
import { roleForPin, setStaffSession } from "@/lib/session";

export async function POST(req: Request) {
  if (!rateLimit(`pin:${clientIp(req)}`, 8, 15 * 60_000)) return fail("Too many tries. Wait 15 minutes.", 429);
  const { pin } = await readJson<{ pin: string }>(req);
  const role = roleForPin(String(pin ?? ""));
  if (!role) return fail("Wrong PIN", 401);
  await setStaffSession(role);
  return json({ role });
}
