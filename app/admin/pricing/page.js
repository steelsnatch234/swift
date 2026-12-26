"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Admin pricing settings: edit weight group bases, per-km rate and size surcharge.
// Changes save to the database and take effect on the quote form immediately.
const LABELS = {
  base_small: "Small (0-10 kg) base",
  base_medium: "Medium (11-50 kg) base",
  base_large: "Large (51-200 kg) base",
  base_bulk: "Bulk (200+ kg) base",
  per_km: "Rate per km",
  surcharge_per_m3: "Size surcharge per m³ (over 1 m³)",
};

export default function PricingPage() {
  const [pricing, setPricing] = useState(null);
  const [saved, setSaved] = useState(false);
  const router = useRouter();

  const load = () =>
    fetch("/api/admin/pricing").then((r) => {
      if (r.status === 401) { router.push("/admin/login"); return null; }
      return r.json();
    }).then((d) => d !== null && setPricing(d));
  useEffect(() => { load(); }, []);

  const save = async () => {
    const res = await fetch("/api/admin/pricing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pricing),
    });
    if (res.ok) {
      setPricing(await res.json());
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  if (pricing === null) return <main className="min-h-screen bg-slate-50 px-[6%] pt-28 text-center text-slate-500 dark:bg-[#081527] dark:text-slate-400">Loading…</main>;

  return (
    <main className="min-h-screen bg-slate-50 px-[6%] pt-28 pb-20 dark:bg-[#081527]">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0b1f3a] dark:text-white">Pricing settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">These values drive the customer&apos;s instant estimate. Changes apply immediately.</p>
        </div>
        <a href="/admin" className="rounded-md border border-slate-300 px-4 py-2 text-slate-500 dark:border-slate-600 dark:text-slate-300">← Orders</a>
      </div>
      <div className="max-w-xl space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700/80 dark:bg-[#11243f] dark:shadow-none">
        {Object.entries(LABELS).map(([key, label]) => (
          <label key={key} className="block">
            <span className="mb-1 block text-sm font-bold text-slate-600 dark:text-slate-300">{label}</span>
            <input type="number" min="0" className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-[#1a2233] transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30 focus:outline-none dark:border-slate-600 dark:bg-[#0b1f3a] dark:text-white"
              value={pricing[key]} onChange={(e) => setPricing({ ...pricing, [key]: e.target.value })} />
          </label>
        ))}
        <button onClick={save} className="min-h-11 w-full rounded-lg bg-amber-500 font-bold text-[#0b1f3a] shadow transition hover:bg-amber-400 active:scale-[.99]">
          Save pricing
        </button>
        {saved && <p className="text-center text-sm font-bold text-green-600 dark:text-green-400">Saved. New quotes use these values now.</p>}
      </div>
    </main>
  );
}
