import crypto from "crypto";

// Server-side session store: token -> { expiry, role, name, perms }.
// role "admin" gets everything; role "staff" is limited to perms[]. 12h lifetime.
export const SESSION_TTL_MS = 60 * 60 * 12 * 1000;
const sessions = globalThis.__swifthaulSessions || (globalThis.__swifthaulSessions = new Map());

export function createSession(role = "admin", name = "admin", perms = []) {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { expiry: Date.now() + SESSION_TTL_MS, role, name, perms });
  return token;
}

export function getSession(token) {
  if (!token) return null;
  const s = sessions.get(token);
  if (!s) return null;
  if (Date.now() > s.expiry) {
    sessions.delete(token);
    return null;
  }
  return s;
}

export function isValidSession(token) {
  return !!getSession(token);
}

export function deleteSession(token) {
  if (token) sessions.delete(token);
}
