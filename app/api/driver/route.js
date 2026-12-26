import { NextResponse } from "next/server";
import { getOrder, saveOrder } from "../../../lib/db";
import { findRiderByToken } from "../../../lib/riders";

// Rider's phone pings this with the goods' live position.
// Auth: per-rider token, "Bearer RDR-xxxx". Tokens are revocable individually.
export async function POST(req) {
  const auth = (req.headers.get("authorization") || "").replace("Bearer ", "").trim();
  const rider = findRiderByToken(auth);
  if (!rider) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const { id, lat, lng, note } = body || {};
  const latN = Number(lat);
  const lngN = Number(lng);
  if (!Number.isFinite(latN) || latN < -90 || latN > 90 || !Number.isFinite(lngN) || lngN < -180 || lngN > 180) {
    return NextResponse.json({ error: "invalid coordinates" }, { status: 400 });
  }

  const order = getOrder(id);
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });

  if (!order.track) order.track = [];
  order.track.push({
    lat: latN,
    lng: lngN,
    note: String(note || "").slice(0, 200),
    rider: rider.name,
    at: new Date().toISOString(),
  });
  // keep the trail bounded so one order can't grow without limit
  if (order.track.length > 500) order.track = order.track.slice(-500);
  saveOrder(order);
  return NextResponse.json({ ok: true });
}
