import { NextResponse } from "next/server";
import { readOrders } from "../../../../lib/db";
import { requirePerm } from "../../../../lib/auth";

// LIVE dispatch view — admin session only. Never exposed to customers.
export async function GET(req) {
  const denied = requirePerm(req, "live");
  if (denied) return denied;
  const live = readOrders()
    .filter((o) => o.track && o.track.length > 0)
    .map((o) => ({
      id: o.id,
      item: o.item,
      pickup: o.pickup,
      dropoff: o.dropoff,
      status: o.status,
      eta: o.eta || null,
      last: o.track[o.track.length - 1],
      history: o.track,
    }));
  return NextResponse.json(live);
}
