import { NextResponse } from "next/server";
import { readOrders, getOrder, saveOrder } from "../../../../lib/db";
import { requirePerm } from "../../../../lib/auth";

export async function GET(req) {
  const denied = requirePerm(req, "orders");
  if (denied) return denied;
  return NextResponse.json(readOrders());
}

// admin verifies physically then posts the final cost, sets status and ETA
export async function PATCH(req) {
  const denied = requirePerm(req, "orders");
  if (denied) return denied;
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const { id, finalCost, status, eta } = body || {};
  const order = getOrder(id);
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (finalCost != null) {
    const n = Number(finalCost);
    if (!Number.isFinite(n) || n < 0 || n > 1e12) {
      return NextResponse.json({ error: "finalCost must be a non-negative number" }, { status: 400 });
    }
    order.finalCost = Math.round(n);
  }
  if (status) order.status = String(status).slice(0, 60);
  if (eta != null) order.eta = String(eta).slice(0, 120); // shown to customer after shipping
  saveOrder(order);
  return NextResponse.json(order);
}
