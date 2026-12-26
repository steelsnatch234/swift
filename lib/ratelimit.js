import { NextResponse } from "next/server";

// Tiny dependency-free in-memory per-IP rate limiter (fixed sliding window).
// State lives on globalThis so every route bundle shares the same counters.
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS = 20;

const store = globalThis.__swifthaulRateLimit || (globalThis.__swifthaulRateLimit = new Map());

export function clientIp(req) {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

// Returns null when allowed, or a 429 NextResponse when the IP is over the limit.
export function rateLimit(req) {
  const ip = clientIp(req);
  const now = Date.now();
  const hits = (store.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_REQUESTS) {
    store.set(ip, hits);
    const retryAfter = Math.ceil((WINDOW_MS - (now - hits[0])) / 1000);
    return NextResponse.json(
      { error: "Too many requests. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }
  hits.push(now);
  store.set(ip, hits);
  // occasional cleanup so the map does not grow forever
  if (store.size > 5000) {
    for (const [k, v] of store) {
      if (!v.some((t) => now - t < WINDOW_MS)) store.delete(k);
    }
  }
  return null;
}
