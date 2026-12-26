"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BTN_PRIMARY, CARD } from "../../components/ui";

export default function OrderClient() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const load = () => fetch(`/api/orders/${id}`).then((r) => r.json()).then(setOrder).catch(() => {});
    load();
    const t = setInterval(load, 10000); // refresh while waiting for verification
    return () => clearInterval(t);
  }, [id]);

  if (!order || order.error) return <main className="px-[6%] pt-32 pb-20 text-center text-slate-500 dark:text-slate-400">Order not found.</main>;

  const verified = order.finalCost != null;

  const pay = async () => {
    setPaying(true);
    try {
      const res = await fetch("/api/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: order.id }),
      });
      const data = await res.json();
      if (data.redirect) {
        window.location.href = data.redirect; // real Paystack checkout
        return;
      }
      const o = await fetch(`/api/orders/${id}`).then((r) => r.json());
      setOrder(o);
    } catch {
      // network hiccup: leave the button usable so the customer can retry
    }
    setPaying(false);
  };

  return (
    <main className="min-h-screen bg-slate-50 px-[6%] pt-32 pb-24 dark:bg-[#081527]">
      <div className={`mx-auto max-w-lg p-6 sm:p-8 ${CARD}`}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400">Order {order.id}</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-white">{order.item}</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">{order.pickup} → {order.dropoff}</p>
        <div className="mt-6 space-y-2 text-slate-700 dark:text-slate-200">
          <p><b>Status:</b> {order.status.replace(/_/g, " ")}</p>
          <p><b>Estimated cost:</b> ₦{order.estimatedCost.toLocaleString()}</p>
          {verified && <p className="text-lg font-bold text-green-700 dark:text-green-400">Verified final cost: ₦{order.finalCost.toLocaleString()}</p>}
        </div>
        {verified && !order.paid && (
          <button onClick={pay} disabled={paying} className={`${BTN_PRIMARY} mt-6 w-full py-3.5`}>
            {paying ? "Processing…" : `Pay ₦${order.finalCost.toLocaleString()} now`}
          </button>
        )}
        {order.paid && <p className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 font-bold text-green-700 dark:border-green-500/30 dark:bg-green-900/30 dark:text-green-400">Payment received. Your shipment is being processed 🚚</p>}
        {!verified && <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-slate-600 dark:border-amber-500/30 dark:bg-amber-900/20 dark:text-slate-300">Waiting for physical verification. This page updates automatically once the company confirms the final price.</p>}
      </div>
    </main>
  );
}
