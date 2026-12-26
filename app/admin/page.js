"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BTN_GHOST, BTN_NAVY, BTN_PRIMARY, CARD, INPUT } from "../components/ui";

export default function AdminPage() {
  const [orders, setOrders] = useState(null);
  const [form, setForm] = useState({});
  const router = useRouter();

  const load = () =>
    fetch("/api/admin/orders").then((r) => {
      if (r.status === 401) { router.push("/admin/login"); return null; }
      return r.json();
    }).then((d) => { if (Array.isArray(d)) setOrders(d); }).catch(() => {});
  const [me, setMe] = useState(null);
  useEffect(() => { load(); }, []);
  useEffect(() => { fetch("/api/admin/login").then((r) => r.json()).then(setMe).catch(() => {}); }, []);


  const save = async (id, payload) => {
    try {
      await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
    } catch {}
    load();
  };

  if (orders === null) return <main className="min-h-screen bg-slate-50 px-[6%] pt-28 text-center text-slate-500 dark:bg-[#081527] dark:text-slate-400">Loading…</main>;

  return (
    <main className="min-h-screen bg-slate-50 px-[6%] pt-32 pb-24 dark:bg-[#081527]">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-white">Admin: orders</h1>
          <div className="flex flex-wrap gap-2">
            <a href="/admin/pricing" className="rounded-md bg-slate-200 px-4 py-2 font-bold text-[#0b1f3a]">Pricing →</a>
          <a href="/admin/riders" className={BTN_GHOST}>Riders →</a>
            <a href="/admin/live" className={BTN_GHOST}>Live dispatch →</a>
            <button onClick={async () => { await fetch("/api/admin/login", { method: "DELETE" }); router.push("/admin/login"); }} className={BTN_GHOST}>
              Sign out
            </button>
          </div>
        </div>
        {orders.length === 0 && <p className="text-slate-500 dark:text-slate-400">No orders yet.</p>}
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className={`p-6 ${CARD}`}>
              <p className="font-bold text-[#0b1f3a] dark:text-white">{o.id}: {o.item}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{o.name} · {o.phone} · {o.pickup} → {o.dropoff} · {o.weightGroup}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Estimate: ₦{o.estimatedCost.toLocaleString()} · status: {o.status}{o.paid ? " · PAID" : ""}{o.finalCost != null ? ` · final: ₦${o.finalCost.toLocaleString()}` : ""}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {o.finalCost == null && (
                  <input type="number" className={`${INPUT} w-40 py-2.5`} placeholder="Final cost ₦"
                    value={form["cost_" + o.id] || ""} onChange={(e) => setForm({ ...form, ["cost_" + o.id]: e.target.value })} />
                )}
                {o.finalCost == null && (
                  <button disabled={!(Number(form["cost_" + o.id]) > 0)} onClick={() => save(o.id, { finalCost: Number(form["cost_" + o.id]), status: "verified" })} className={`${BTN_NAVY} disabled:opacity-50`}>Verify and set</button>
                )}
                {o.paid && (
                  <>
                    <input className={`${INPUT} w-48 py-2.5`} placeholder="ETA e.g. Tomorrow 2pm"
                      value={form["eta_" + o.id] || ""} onChange={(e) => setForm({ ...form, ["eta_" + o.id]: e.target.value })} />
                    <button onClick={() => save(o.id, { status: "shipped", eta: form["eta_" + o.id] || "Coming soon" })} className={BTN_PRIMARY}>Mark shipped</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
