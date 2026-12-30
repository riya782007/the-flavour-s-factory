import { json } from "@/lib/http";
import { clearStaffSession } from "@/lib/session";

export async function POST() {
  await clearStaffSession();
  return json({ ok: true });
}
