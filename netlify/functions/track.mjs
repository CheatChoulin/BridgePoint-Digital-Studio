// POST /api/track  – records a page view and creates/updates the visitor's record.
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";

export const config = { path: "/api/track" };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python-requests/i;

const clip = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

function parseUA(ua = "") {
  const browser =
    /edg\//i.test(ua) ? "Edge" : /opr\/|opera/i.test(ua) ? "Opera" : /samsungbrowser/i.test(ua) ? "Samsung Internet" :
    /chrome|crios/i.test(ua) ? "Chrome" : /firefox|fxios/i.test(ua) ? "Firefox" :
    /safari/i.test(ua) ? "Safari" : "Other";
  const os =
    /windows/i.test(ua) ? "Windows" : /android/i.test(ua) ? "Android" : /iphone|ipad|ipod/i.test(ua) ? "iOS" :
    /mac os x|macintosh/i.test(ua) ? "macOS" : /cros/i.test(ua) ? "ChromeOS" : /linux/i.test(ua) ? "Linux" : "Other";
  const device = /ipad|tablet/i.test(ua) ? "Tablet" : /mobi|iphone|android/i.test(ua) ? "Mobile" : "Desktop";
  return { browser, os, device };
}

export default async (req, context) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body;
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }

  const visitorId = clip(body.visitorId, 36);
  if (!UUID_RE.test(visitorId)) return json({ error: "Invalid visitorId" }, 400);

  const ua = req.headers.get("user-agent") || "";
  if (BOT_RE.test(ua)) return json({ ok: true, skipped: "bot" });

  const now = new Date().toISOString();
  const store = getStore({ name: "visitors", consistency: "strong" });
  const key = `v/${visitorId}`;

  const rec = (await store.get(key, { type: "json" })) || {
    id: visitorId, firstSeen: now, visits: 0, pageViews: 0, pages: {}, recent: [],
    firstReferrer: clip(body.referrer, 300),
  };

  // Network info (from Netlify's edge). IPs are hashed unless STORE_RAW_IP=true.
  const ip = context.ip || req.headers.get("x-nf-client-connection-ip") || "";
  const salt = process.env.IP_SALT || "little-tales";
  const ipHash = ip ? createHash("sha256").update(salt + ip).digest("hex").slice(0, 24) : "";
  const geo = context.geo || {};

  const path = clip(body.path, 200) || "/";
  const email = clip(body.email, 120).toLowerCase();

  rec.lastSeen = now;
  rec.pageViews += 1;
  if (body.newSession || rec.visits === 0) rec.visits += 1;
  if (rec.pages[path] || Object.keys(rec.pages).length < 100) rec.pages[path] = (rec.pages[path] || 0) + 1;
  rec.recent.unshift({ t: now, path, title: clip(body.title, 120), referrer: clip(body.referrer, 300) });
  rec.recent.length = Math.min(rec.recent.length, 30);

  if (EMAIL_RE.test(email)) rec.email = email;
  Object.assign(rec, parseUA(ua), {
    ipHash,
    country: geo.country?.name || geo.country?.code || rec.country || "",
    countryCode: geo.country?.code || rec.countryCode || "",
    city: geo.city || rec.city || "",
    region: geo.subdivision?.name || geo.subdivision?.code || rec.region || "",
    language: clip(body.language, 20),
    timezone: clip(body.timezone, 60),
    screen: clip(body.screen, 20),
    userAgent: clip(ua, 300),
  });
  if (process.env.STORE_RAW_IP === "true") rec.ip = ip;

  await store.setJSON(key, rec);
  return json({ ok: true, visits: rec.visits, pageViews: rec.pageViews });
};
