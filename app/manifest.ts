import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Flavour's Factory",
    short_name: "Flavour's",
    description: "Order ahead, earn Dosa Club points.",
    start_url: "/order",
    display: "standalone",
    background_color: "#fff8ec",
    theme_color: "#1f6f3a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
    shortcuts: [
      { name: "Kitchen orders", url: "/admin" },
      { name: "My Dosa Club", url: "/club" },
    ],
  };
}
