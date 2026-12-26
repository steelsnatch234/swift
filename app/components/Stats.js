import { EYEBROW, SECTION } from "./ui";

const stats = [
  { n: "12k+", label: "Deliveries monthly" },
  { n: "98%", label: "On-time rate" },
  { n: "40+", label: "Cities covered" },
  { n: "24/7", label: "Live support" },
];

export default function Stats() {
  return (
    <section id="stats" className={`scroll-mt-32 sm:scroll-mt-24 bg-gradient-to-br from-[#0b1f3a] via-[#122c4f] to-[#0b1f3a] text-center text-white ${SECTION}`}>
      <p className={EYEBROW.replace("text-amber-600", "text-amber-400")}>Why SwiftHaul</p>
      <h2 className="mb-12 mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">Numbers that move</h2>
      <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-white/10 bg-white/[0.04] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/40 hover:bg-white/[0.07]"
          >
            <b className="block text-4xl font-extrabold text-amber-500 sm:text-5xl">{s.n}</b>
            <div className="mt-2 text-sm uppercase tracking-wider text-slate-300">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
