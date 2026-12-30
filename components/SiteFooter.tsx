import Link from "next/link";
import { SITE, waHref } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-ink text-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <div className="font-display text-xl font-bold">{SITE.name}</div>
          <p className="mt-2 text-sm text-cream/70">{SITE.tagline}</p>
        </div>
        <div className="text-sm">
          <div className="font-semibold">Visit</div>
          <p className="mt-1 text-cream/70">{SITE.address}</p>
          <p className="text-cream/70">{SITE.hours}</p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link href="/order" className="hover:underline">Order ahead</Link>
          <Link href="/club" className="hover:underline">Dosa Club rewards</Link>
          <a href={waHref("Hi! I'd like to know about bulk / office orders")} className="hover:underline">Office & party orders on WhatsApp</a>
          {SITE.instagram && <a href={SITE.instagram} className="hover:underline">Instagram</a>}
        </div>
      </div>
      <div className="border-t border-cream/10 py-4 text-center text-xs text-cream/50">© {new Date().getFullYear()} {SITE.name}. Prices include no hidden fees: GST shown at checkout.</div>
    </footer>
  );
}
