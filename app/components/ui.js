// Shared design tokens so every section, card, field and button looks the same.
// Radius scale: rounded-lg for controls, rounded-xl for cards, rounded-full for pills.

export const SECTION = "px-[6%] py-20 sm:py-24";

export const EYEBROW =
  "text-xs font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400";

export const H2 =
  "text-3xl font-bold tracking-tight text-[#0b1f3a] sm:text-4xl dark:text-white";

export const CARD =
  "rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-[#0b1f3a]/10 dark:border-slate-700/80 dark:bg-[#11243f] dark:shadow-none dark:hover:shadow-black/40";

export const INPUT =
  "rounded-lg border border-slate-300 bg-white px-4 py-3 text-[#1a2233] placeholder:text-slate-400 transition-colors duration-200 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 dark:border-slate-600 dark:bg-[#0b1f3a] dark:text-white dark:placeholder:text-slate-500";

export const BTN_BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg font-bold transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

export const BTN_PRIMARY =
  BTN_BASE + " bg-amber-500 px-6 py-3 text-[#0b1f3a] shadow-sm hover:bg-amber-400 hover:shadow-lg hover:shadow-amber-500/25";

export const BTN_NAVY =
  BTN_BASE + " bg-[#0b1f3a] px-6 py-3 text-white shadow-sm hover:bg-[#122c4f] hover:shadow-lg hover:shadow-[#0b1f3a]/30 dark:border dark:border-slate-600 dark:bg-[#1d3a63] dark:hover:bg-[#25497a]";

export const BTN_GHOST =
  BTN_BASE + " border border-slate-300 px-4 py-2 text-slate-600 hover:border-amber-500 hover:text-amber-600 dark:border-slate-600 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-400";
