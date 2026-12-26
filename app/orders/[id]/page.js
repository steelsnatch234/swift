import { Suspense } from "react";
import OrderClient from "./orderClient";

export default function OrderPage() {
  return (
    <Suspense fallback={<main className="px-[6%] pt-32 pb-20 text-center">Loading…</main>}>
      <OrderClient />
    </Suspense>
  );
}
