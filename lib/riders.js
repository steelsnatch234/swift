import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const dbPath = process.env.DB_PATH || path.join(process.cwd(), "data", "swifthaul.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS riders (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  active INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL
);
`);

export function readRiders() {
  return db.prepare("SELECT * FROM riders").all().map((r) => ({ ...r, active: !!r.active }));
}

export function createRider(name) {
  const rider = {
    id: "r_" + crypto.randomBytes(4).toString("hex"),
    name,
    token: "RDR-" + crypto.randomBytes(16).toString("hex"),
    active: true,
    createdAt: new Date().toISOString(),
  };
  db.prepare("INSERT INTO riders (id, name, token, active, createdAt) VALUES (?, ?, ?, ?, ?)")
    .run(rider.id, rider.name, rider.token, 1, rider.createdAt);
  return rider;
}

export function updateRider(id, action) {
  if (action === "deactivate") db.prepare("UPDATE riders SET active = 0 WHERE id = ?").run(id);
  if (action === "reactivate") db.prepare("UPDATE riders SET active = 1 WHERE id = ?").run(id);
  if (action === "regenerate") db.prepare("UPDATE riders SET token = ? WHERE id = ?").run("RDR-" + crypto.randomBytes(16).toString("hex"), id);
  return db.prepare("SELECT * FROM riders WHERE id = ?").get(id);
}

export function findRiderByToken(token) {
  if (!token) return null;
  return db.prepare("SELECT * FROM riders WHERE token = ? AND active = 1").get(token) || null;
}
