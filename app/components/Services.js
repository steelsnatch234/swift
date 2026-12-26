import { CARD, EYEBROW, H2, SECTION } from "./ui";

const services = [
  { icon: "🚛", title: "Ground Freight", text: "FTL and LTL trucking with real-time GPS tracking and 98% on-time delivery." },
  { icon: "📦", title: "Warehousing", text: "Secure, climate-controlled storage with inventory management and same-day dispatch." },
  { icon: "🛵", title: "Last-Mile Delivery", text: "Fast urban delivery that gets parcels from the depot to the doorstep in hours." },
  { icon: "🌐", title: "Global Forwarding", text: "Air and sea freight with customs handling, so international shipping stays simple." },
];

export default function Services() {
  return (
    <section id="services" className={`scroll-mt-32 sm:scroll-mt-24 text-center ${SECTION}`}>
      <p className={EYEBROW}>What we do</p>
      <h2 className={`mb-12 mt-3 ${H2}`}>Services built for your supply chain</h2>
      <div className="grid gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
        {services.map((s) => (
          <div
            key={s.title}
            className={`group relative overflow-hidden p-7 hover:-translate-y-1.5 hover:border-amber-400/60 dark:hover:border-amber-500/50 ${CARD}`}
          >
            <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-amber-500 to-amber-300 transition-transform duration-300 group-hover:scale-x-100" />
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-500/10 text-2xl">{s.icon}</div>
            <h3 className="mb-2 mt-5 text-lg font-bold text-[#0b1f3a] dark:text-white">{s.title}</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
