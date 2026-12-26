import { NextResponse } from "next/server";
import { readOrders } from "../../../../lib/db";

// Customer view: status + ETA only. Live location data is stripped out.
export async function GET(req, { params }) {
  const { id } = await params; // Next 16: params is a Promise
  const orders = readOrders();
  const order = orders.find((o) => o.id === id);
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({
    id: order.id,
    item: order.item,
    pickup: order.pickup,
    dropoff: order.dropoff,
    status: order.status,
    eta: order.eta || null,
    estimatedCost: order.estimatedCost,
    finalCost: order.finalCost,
    paid: order.paid,
    // deliberately NO live location here
  });
}
