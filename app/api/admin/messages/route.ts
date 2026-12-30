import { json, requireStaff } from "@/lib/http";
import { getStore } from "@/lib/store";
import { whatsappMode } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireStaff("owner");
  if (denied) return denied;
  return json({ mode: whatsappMode(), messages: await getStore().listMessages(150) });
}
