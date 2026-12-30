import type { Metadata } from "next";
import { Tracker } from "./Tracker";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Tracker id={id} />;
}
