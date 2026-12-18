// GET /api/visitors  – admin-only list + stats. Send header:  Authorization: Bearer <ADMIN_TOKEN>
// Optional query: ?limit=100&offset=0&format=csv
import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

export const config = { path: "/api/visitors" };

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

function authorised(req) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return null; // not configured
  const given = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "") || req.headers.get("x-admin-token") || "";
  const a = Buffer.from(given), b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export default async (req) => {
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const ok = authorised(req);
  if (ok === null) return json({ error: "ADMIN_TOKEN is not set in Netlify environment variables." }, 503);
  if (!ok) return json({ error: "Unauthorized" }, 401);

  const store = getStore({ name: "visitors", consistency: "strong" });
  const { blobs } = await store.list({ prefix: "v/" });

  const all = [];
  for (let i = 0; i < blobs.length; i += 25) {
    const batch = await Promise.all(blobs.slice(i, i + 25).map((b) => store.get(b.key, { type: "json" })));
    all.push(...batch.filter(Boolean));
  }
  all.sort((a, b) => (b.lastSeen || "").localeCompare(a.lastSeen || ""));

  const url = new URL(req.url);

  if (url.searchParams.get("format") === "csv") {
    const cols = ["id", "email", "firstSeen", "lastSeen", "visits", "pageViews", "country", "region", "city", "device", "browser", "os", "language", "timezone", "screen", "ipHash", "ip", "firstReferrer"];
    const csv = [cols.join(","), ...all.map((v) => cols.map((c) => csvCell(v[c])).join(","))].join("\n");
    return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="visitors.csv"', "Cache-Control": "no-store" } });
  }

  const dayAgo = Date.now() - 864e5;
  const tally = (fn) => Object.entries(all.reduce((m, v) => { const k = fn(v); if (k) m[k] = (m[k] || 0) + 1; return m; }, {}))
    .sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, count]) => ({ name, count }));
  const pageTotals = {};
  all.forEach((v) => Object.entries(v.pages || {}).forEach(([p, n]) => (pageTotals[p] = (pageTotals[p] || 0) + n)));

  const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit")) || 100, 1), 500);
  const offset = Math.max(parseInt(url.searchParams.get("offset")) || 0, 0);

  return json({
    stats: {
      totalVisitors: all.length,
      newLast24h: all.filter((v) => Date.parse(v.firstSeen) > dayAgo).length,
      activeLast24h: all.filter((v) => Date.parse(v.lastSeen) > dayAgo).length,
      withEmail: all.filter((v) => v.email).length,
      totalPageViews: all.reduce((s, v) => s + (v.pageViews || 0), 0),
      topPages: Object.entries(pageTotals).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, count]) => ({ name, count })),
      topCountries: tally((v) => v.country),
      devices: tally((v) => v.device),
    },
    total: all.length, limit, offset,
    visitors: all.slice(offset, offset + limit),
  });
};
