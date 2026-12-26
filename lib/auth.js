import { NextResponse } from "next/server";
import { getSession } from "./sessions";

// Shared check: verifies the admin_session cookie against the server-side session store.
export function getSessionToken(req) {
  const cookie = req.headers.get("cookie") || "";
  const session = cookie.split(";").map((c) => c.trim()).find((c) => c.startsWith("admin_session="));
  return session ? decodeURIComponent(session.slice("admin_session=".length)) : null;
}

export function requireAdmin(req) {
  const s = getSession(getSessionToken(req));
  if (!s) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return null; // null = authorized (admin or staff with any permission)
}

// For routes tied to ONE capability: checks the session's perms (admin passes everything).
export function requirePerm(req, perm) {
  const s = getSession(getSessionToken(req));
  if (!s) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (s.role !== "admin" && !(s.perms || []).includes(perm)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  return null;
}

// Client pages need to know what the signed-in person may see.
export function sessionInfo(req) {
  const s = getSession(getSessionToken(req));
  if (!s) return null;
  return { role: s.role, name: s.name, perms: s.perms };
}
