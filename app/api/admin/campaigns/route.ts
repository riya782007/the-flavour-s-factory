import { fail, json, readJson, requireStaff } from "@/lib/http";
import { runCampaign } from "@/lib/campaigns";

export async function POST(req: Request) {
  const denied = await requireStaff("owner");
  if (denied) return denied;
  const b = await readJson<{ kind: "winback" | "new_dish" | "birthday"; lapsedDays?: number; dish?: string; code?: string; dryRun?: boolean }>(req);
  if (!["winback", "new_dish", "birthday"].includes(b.kind)) return fail("Pick a campaign");
  return json(await runCampaign({ ...b, dryRun: b.dryRun !== false }));
}
