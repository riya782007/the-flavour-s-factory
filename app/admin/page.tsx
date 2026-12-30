import type { Metadata } from "next";
import { getStaffRole, isDemo } from "@/lib/session";
import { AdminApp } from "./AdminApp";
import { AdminLogin } from "./AdminLogin";
import { razorpayEnabled } from "@/lib/payments/razorpay";
import { whatsappMode } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Control room", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const role = await getStaffRole();
  if (!role) return <AdminLogin demo={isDemo()} />;
  const integrations = {
    Database: !!process.env.DATABASE_URL,
    "WhatsApp (Meta Cloud API)": whatsappMode() === "meta",
    "Razorpay payments": razorpayEnabled(),
    "Razorpay webhook": !!process.env.RAZORPAY_WEBHOOK_SECRET,
    "Session secret": (process.env.SESSION_SECRET ?? "").length >= 32,
    "Staff PINs": !!(process.env.OWNER_PIN && process.env.STAFF_PIN),
    "Daily win-back job": !!process.env.CRON_SECRET,
    "Petpooja": !!process.env.PETPOOJA_APP_KEY,
  };
  return <AdminApp role={role} demo={isDemo()} integrations={integrations} siteUrl={process.env.NEXT_PUBLIC_SITE_URL || ""} />;
}
