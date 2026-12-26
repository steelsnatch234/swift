import { NextResponse } from "next/server";
import crypto from "crypto";
import { getOrder, saveOrder } from "../../../../lib/db";

// Paystack calls this when payment succeeds.
// Live mode: every request must carry x-paystack-signature = HMAC SHA512 of the raw body keyed with PAYSTACK_SECRET_KEY.
// Demo mode (no key): events are ignored entirely. Demo payments are marked paid by /api/pay,
// so an unsigned webhook must never be able to mark an order paid.
export async function POST(req) {
  const rawBody = await req.text();
  const key = process.env.PAYSTACK_SECRET_KEY;
  const live = key && key !== "your_secret_key_here";

  if (!live) {
    return NextResponse.json({ ok: true, ignored: "demo mode" });
  }

  const signature = req.headers.get("x-paystack-signature") || "";
  const expected = crypto.createHmac("sha512", key).update(rawBody).digest("hex");
  const a = Buffer.from(signature, "utf8");
  const b = Buffer.from(expected, "utf8");
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!valid) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (event.event === "charge.success") {
    const order = getOrder(event.data?.reference);
    if (order) {
      order.paid = true;
      order.status = "paid";
      saveOrder(order);
    }
  }
  return NextResponse.json({ ok: true });
}
