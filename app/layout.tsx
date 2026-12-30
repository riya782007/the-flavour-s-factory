import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | Dosa, Idli & Filter Coffee in Connaught Place`, template: `%s | ${SITE.name}` },
  description: "Crisp dosas, soft idlis and real filter coffee in Connaught Place, New Delhi. Order ahead, skip the queue and earn Dosa Club points.",
  openGraph: { type: "website", siteName: SITE.name, locale: "en_IN" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Flavour's Factory", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#1f6f3a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: SITE.name,
    servesCuisine: ["South Indian"],
    priceRange: "₹₹",
    address: { "@type": "PostalAddress", streetAddress: SITE.address, addressLocality: "New Delhi", postalCode: "110001", addressCountry: "IN" },
    url: SITE.url,
    telephone: SITE.phone || undefined,
    acceptsReservations: false,
    hasMenu: `${SITE.url}/order`,
  };
  return (
    <html lang="en-IN">
      <body className="min-h-dvh font-sans antialiased">
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
