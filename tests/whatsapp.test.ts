import { beforeEach, describe, expect, it } from "vitest";
import { memoryStore } from "@/lib/store/memory";
import { sendTemplate } from "@/lib/whatsapp";
import { replyFor } from "@/lib/whatsapp/inbound";

const phone = "+919999900001";
beforeEach(async () => {
  delete process.env.DATABASE_URL;
  await memoryStore.upsertCustomer({ phone, name: "Asha", pointsBalance: 0, lifetimePoints: 0, visits: 1, totalSpentPaise: 0, firstSeenAt: new Date().toISOString(), waOptIn: true, referralCode: "ABCDEF", preferences: {} });
});

describe("whatsapp", () => {
  it("STOP opts out immediately and blocks marketing", async () => {
    expect(await replyFor(phone, "STOP")).toMatch(/won't get offers/);
    expect((await memoryStore.getCustomer(phone))!.waOptIn).toBe(false);
    const r = await sendTemplate({ phone, template: "winback", vars: ["Asha", "x", "CODE"] });
    expect(r.ok).toBe(false);
    // utility still allowed
    expect((await sendTemplate({ phone, template: "order_ready", vars: ["Asha", "101"] })).ok).toBe(true);
  });
  it("Hindi stop word works and START re-joins", async () => {
    await replyFor(phone, "रोकें");
    expect((await memoryStore.getCustomer(phone))!.waOptIn).toBe(false);
    await replyFor(phone, "start");
    expect((await memoryStore.getCustomer(phone))!.waOptIn).toBe(true);
  });
  it("table number reply links the table menu", async () => {
    expect(await replyFor(phone, "table 7")).toMatch(/\/t\/T7/);
  });
});
