"use client";

import { useState } from "react";
import { BTN_NAVY, CARD, EYEBROW, H2, INPUT, SECTION } from "./ui";

const SHIPMENTS = {
  "SH-2026-0847": { status: "In transit", route: "Lagos → Abuja", progress: 65, eta: "Tomorrow, 2:00 PM", last: "Ilorin hub, 6:42 AM" },
  "SH-2026-0902": { status: "Delivered", route: "Lagos → Ibadan", progress: 100, eta: "Delivered today, 9:15 AM", last: "Recipient signed: A. Bello" },
  "SH-2026-0771": { status: "Processing", route: "Kano warehouse", progress: 10, eta: "Leaves depot tonight", last: "Label printed" },
};

export default function Tracking() {
  const [id, setId] = useState("");
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const track = () => {
    const s = SHIPMENTS[id.trim().toUpperCase()];
    setNotFound(!s);
    setResult(s || null);
  };

  return (
    <section id="track" className={`scroll-mt-32 sm:scroll-mt-24 bg-slate-100 text-center dark:bg-[#0d1d36] ${SECTION}`}>
      <p className={EYEBROW}>Shipment tracking</p>
      <h2 className={`mb-12 mt-3 ${H2}`}>Where&apos;s my freight?</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          track();
        }}
        className="mx-auto flex max-w-xl flex-col gap-3 sm:flex-row"
      >
        <input
          className={`${INPUT} w-full sm:flex-1`}
          value={id}
          onChange={(e) => setId(e.target.value)}
          placeholder="Enter tracking number e.g. SH-2026-0847"
          aria-label="Tracking number"
        />
        <button type="submit" className={`${BTN_NAVY} sm:px-8`}>Track</button>
      </form>
      {notFound && (
        <p className="mt-5 text-sm text-red-600 dark:text-red-400">No shipment found. Try SH-2026-0847, SH-2026-0902 or SH-2026-0771.</p>
      )}
      {result && (
        <div className={`mx-auto mt-8 max-w-md p-6 text-left ${CARD}`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-lg font-bold text-[#0b1f3a] dark:text-white">{result.status}</p>
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-400">{result.progress}%</span>
          </div>
          <p className="mt-1 text-slate-500 dark:text-slate-400">{result.route}</p>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-700" style={{ width: `${result.progress}%` }} />
          </div>
          <p className="mt-5 text-sm text-slate-700 dark:text-slate-200">
            <b>ETA:</b> {result.eta}
            <br />
            <b>Last scan:</b> {result.last}
          </p>
        </div>
      )}
    </section>
  );
}
