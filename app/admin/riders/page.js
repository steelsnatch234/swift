"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BTN_GHOST, BTN_NAVY, CARD, INPUT } from "../../components/ui";

// Rider management: add riders, hand out tokens, kill or regenerate leaked ones.
export default function RidersPage() {
  const [riders, setRiders] = useState(null);
  const [name, setName] = useState("");
  const [copied, setCopied] = useState("");
  const router = useRouter();

  const load = () =>
    fetch("/api/admin/riders").then((r) => {
      if (r.status === 401) { router.push("/admin/login"); return null; }
      return r.json();
    }).then((d) => { if (Array.isArray(d)) setRiders(d); }).catch(() => {});
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!name.trim()) return;
    await fetch("/api/admin/riders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    setName("");
    load();
  };

  const act = async (id, action) => {
    await fetch("/api/admin/riders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    load();
  };

  if (riders === null) return <main className="min-h-screen bg-slate-50 px-[6%] pt-28 text-center text-slate-500 dark:bg-[#081527] dark:text-slate-400">Loading…</main>;

  return (
    <main className="min-h-screen bg-slate-50 px-[6%] pt-32 pb-24 dark:bg-[#081527]">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-white">Riders</h1>
          <a href="/admin" className={BTN_GHOST}>← Orders</a>
        </div>
        <div className="mb-8 flex flex-col gap-2 sm:flex-row">
          <input className={`${INPUT} sm:w-72`} placeholder="New rider name e.g. Musa"
            value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
          <button onClick={add} className={BTN_NAVY}>Add rider</button>
        </div>
        {riders.length === 0 && <p className="text-slate-500 dark:text-slate-400">No riders yet.</p>}
        <div className="space-y-4">
          {riders.map((r) => (
            <div key={r.id} className={`p-5 ${CARD}`}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-bold text-[#0b1f3a] dark:text-white">{r.name} {r.active ? "" : <span className="font-normal text-slate-500 dark:text-slate-400">· deactivated</span>}</p>
                  <button onClick={() => { navigator.clipboard?.writeText(r.token); setCopied(r.id); }}
                    className="mt-1 max-w-full cursor-pointer break-all font-mono text-sm text-amber-600 transition-colors duration-200 hover:text-amber-500 dark:text-amber-400">
                    {copied === r.id ? "copied" : r.token}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {r.active ? (
                    <button onClick={() => act(r.id, "deactivate")} className="cursor-pointer rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-600 transition-all duration-200 hover:bg-red-50 dark:border-red-500/60 dark:text-red-400 dark:hover:bg-red-500/10">Deactivate</button>
                  ) : (
                    <button onClick={() => act(r.id, "reactivate")} className="cursor-pointer rounded-lg border border-green-300 px-3 py-2 text-sm font-semibold text-green-700 transition-all duration-200 hover:bg-green-50 dark:border-green-500/60 dark:text-green-400 dark:hover:bg-green-500/10">Reactivate</button>
                  )}
                  <button onClick={() => act(r.id, "regenerate")} className="cursor-pointer rounded-lg bg-amber-500 px-3 py-2 text-sm font-bold text-[#0b1f3a] transition-all duration-200 hover:bg-amber-400 active:scale-[0.98]">Regenerate token</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-10 text-sm text-slate-500 dark:text-slate-400">Riders sign in at /rider on their phone with their token. Leaked token? Regenerate it and the old one dies instantly.</p>
      </div>
    </main>
  );
}
