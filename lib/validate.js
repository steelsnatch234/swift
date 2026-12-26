// Shared input validation for quote + order creation.
// Rejects zero/negative/absurd numbers and unknown weight groups before any pricing math runs.
export const WEIGHT_GROUP_KEYS = ["small", "medium", "large", "bulk"];

export const LIMITS = {
  distanceKm: { min: 0.1, max: 20000 }, // km
  dimension: { min: 1, max: 2000 },     // cm per side
};

function num(v) {
  if (typeof v === "string" && v.trim() === "") return NaN;
  return typeof v === "number" ? v : Number(v);
}

function inRange(v, { min, max }) {
  return Number.isFinite(v) && v >= min && v <= max;
}

// Returns { ok: true, data } with numeric, validated fields, or { ok: false, error }.
export function parseShipment(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "invalid request body" };
  }
  if (!WEIGHT_GROUP_KEYS.includes(body.weightGroup)) {
    return { ok: false, error: "unknown weight group" };
  }
  const distanceKm = num(body.distanceKm);
  if (!inRange(distanceKm, LIMITS.distanceKm)) {
    return { ok: false, error: `distance must be between ${LIMITS.distanceKm.min} and ${LIMITS.distanceKm.max} km` };
  }
  const dims = {};
  for (const k of ["length", "width", "height"]) {
    const v = num(body[k]);
    if (!inRange(v, LIMITS.dimension)) {
      return { ok: false, error: `${k} must be between ${LIMITS.dimension.min} and ${LIMITS.dimension.max} cm` };
    }
    dims[k] = v;
  }
  return { ok: true, data: { weightGroup: body.weightGroup, distanceKm, ...dims } };
}
