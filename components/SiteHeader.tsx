import Link from "next/link";
import { SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/5 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <img src="/icon.svg" alt="" width={36} height={36} className="rounded-xl" />
          <span className="font-display text-lg font-bold leading-tight">{SITE.name}</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm font-semibold sm:gap-3">
          <Link href="/order" className="hidden rounded-full px-3 py-2 hover:bg-white sm:inline">Menu</Link>
          <Link href="/club" className="rounded-full px-3 py-2 hover:bg-white">Dosa Club</Link>
          <Link href="/order" className="btn-primary !px-4 !py-2">Order now</Link>
        </nav>
      </div>
    </header>
  );
}
