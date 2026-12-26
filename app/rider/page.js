"use client";

import { useEffect, useRef, useState } from "react";
import { BTN_PRIMARY, INPUT } from "../components/ui";

// Rider page: rider signs in with their token, picks their order, taps start.
// While active, the phone's GPS pings the dispatch board every 30 seconds.
export default function RiderPage() {
  const [token, setToken] = useState("");
  const [orderId, setOrderId] = useState("");
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState("");
  const [pings, setPings] = useState(0);
  const timerRef = useRef(null);

  const ping = async (tok, oid) => {
    if (!navigator.geolocation) { setStatus("This phone's browser can't share location."); return; }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const res = await fetch("/api/driver", {
          method: "POST",
          headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" },
          body: JSON.stringify({ id: oid, lat: pos.coords.latitude, lng: pos.coords.longitude, note: "" }),
        });
        if (res.ok) {
          setPings((p) => p + 1);
          setStatus("Location sent ✅");
        } else {
          setStatus("Ping rejected. Check token or order ID");
          stop();
        }
      } catch {
        setStatus("No connection. Will retry on the next ping.");
      }
    }, () => setStatus("Couldn't get GPS. Make sure location is on and allowed."), { enableHighAccuracy: true });
  };

  const start = () => {
    if (!token.trim() || !orderId.trim()) { setStatus("Enter your token and order ID first"); return; }
    setActive(true);
    ping(token.trim(), orderId.trim().toUpperCase());
    timerRef.current = setInterval(() => ping(token.trim(), orderId.trim().toUpperCase()), 30000);
  };

  const stop = () => {
    setActive(false);
    clearInterval(timerRef.current);
    setStatus("Tracking stopped");
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0b1f3a] via-[#122c4f] to-[#081527] px-4 py-16">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 shadow-2xl shadow-black/30 dark:border-slate-700/80 dark:bg-[#11243f]">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-white">Rider tracking</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500 dark:text-slate-400">Share your position with dispatch while on delivery.</p>
        <input className={`${INPUT} mb-3 w-full`} placeholder="Your rider token" aria-label="Rider token"
          value={token} onChange={(e) => setToken(e.target.value)} />
        <input className={`${INPUT} w-full`} placeholder="Order ID e.g. SH-2026-0001" aria-label="Order ID"
          value={orderId} onChange={(e) => setOrderId(e.target.value)} />
        {active ? (
          <button onClick={stop} className="mt-5 w-full cursor-pointer rounded-lg bg-red-600 py-3.5 font-bold text-white transition-all duration-200 hover:bg-red-500 active:scale-[0.98]">Stop tracking</button>
        ) : (
          <button onClick={start} className={`${BTN_PRIMARY} mt-5 w-full py-3.5`}>Start delivery</button>
        )}
        {status && <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-300">{status}</p>}
        {active && pings > 0 && <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">{pings} pings sent · every 30s</p>}
      </div>
    </main>
  );
}
