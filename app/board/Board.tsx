"use client";
// Order-ready screen for a TV at the counter (BK style). Open /board on any smart TV browser.
import { useEffect, useRef, useState } from "react";

export function Board() {
  const [d, setD] = useState<{ preparing: number[]; ready: number[] }>({ preparing: [], ready: [] });
  const prevReady = useRef<number[]>([]);
  const [flash, setFlash] = useState<number | null>(null);

  useEffect(() => {
    const tick = async () => {
      const r = await fetch("/api/board", { cache: "no-store" }).then((x) => x.json()).catch(() => null);
      if (!r) return;
      const fresh = r.ready.find((t: number) => !prevReady.current.includes(t));
      if (fresh && prevReady.current.length) {
        setFlash(fresh);
        setTimeout(() => setFlash(null), 6000);
      }
      prevReady.current = r.ready;
      setD(r);
    };
    tick();
    const t = setInterval(tick, 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="grid min-h-dvh grid-cols-2 bg-ink text-white">
      <section className="p-8">
        <h1 className="text-3xl font-bold text-white/70">Preparing 🔥</h1>
        <div className="mt-6 flex flex-wrap gap-4">{d.preparing.map((t) => <span key={t} className="rounded-2xl bg-white/10 px-6 py-4 font-display text-5xl font-bold">{t}</span>)}</div>
      </section>
      <section className="bg-leaf p-8">
        <h1 className="text-3xl font-bold">Ready ✅ please collect</h1>
        <div className="mt-6 flex flex-wrap gap-4">{d.ready.map((t) => <span key={t} className="rounded-2xl bg-white px-6 py-4 font-display text-6xl font-bold text-leaf">{t}</span>)}</div>
      </section>
      {flash && (
        <div className="pop fixed inset-0 flex items-center justify-center bg-leaf/95">
          <div className="text-center"><div className="text-4xl">Order</div><div className="font-display text-[12rem] font-bold leading-none">{flash}</div><div className="text-4xl">is ready!</div></div>
        </div>
      )}
    </div>
  );
}
