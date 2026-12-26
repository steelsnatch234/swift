import { BTN_BASE } from "./ui";

export default function Hero() {
  return (
    <section
      className="relative isolate overflow-hidden bg-[#0b1f3a] bg-cover bg-center px-[6%] pt-40 pb-24 text-center text-white sm:pt-44 sm:pb-32"
      style={{ backgroundImage: "url('https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=1600')" }}
    >
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#0b1f3a]/95 via-[#122c4f]/85 to-[#0b1f3a]/95" />
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">Freight, Delivered Right.</h1>
        <p className="mx-auto mb-10 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-xl">
          Warehousing, ground transport and last-mile delivery across the country, on time, every time.
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="#contact" className={`${BTN_BASE} w-full bg-amber-500 px-9 py-3.5 text-[#0b1f3a] shadow-lg shadow-black/20 hover:bg-amber-400 hover:shadow-amber-500/30 sm:w-auto`}>
            Get a Quote
          </a>
          <a href="#track" className={`${BTN_BASE} w-full border-2 border-amber-500 px-8 py-3 text-amber-400 hover:bg-amber-500 hover:text-[#0b1f3a] sm:w-auto`}>
            Track Shipment
          </a>
        </div>
      </div>
    </section>
  );
}
