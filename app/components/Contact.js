import QuoteForm from "./QuoteForm";
import { EYEBROW, H2, SECTION } from "./ui";

export default function Contact() {
  return (
    <section id="contact" className={`scroll-mt-32 sm:scroll-mt-24 bg-white text-center dark:bg-[#081527] ${SECTION}`}>
      <p className={EYEBROW}>Get started</p>
      <h2 className={`mb-4 mt-3 ${H2}`}>Request a quote</h2>
      <p className="mx-auto mb-12 max-w-lg text-slate-500 dark:text-slate-400">
        Enter your shipment details for an instant estimate. We confirm the final price after physically verifying the goods, then you pay right here.
      </p>
      <QuoteForm />
    </section>
  );
}
