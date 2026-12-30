"use client";
import { useEffect, useState } from "react";
import type { Customer, MenuCategory, MenuItem, Order } from "@/lib/types";

export interface MenuData {
  categories: MenuCategory[];
  items: MenuItem[];
  offers: { code: string; title: string; description: string; autoApply?: boolean; minOrderPaise: number }[];
  settings: { acceptingOrders: boolean; avgPrepMinutes: number; packingPaise: number; gstPercent: number; pointValuePaise: number; maxRedeemPercent: number; announcement?: string; onlinePayments: boolean };
}

export interface MeData {
  signedIn: boolean;
  customer?: Customer;
  tier?: { tier: string; min: number; perk: string };
  next?: { tier: string; min: number } | null;
  orders?: Pick<Order, "id" | "token" | "createdAt" | "totalPaise" | "status" | "lines">[];
  ledger?: { id: string; delta: number; reason: string; createdAt: string }[];
}

export function useMenu() {
  const [data, setData] = useState<MenuData | null>(null);
  useEffect(() => {
    fetch("/api/menu").then((r) => r.json()).then(setData).catch(() => undefined);
  }, []);
  return data;
}

export function useMe() {
  const [me, setMe] = useState<MeData | null>(null);
  const reload = () => fetch("/api/me").then((r) => r.json()).then(setMe).catch(() => setMe({ signedIn: false }));
  useEffect(() => {
    reload();
  }, []);
  return { me, reload };
}
