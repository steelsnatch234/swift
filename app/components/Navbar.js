import ThemeToggle from "./ThemeToggle";

const LINKS = [
  ["#services", "Services"],
  ["#stats", "Why Us"],
  ["#track", "Track"],
  ["#contact", "Contact"],
];

export default function Navbar() {
  return (
    <header className="fixed top-0 z-50 flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-white/5 bg-[#0b1f3a]/95 px-[6%] py-3 sm:py-4 text-white shadow-lg shadow-black/10 backdrop-blur-md">
      <a href="/" className="order-1 flex min-h-11 items-center text-lg font-extrabold tracking-wide transition-opacity duration-200 hover:opacity-90 sm:text-xl">
        Swift<span className="text-amber-500">Haul</span>
      </a>
      <nav className="order-3 flex w-full justify-between gap-x-4 text-sm sm:order-2 sm:w-auto sm:justify-end sm:gap-8">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} className="group relative inline-flex min-h-11 items-center px-1 text-slate-300 transition-colors duration-200 hover:text-amber-400">
            {label}
            <span className="absolute inset-x-0 -bottom-1 h-px origin-left scale-x-0 bg-amber-500 transition-transform duration-300 group-hover:scale-x-100" />
          </a>
        ))}
      </nav>
      <div className="order-2 flex sm:order-3">
        <ThemeToggle />
      </div>
    </header>
  );
}
