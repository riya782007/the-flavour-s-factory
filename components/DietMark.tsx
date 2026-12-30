import { DIET } from "@/lib/format";

/** FSSAI-style square veg / non-veg mark. */
export function DietMark({ diet, size = 14 }: { diet: string; size?: number }) {
  const d = DIET[diet] ?? DIET.veg;
  return (
    <span title={d.label} aria-label={d.label} className="inline-flex shrink-0 items-center justify-center rounded-[3px] border-2 bg-white" style={{ width: size, height: size, borderColor: d.color }}>
      {diet === "nonveg" || diet === "egg" ? (
        <span style={{ width: 0, height: 0, borderLeft: `${size / 4}px solid transparent`, borderRight: `${size / 4}px solid transparent`, borderBottom: `${size / 2.4}px solid ${d.color}` }} />
      ) : (
        <span className="rounded-full" style={{ width: size / 2.2, height: size / 2.2, background: d.color }} />
      )}
    </span>
  );
}
