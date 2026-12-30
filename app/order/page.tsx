import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderApp } from "./OrderApp";

export const metadata: Metadata = { title: "Menu & order ahead", description: "Order dosas, idli and filter coffee ahead for pick-up or at your table." };

export default function OrderPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-muted">Loading the menu…</div>}>
      <OrderApp />
    </Suspense>
  );
}
