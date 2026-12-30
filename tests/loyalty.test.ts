import { describe, expect, it } from "vitest";
import { makeCode, pointsForOrder, tierFor, toE164 } from "@/lib/loyalty";
import { defaultSettings } from "@/lib/store/defaults";

describe("loyalty", () => {
  it("normalises Indian numbers", () => {
    expect(toE164("98765 43210")).toBe("+919876543210");
    expect(toE164("+91-98765-43210")).toBe("+919876543210");
    expect(toE164("098765 43210")).toBe("+919876543210");
    expect(toE164("12345")).toBeNull();
    expect(toE164("5876543210")).toBeNull();
  });
  it("tiers by lifetime points", () => {
    expect(tierFor(0).tier).toBe("Idli");
    expect(tierFor(500).tier).toBe("Dosa");
    expect(tierFor(2000).tier).toBe("Masala");
  });
  it("1 point per ₹10, tier boost, 5th order bonus, birthday double", () => {
    const now = new Date("2026-12-30T06:00:00Z");
    expect(pointsForOrder({ paidPaise: 35000, customer: { lifetimePoints: 0, visits: 0 }, settings: defaultSettings, now }).total).toBe(35);
    expect(pointsForOrder({ paidPaise: 40000, customer: { lifetimePoints: 600, visits: 1 }, settings: defaultSettings, now }).total).toBe(50);
    expect(pointsForOrder({ paidPaise: 10000, customer: { lifetimePoints: 0, visits: 4 }, settings: defaultSettings, now }).total).toBe(60);
    expect(pointsForOrder({ paidPaise: 10000, customer: { lifetimePoints: 0, visits: 0, birthday: "12-02" }, settings: defaultSettings, now }).total).toBe(20);
  });
  it("codes avoid look-alike characters", () => {
    for (let i = 0; i < 50; i++) expect(makeCode()).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/);
  });
});
