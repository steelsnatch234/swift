import { NextResponse } from "next/server";
import { requirePerm } from "../../../../lib/auth";
import { listStaff, createStaff, updateStaff, ALL_PERMS } from "../../../../lib/staff";

export async function GET(req) {
  const denied = requirePerm(req, "staff");
  if (denied) return denied;
  return NextResponse.json({ staff: listStaff(), allPerms: ALL_PERMS });
}

export async function POST(req) {
  const denied = requirePerm(req, "staff");
  if (denied) return denied;
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const { name, password, perms } = body || {};
  if (!name || !password) return NextResponse.json({ error: "name and password required" }, { status: 400 });
  if (String(password).length < 6) return NextResponse.json({ error: "password must be at least 6 characters" }, { status: 400 });
  if (perms !== undefined && !Array.isArray(perms)) return NextResponse.json({ error: "perms must be a list" }, { status: 400 });
  return NextResponse.json(createStaff(String(name).trim().slice(0, 60), String(password), perms || []));
}

export async function PATCH(req) {
  const denied = requirePerm(req, "staff");
  if (denied) return denied;
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const { id, ...rest } = body || {};
  if (rest.password !== undefined && String(rest.password).length < 6) return NextResponse.json({ error: "password must be at least 6 characters" }, { status: 400 });
  const s = updateStaff(id, rest);
  if (!s) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(s);
}
