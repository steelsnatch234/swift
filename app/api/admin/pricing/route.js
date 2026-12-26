import { NextResponse } from "next/server";
import { requirePerm } from "../../../../lib/auth";
import { getPricing, setPricing } from "../../../../lib/pricing";

export async function GET(req) {
  const denied = requirePerm(req, "pricing");
  if (denied) return denied;
  return NextResponse.json(getPricing());
}

export async function PATCH(req) {
  const denied = requirePerm(req, "pricing");
  if (denied) return denied;
  const values = await req.json();
  return NextResponse.json(setPricing(values));
}
