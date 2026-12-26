import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const dbPath = process.env.DB_PATH || path.join(process.cwd(), "data", "swifthaul.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  passwordHash TEXT NOT NULL,
  perms TEXT NOT NULL,          -- JSON array e.g. ["live"] or ["pricing"]
  active INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL
);
`);

export const ALL_PERMS = ["orders", "live", "riders", "pricing"];

export function hashPassword(pw) {
  return crypto.createHash("sha256").update(pw + "swifthaul-staff-salt").digest("hex");
}

export function listStaff() {
  return db.prepare("SELECT id, name, perms, active, createdAt FROM staff").all()
    .map((s) => ({ ...s, perms: JSON.parse(s.perms), active: !!s.active }));
}

export function createStaff(name, password, perms) {
  const clean = perms.filter((p) => ALL_PERMS.includes(p));
  const staff = {
    id: "s_" + crypto.randomBytes(4).toString("hex"),
    name,
    perms: clean.length ? clean : ["live"],
    createdAt: new Date().toISOString(),
  };
  db.prepare("INSERT INTO staff (id, name, passwordHash, perms, active, createdAt) VALUES (?, ?, ?, ?, 1, ?)")
    .run(staff.id, staff.name, hashPassword(password), JSON.stringify(staff.perms), staff.createdAt);
  return { id: staff.id, name: staff.name, perms: staff.perms, active: true };
}

export function updateStaff(id, { action, password, perms }) {
  if (action === "deactivate") db.prepare("UPDATE staff SET active = 0 WHERE id = ?").run(id);
  if (action === "reactivate") db.prepare("UPDATE staff SET active = 1 WHERE id = ?").run(id);
  if (password) db.prepare("UPDATE staff SET passwordHash = ? WHERE id = ?").run(hashPassword(password), id);
  if (perms) {
    const clean = perms.filter((p) => ALL_PERMS.includes(p));
    db.prepare("UPDATE staff SET perms = ? WHERE id = ?").run(JSON.stringify(clean), id);
  }
  const s = db.prepare("SELECT id, name, perms, active FROM staff WHERE id = ?").get(id);
  return s ? { ...s, perms: JSON.parse(s.perms), active: !!s.active } : null;
}

// login check: staff first, then falls back to admin password handled elsewhere
export function verifyStaff(name, password) {
  const s = db.prepare("SELECT * FROM staff WHERE name = ? AND active = 1").get(name);
  if (!s || s.passwordHash !== hashPassword(password)) return null;
  return { id: s.id, name: s.name, perms: JSON.parse(s.perms), role: "staff" };
}

export function staffCan(session, perm) {
  return session && session.role === "staff" && session.perms.includes(perm);
}
