import { json } from "@/lib/http";
import { clearCustomerSession } from "@/lib/session";

export async function POST() {
  await clearCustomerSession();
  return json({ ok: true });
}
