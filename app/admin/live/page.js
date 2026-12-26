"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BTN_GHOST } from "../../components/ui";

// Dispatch live map: admin session only. Shows every vehicle ping.
export default function LivePage() {
  const [live, setLive] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const load = () =>
      fetch("/api/admin/live").then((r) => {
        if (r.status === 401) { router.push("/admin/login"); return null; }
        return r.json();
      }).then((d) => { if (Array.isArray(d)) setLive(d); }).catch(() => {});
    load();
    const t = setInterval(load, 5000); // 5s refresh = "live"
    return () => clearInterval(t);
  }, []);

  return (
    <main className="min-h-screen bg-[#081527] px-[6%] pt-32 pb-24 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Dispatch: live tracking</h1>
            <p className="mt-2 text-slate-400">Vehicle positions refresh every 5 seconds. Customers never see this page.</p>
          </div>
          <a href="/admin" className={BTN_GHOST.replace("text-slate-200", "text-slate-300").replace("dark:text-slate-200", "text-slate-300")}>← Orders</a>
        </div>
        {live === null && <p className="text-slate-400">Loading…</p>}
        {live && live.length === 0 && <p className="text-slate-400">No active shipments in transit yet. Driver pings show up here.</p>}
        <div className="grid gap-6 md:grid-cols-2">
          {live && live.map((o) => (
            <div key={o.id} className="rounded-xl border border-white/10 bg-[#0f2543] p-6 shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <p className="font-bold text-amber-400">{o.id}: {o.item}</p>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">{o.status}</span>
              </div>
              <p className="mt-1 text-sm text-slate-400">{o.pickup} → {o.dropoff}</p>
              <p className="mt-4 font-mono text-sm text-slate-200">📍 {o.last.lat?.toFixed(5)}, {o.last.lng?.toFixed(5)}</p>
              {o.last.note && <p className="text-sm text-slate-400">note: {o.last.note}</p>}
              <p className="mt-1 text-xs text-slate-500">last ping {new Date(o.last.at).toLocaleString()} · {o.history.length} pings total</p>
              {o.eta && <p className="mt-2 text-sm font-semibold text-amber-300">ETA: {o.eta}</p>}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
