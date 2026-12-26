import { NextResponse } from "next/server";
import { getOrder, saveOrder } from "../../../lib/db";

// Paystack test/demo mode: if no key is set, we simulate a successful payment
// so the full flow works before the company drops in its real secret key.
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const id = body?.id;
  const order = getOrder(id);
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (order.finalCost == null) return NextResponse.json({ error: "not verified yet" }, { status: 400 });

  const key = process.env.PAYSTACK_SECRET_KEY;
  if (key && key !== "your_secret_key_here") {
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: order.email || "customer@swifthaul.io",
        amount: order.finalCost * 100, // kobo
        reference: order.id,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.status) {
      order.status = "awaiting_payment";
      saveOrder(order);
      return NextResponse.json({ redirect: data.data.authorization_url });
    }
    return NextResponse.json({ error: "paystack init failed" }, { status: 502 });
  }

  // demo mode: no key configured, mark paid directly
  order.paid = true;
  order.status = "paid";
  saveOrder(order);
  return NextResponse.json({ demo: true });
}
