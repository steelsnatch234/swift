import { NextResponse } from "next/server";
import crypto from "crypto";
import { readOrders, saveOrder } from "../../../lib/db";
import { rateLimit } from "../../../lib/ratelimit";
import { getPricing } from "../../../lib/pricing";
import { parseShipment } from "../../../lib/validate";

// Order ids look like SH-2026-8F3A-0001: year, 4 random hex chars, sequence.
// The random part makes ids impossible to enumerate; retry on collision.
function makeId(existing, year) {
  const taken = new Set(existing.map((o) => o.id));
  const seq = String(existing.length + 1).padStart(4, "0");
  for (let i = 0; i < 20; i++) {
    const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
    const id = `SH-${year}-${rand}-${seq}`;
    if (!taken.has(id)) return id;
  }
  throw new Error("could not generate unique order id");
}

const clean = (v, max) => String(v ?? "").trim().slice(0, max);

export async function POST(req) {
  const limited = rateLimit(req);
  if (limited) return limited;
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const parsed = parseShipment(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { weightGroup, distanceKm, length, width, height } = parsed.data;

  const name = clean(body.name, 120);
  const phone = clean(body.phone, 40);
  const item = clean(body.item, 200);
  const pickup = clean(body.pickup, 120);
  const dropoff = clean(body.dropoff, 120);
  if (!name || !phone || !item || !pickup || !dropoff) {
    return NextResponse.json({ error: "name, phone, item, pickup and dropoff are required" }, { status: 400 });
  }

  const p = getPricing();
  const volume = (length * width * height) / 1_000_000;
  const sizeSurcharge = volume > 1 ? Math.ceil(volume) * p.surcharge_per_m3 : 0;
  const est = Math.round(p["base_" + weightGroup] + distanceKm * p.per_km + sizeSurcharge);

  const id = makeId(readOrders(), new Date().getFullYear());
  const order = {
    id,
    name,
    phone,
    item,
    pickup,
    dropoff,
    distanceKm,
    weightGroup,
    length,
    width,
    height,
    estimatedCost: est,
    finalCost: null, // set after physical verification
    status: "pending_verification",
    paid: false,
    createdAt: new Date().toISOString(),
  };
  saveOrder(order);
  return NextResponse.json({ id, estimatedCost: est });
}
