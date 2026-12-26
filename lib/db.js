import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dbPath = process.env.DB_PATH || path.join(process.cwd(), "data", "swifthaul.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("busy_timeout = 5000");

db.exec(`
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  createdAt TEXT NOT NULL
);
`);

export function readOrders() {
  return db.prepare("SELECT data FROM orders ORDER BY rowid").all().map((r) => JSON.parse(r.data));
}

export function getOrder(id) {
  const row = db.prepare("SELECT data FROM orders WHERE id = ?").get(String(id));
  return row ? JSON.parse(row.data) : null;
}

// Targeted single-row upsert. Replaces the old delete-all + reinsert, so a write
// only touches its own order and can't wipe rows another request just added.
// ON CONFLICT DO UPDATE keeps the rowid, so list order stays stable.
export function saveOrder(order) {
  db.prepare(
    "INSERT INTO orders (id, data, createdAt) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data"
  ).run(order.id, JSON.stringify(order), order.createdAt);
  return order;
}

// Kept for compatibility; routes now use saveOrder. Not used for bulk rewrites anymore.
export function writeOrders(orders) {
  const tx = db.transaction((rows) => {
    for (const o of rows) saveOrder(o);
  });
  tx(orders);
}

// Pricing: base by weight group + rate per km + size surcharge
export const WEIGHT_GROUPS = {
  small: { label: "Small (0-10 kg)", base: 3000 },
  medium: { label: "Medium (11-50 kg)", base: 8000 },
  large: { label: "Large (51-200 kg)", base: 20000 },
  bulk: { label: "Bulk (200+ kg)", base: 50000 },
};

export function estimate({ weightGroup, distanceKm, length, width, height }) {
  const group = WEIGHT_GROUPS[weightGroup];
  const volume = (length * width * height) / 1_000_000; // m3
  const sizeSurcharge = volume > 1 ? Math.ceil(volume) * 5000 : 0;
  const total = group.base + distanceKm * 120 + sizeSurcharge;
  return { estimate: total, volume, sizeSurcharge };
}
