// Restaurant facts shown on the site. Values marked TODO need the owner's confirmation.
export const SITE = {
  name: process.env.NEXT_PUBLIC_RESTAURANT_NAME || "The Flavour's Factory",
  tagline: "South Indian, made fresh in Connaught Place",
  // TODO(owner): confirm. Public listing (EazyDiner) shows N-19, Connaught Circus, KG Marg side.
  address: process.env.NEXT_PUBLIC_ADDRESS || "N-19, Connaught Circus, Connaught Place, New Delhi 110001",
  mapsQuery: process.env.NEXT_PUBLIC_MAPS_QUERY || "The Flavor Factory N-19 Connaught Place New Delhi",
  hours: process.env.NEXT_PUBLIC_HOURS || "Every day, 11:00 am to 10:30 pm",
  phone: process.env.NEXT_PUBLIC_PHONE || "",
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, ""),
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  zomatoUrl: process.env.NEXT_PUBLIC_ZOMATO_URL || "",
  swiggyUrl: process.env.NEXT_PUBLIC_SWIGGY_URL || "",
};

export function waHref(text = "Hi") {
  return SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : "/order";
}
