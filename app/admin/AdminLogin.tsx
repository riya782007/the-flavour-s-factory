"use client";
import { useState } from "react";

export function AdminLogin({ demo }: { demo: boolean }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  async function go() {
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }) });
    if (r.ok) location.reload();
    else setErr((await r.json()).error);
  }
  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink p-4">
      <div className="card w-full max-w-sm p-6 text-center">
        <img src="/icon.svg" alt="" className="mx-auto h-14 w-14 rounded-2xl" />
        <h1 className="mt-3 font-display text-2xl font-bold">Control room</h1>
        <p className="text-sm text-muted">Enter your staff PIN</p>
        <input className="input mt-4 text-center font-mono text-2xl tracking-[.5em]" type="password" inputMode="numeric" maxLength={8} value={pin}
          onChange={(e) => setPin(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} autoFocus />
        <button className="btn-leaf mt-3 w-full" onClick={go}>Open</button>
        {err && <p className="mt-2 text-sm text-chilli">{err}</p>}
        {demo && <p className="mt-3 rounded-xl bg-turmeric/20 p-2 text-xs">Preview: owner PIN 1234, staff PIN 0000. Set OWNER_PIN and STAFF_PIN before going live.</p>}
      </div>
    </div>
  );
}
