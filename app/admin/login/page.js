"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BTN_PRIMARY, INPUT } from "../../components/ui";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      router.push("/admin");
    } else {
      setError(true);
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0b1f3a] via-[#122c4f] to-[#081527] px-4">
      <form onSubmit={login} className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 shadow-2xl shadow-black/30 dark:border-slate-700/80 dark:bg-[#11243f]">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-amber-500/15 text-xl">🔒</div>
        <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-[#0b1f3a] dark:text-white">SwiftHaul Admin</h1>
        <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">Staff access only.</p>
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
          className={`${INPUT} w-full`} placeholder="Admin password" aria-label="Admin password" />
        {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">Wrong password.</p>}
        <button disabled={busy} className={`${BTN_PRIMARY} mt-4 w-full py-3`}>
          {busy ? "Checking…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
