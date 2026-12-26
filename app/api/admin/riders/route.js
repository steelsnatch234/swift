import crypto from "crypto";
import { NextResponse } from "next/server";
import { requirePerm } from "../../../../lib/auth";
import { readRiders, createRider, updateRider } from "../../../../lib/riders";

export async function GET(req) {
  const denied = requirePerm(req, "riders");
  if (denied) return denied;
  return NextResponse.json(readRiders());
}

export async function POST(req) {
  const denied = requirePerm(req, "riders");
  if (denied) return denied;
  const { name } = await req.json();
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  return NextResponse.json(createRider(name));
}

// actions: deactivate (kill token), reactivate, regenerate (new token, old dies)
export async function PATCH(req) {
  const denied = requirePerm(req, "riders");
  if (denied) return denied;
  const { id, action } = await req.json();
  const rider = updateRider(id, action);
  if (!rider) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(rider);
}
