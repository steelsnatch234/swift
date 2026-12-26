"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Staff management (admin only): create accounts, pick exactly what each person can access.
const PERM_LABELS = {
  orders: "Orders: verify costs, mark shipped, set ETA",
  live: "Live dispatch: watch vehicle positions",
  riders: "Riders: add riders, manage tokens",
  pricing: "Pricing: change base prices and rates",
};

export default function StaffPage() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ name: "", password: "", perms: [] });
  const router = useRouter();

  const load = () =>
    fetch("/api/admin/staff").then((r) => {
      if (r.status === 401 || r.status === 403) { router.push("/admin"); return null; }
      return r.json();
    }).then((d) => d !== null && setData(d));
  useEffect(() => { load(); }, []);

  const toggle = (p) => setForm({ ...form, perms: form.perms.includes(p) ? form.perms.filter((x) => x !== p) : [...form.perms, p] });

  const add = async () => {
    if (!form.name.trim() || !form.password) return;
    await fetch("/api/admin/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setForm({ name: "", password: "", perms: [] });
    load();
  };

  const act = async (id, body) => {
    await fetch("/api/admin/staff", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...body }) });
    load();
  };

  if (data === null) return <main className="min-h-screen bg-slate-50 px-[6%] pt-28 text-center text-slate-500 dark:bg-[#081527] dark:text-slate-400">Loading…</main>;

  return (
    <main className="min-h-screen bg-slate-50 px-[6%] pt-28 pb-20 dark:bg-[#081527]">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-[#0b1f3a] dark:text-white">Staff access</h1>
        <a href="/admin" className="rounded-md border border-slate-300 px-4 py-2 text-slate-500 dark:border-slate-600 dark:text-slate-300">← Orders</a>
      </div>

      <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700/80 dark:bg-[#11243f] dark:shadow-none">
        <p className="mb-4 font-bold text-[#0b1f3a] dark:text-white">New staff account</p>
        <div className="flex flex-wrap gap-3">
          <input className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-4 text-[#1a2233] transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30 focus:outline-none dark:border-slate-600 dark:bg-[#0b1f3a] dark:text-white dark:placeholder:text-slate-500" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-4 text-[#1a2233] transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30 focus:outline-none dark:border-slate-600 dark:bg-[#0b1f3a] dark:text-white dark:placeholder:text-slate-500" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {Object.entries(PERM_LABELS).map(([perm, label]) => (
            <label key={perm} className={`cursor-pointer rounded-lg border px-3 py-3 text-sm transition dark:text-slate-200 ${form.perms.includes(perm) ? "border-amber-500 bg-amber-50 font-bold text-[#0b1f3a] dark:bg-amber-500/15 dark:text-white" : "border-slate-300 hover:border-amber-400 dark:border-slate-600"}`}>
              <input type="checkbox" className="hidden" checked={form.perms.includes(perm)} onChange={() => toggle(perm)} />
              {label}
            </label>
          ))}
        </div>
        <button onClick={add} className="mt-4 min-h-11 w-full rounded-lg bg-amber-500 font-bold text-[#0b1f3a] shadow transition hover:bg-amber-400 active:scale-[.99]">Create account</button>
      </div>

      <div className="mt-8 space-y-3">
        {data.staff.length === 0 && <p className="text-slate-500 dark:text-slate-400">No staff accounts yet. The admin account has full access to everything.</p>}
        {data.staff.map((s) => (
          <div key={s.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-[#11243f] dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-[#0b1f3a] dark:text-white">{s.name} {s.active ? "" : "· deactivated"}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">can see: {s.perms.map((p) => PERM_LABELS[p].split(":")[0]).join(", ")}</p>
              </div>
              <div className="flex gap-2">
                {s.active
                  ? <button onClick={() => act(s.id, { action: "deactivate" })} className="min-h-11 rounded-lg border border-red-300 px-3 py-2 text-sm text-red-600 dark:border-red-500/50 dark:text-red-400">Deactivate</button>
                  : <button onClick={() => act(s.id, { action: "reactivate" })} className="min-h-11 rounded-lg border border-green-300 px-3 py-2 text-sm text-green-700 dark:border-green-500/50 dark:text-green-400">Reactivate</button>}
                <button onClick={() => { const pw = window.prompt(`New password for ${s.name} (at least 6 characters):`); if (pw && pw.length >= 6) act(s.id, { password: pw }); else if (pw !== null) window.alert("Password must be at least 6 characters."); }} className="min-h-11 rounded-lg bg-slate-200 px-3 py-2 text-sm font-bold text-[#0b1f3a] dark:bg-slate-700 dark:text-white">Reset password</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">Staff sign in at /admin/login with their name + password. They only see the sections u ticked, enforced on the server too, not just hidden.</p>
    </main>
  );
}
