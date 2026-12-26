import { NextResponse } from "next/server";
import { createSession, deleteSession, SESSION_TTL_MS } from "../../../../lib/sessions";
import { getSessionToken, sessionInfo } from "../../../../lib/auth";
import { verifyStaff } from "../../../../lib/staff";
import { rateLimit } from "../../../../lib/ratelimit";

// Login: admin password OR staff name+password (staff limited to their perms).
export async function POST(req) {
  // brute-force guard: same per-IP window as the public order routes
  const limited = rateLimit(req);
  if (limited) return limited;
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const { password, name } = body || {};
  const expected = process.env.ADMIN_PASSWORD || "admin123";

  // full admin
  if (password === expected) {
    const token = createSession("admin", "admin", []);
    const res = NextResponse.json({ ok: true, role: "admin" });
    res.cookies.set("admin_session", token, { httpOnly: true, sameSite: "lax", maxAge: SESSION_TTL_MS / 1000, path: "/" });
    return res;
  }

  // staff login: name + their own password
  if (name && password) {
    const staff = verifyStaff(name, password);
    if (staff) {
      const token = createSession("staff", staff.name, staff.perms);
      const res = NextResponse.json({ ok: true, role: "staff", perms: staff.perms });
      res.cookies.set("admin_session", token, { httpOnly: true, sameSite: "lax", maxAge: SESSION_TTL_MS / 1000, path: "/" });
      return res;
    }
  }

  return NextResponse.json({ error: "wrong credentials" }, { status: 401 });
}

export async function DELETE(req) {
  deleteSession(getSessionToken(req));
  const res = NextResponse.json({ ok: true });
  res.cookies.set("admin_session", "", { maxAge: 0, path: "/" });
  return res;
}

// who am i + what can i see (used by the admin pages to show/hide sections)
export async function GET(req) {
  const info = sessionInfo(req);
  if (!info) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(info);
}
