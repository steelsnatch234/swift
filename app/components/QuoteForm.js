"use client";

import { useState } from "react";
import { BTN_PRIMARY, CARD, INPUT } from "./ui";

const WEIGHT_GROUPS = {
  small: "Small (0-10 kg)",
  medium: "Medium (11-50 kg)",
  large: "Large (51-200 kg)",
  bulk: "Bulk (200+ kg)",
};

const LABEL = "mt-5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400";

export default function QuoteForm() {
  const [form, setForm] = useState({
    name: "", phone: "", item: "", pickup: "", dropoff: "", distanceKm: "",
    weightGroup: "small", length: "", width: "", height: "",
  });
  const [estimate, setEstimate] = useState(null);
  const [orderId, setOrderId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Editing any field invalidates the shown estimate, so the next press re-estimates instead of ordering at an old price.
  const set = (k) => (e) => {
    setEstimate(null);
    setForm((f) => ({ ...f, [k]: e.target.value }));
  };
  const payload = () => ({ ...form, distanceKm: Number(form.distanceKm), length: Number(form.length), width: Number(form.width), height: Number(form.height) });

  const getEstimate = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      const data = await res.json();
      if (typeof data.estimate === "number") setEstimate(data.estimate);
      else setError(data.error || "Could not get an estimate. Please try again.");
    } catch {
      setError("Network problem. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const submitOrder = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      const data = await res.json();
      if (data.id) setOrderId(data.id);
      else setError(data.error || "Could not place the order. Please try again.");
    } catch {
      setError("Network problem. Your order was not placed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  // First press estimates; once an estimate is showing, the same button places the order.
  const onSubmit = (e) => {
    if (estimate == null) return getEstimate(e);
    e.preventDefault();
    return submitOrder();
  };

  if (orderId) {
    return (
      <div className={`mx-auto max-w-xl p-8 text-left ${CARD}`}>
        <p className="text-lg font-bold text-[#0b1f3a] dark:text-amber-400">Order placed</p>
        <p className="mt-3 text-slate-600 dark:text-slate-300">Your tracking / order ID:</p>
        <p className="my-2 text-2xl font-extrabold text-[#0b1f3a] dark:text-white">{orderId}</p>
        <p className="text-slate-500 dark:text-slate-400">Estimated cost: ₦{estimate?.toLocaleString()}</p>
        <p className="mt-3 text-slate-500 dark:text-slate-400">We&apos;ll verify the goods physically, then your final cost shows on your order page for payment.</p>
        <a href={`/orders/${orderId}`} className={`${BTN_PRIMARY} mt-6`}>View my order</a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={`mx-auto max-w-xl p-6 text-left sm:p-8 ${CARD}`}>
      <div className="grid gap-3 sm:grid-cols-2">
        <input required className={INPUT} placeholder="Your name" value={form.name} onChange={set("name")} />
        <input required className={INPUT} placeholder="Phone number" value={form.phone} onChange={set("phone")} />
        <input required className={`${INPUT} sm:col-span-2`} placeholder="What are you shipping?" value={form.item} onChange={set("item")} />
        <input required className={INPUT} placeholder="Pickup city" value={form.pickup} onChange={set("pickup")} />
        <input required className={INPUT} placeholder="Destination city" value={form.dropoff} onChange={set("dropoff")} />
        <input required type="number" min="1" className={`${INPUT} sm:col-span-2`} placeholder="Distance (km)" value={form.distanceKm} onChange={set("distanceKm")} />
      </div>
      <p className={LABEL}>Package dimensions (cm)</p>
      <div className="mt-2 grid grid-cols-3 gap-3">
        <input required type="number" min="1" className={INPUT} placeholder="Length" value={form.length} onChange={set("length")} />
        <input required type="number" min="1" className={INPUT} placeholder="Width" value={form.width} onChange={set("width")} />
        <input required type="number" min="1" className={INPUT} placeholder="Height" value={form.height} onChange={set("height")} />
      </div>
      <p className={LABEL}>Weight group</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {Object.entries(WEIGHT_GROUPS).map(([key, label]) => (
          <label
            key={key}
            className={`cursor-pointer rounded-lg border px-3 py-3 text-center text-sm transition-all duration-200 hover:border-amber-400 dark:text-slate-200 ${
              form.weightGroup === key
                ? "border-amber-500 bg-amber-50 font-bold text-[#0b1f3a] dark:bg-amber-500/15 dark:text-white"
                : "border-slate-300 dark:border-slate-600"
            }`}
          >
            <input type="radio" name="weightGroup" className="hidden" checked={form.weightGroup === key} onChange={() => setForm({ ...form, weightGroup: key })} />
            {label}
          </label>
        ))}
      </div>
      {estimate != null && (
        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
          <p className="font-bold text-[#0b1f3a] dark:text-white">Estimated cost: ₦{estimate.toLocaleString()}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Final price is confirmed after we physically verify the goods.</p>
        </div>
      )}
      {error && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
      <button type="submit" disabled={busy} className={`${BTN_PRIMARY} mt-6 w-full py-3.5`}>
        {busy ? "Please wait…" : estimate == null ? "Get estimate" : "Place order"}
      </button>
    </form>
  );
}
