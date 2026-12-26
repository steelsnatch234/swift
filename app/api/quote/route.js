import { NextResponse } from "next/server";
import { getPricing } from "../../../lib/pricing";
import { parseShipment } from "../../../lib/validate";
import { rateLimit } from "../../../lib/ratelimit";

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

  const p = getPricing();
  const volume = (length * width * height) / 1_000_000; // m3
  const sizeSurcharge = volume > 1 ? Math.ceil(volume) * p.surcharge_per_m3 : 0;
  const est = Math.round(p["base_" + weightGroup] + distanceKm * p.per_km + sizeSurcharge);
  return NextResponse.json({ estimate: est, volume, sizeSurcharge });
}
