import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dbPath = process.env.DB_PATH || path.join(process.cwd(), "data", "swifthaul.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS pricing (
  key TEXT PRIMARY KEY,
  value REAL NOT NULL
);
`);

// defaults, editable by admin; seeded on first read
const DEFAULTS = {
  base_small: 3000,
  base_medium: 8000,
  base_large: 20000,
  base_bulk: 50000,
  per_km: 120,
  surcharge_per_m3: 5000,
};

export function getPricing() {
  const rows = db.prepare("SELECT key, value FROM pricing").all();
  const map = { ...DEFAULTS };
  for (const r of rows) map[r.key] = r.value;
  return map;
}

export function setPricing(values) {
  const up = db.prepare("INSERT INTO pricing (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  const tx = db.transaction((vals) => {
    for (const [k, v] of Object.entries(vals)) {
      if (k in DEFAULTS && Number.isFinite(Number(v)) && Number(v) >= 0) up.run(k, Number(v));
    }
  });
  tx(values);
  return getPricing();
}

export const WEIGHT_GROUP_KEYS = ["small", "medium", "large", "bulk"];
