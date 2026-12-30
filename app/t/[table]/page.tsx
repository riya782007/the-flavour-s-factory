import { redirect } from "next/navigation";

// Table QR codes point here: /t/T7 → menu with table T7 set for dine-in.
export default async function TablePage({ params }: { params: Promise<{ table: string }> }) {
  const { table } = await params;
  const code = table.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 8);
  redirect(`/order?mode=dinein&table=${code}`);
}
