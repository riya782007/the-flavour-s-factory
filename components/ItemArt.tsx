import { ITEM_EMOJI } from "@/lib/format";

const BG: Record<string, string> = {
  dosa: "from-amber-200 to-orange-300", "idli-vada": "from-stone-100 to-amber-200", uttapam: "from-orange-200 to-red-300",
  meals: "from-lime-200 to-green-300", drinks: "from-amber-700/60 to-stone-400", sweets: "from-yellow-200 to-orange-200", deals: "from-rose-200 to-amber-200",
};

/** Placeholder food art until real photos are uploaded (Cloudinary). */
export function ItemArt({ categoryId, image, name, className = "" }: { categoryId: string; image?: string; name: string; className?: string }) {
  if (image) return <img src={image} alt={name} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  return (
    <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${BG[categoryId] ?? BG.dosa} ${className}`} aria-hidden>
      <span className="text-5xl drop-shadow-sm">{ITEM_EMOJI[categoryId] ?? "🍽️"}</span>
    </div>
  );
}
