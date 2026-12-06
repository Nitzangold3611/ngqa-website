// Central console: NGQA's client sites (restaurant-system template, e.g. Parco) and their feature flags.
// Each client site keeps its own flags; this admin only reads and changes them through the client's
// /api/owner/features, server-to-server, with that client's secret key (CONSOLE_TOKEN in the client's Netlify).
// The keys are stored here (Blobs, store "console") and never sent to the browser.
import crypto from "node:crypto";
import { store } from "./store.mjs";

const KEY = "clients";
const TIMEOUT = 12000;

const newToken = () => crypto.randomBytes(24).toString("hex");
const newId = () => crypto.randomBytes(6).toString("hex");

/** https://host only (no path, no credentials) – the client's live or test site. */
export function cleanUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  let u;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : "https://" + s); } catch { return null; }
  const local = /^(localhost|127\.0\.0\.1)$/.test(u.hostname);
  if (u.username || u.password || (u.protocol !== "https:" && !(local && u.protocol === "http:"))) return null;
  if (!local && !u.hostname.includes(".")) return null;
  return u.origin;
}

async function load() {
  const s = await store("console");
  return (await s.get(KEY, { type: "json" })) || [];
}
async function save(list) {
  const s = await store("console");
  await s.setJSON(KEY, list);
}

/** What the browser may see: no keys, only whether one exists (and its last 4 characters). */
const publicClient = (c) => ({ id: c.id, name: c.name, liveUrl: c.liveUrl, testUrl: c.testUrl, note: c.note || "", keyEnd: c.token ? c.token.slice(-4) : "", createdAt: c.createdAt });

export async function listClients() {
  return (await load()).map(publicClient);
}

function check(b, partial = false) {
  const out = {};
  if (!partial || "name" in b) {
    out.name = String(b.name || "").trim().slice(0, 80);
    if (!out.name) return { error: "חסר שם לקוח" };
  }
  for (const k of ["liveUrl", "testUrl"]) {
    if (partial && !(k in b)) continue;
    const u = cleanUrl(b[k]);
    if (u === null) return { error: `כתובת לא תקינה: ${b[k]} (צריך https://...)` };
    out[k] = u;
  }
  if (!partial && !out.liveUrl && !out.testUrl) return { error: "צריך לפחות כתובת אחת – האתר האמיתי או אתר הבדיקה" };
  if ("note" in b) out.note = String(b.note || "").slice(0, 300);
  return { data: out };
}

/** New client → its key is returned once, to copy into the client's Netlify (CONSOLE_TOKEN). */
export async function addClient(b) {
  const r = check(b);
  if (r.error) return r;
  const list = await load();
  const c = { id: newId(), ...r.data, token: newToken(), createdAt: new Date().toISOString() };
  list.push(c);
  await save(list);
  return { client: publicClient(c), token: c.token };
}

export async function updateClient(id, b) {
  const list = await load();
  const c = list.find((x) => x.id === id);
  if (!c) return { error: "לקוח לא נמצא", status: 404 };
  const r = check(b, true);
  if (r.error) return r;
  Object.assign(c, r.data);
  if (!c.liveUrl && !c.testUrl) return { error: "צריך לפחות כתובת אחת" };
  let token;
  if (b.newKey) token = c.token = newToken();
  await save(list);
  return { client: publicClient(c), ...(token ? { token } : {}) };
}

export async function deleteClient(id) {
  const list = await load();
  await save(list.filter((x) => x.id !== id));
  return { ok: true };
}

/** GET/PUT the client's flags on its live ("live") or test ("test") site. */
export async function clientFeatures(id, where, method = "GET", body = null, fetchImpl = fetch) {
  const c = (await load()).find((x) => x.id === id);
  if (!c) return { status: 404, data: { error: "לקוח לא נמצא" } };
  const base = where === "test" ? c.testUrl : c.liveUrl;
  if (!base) return { status: 400, data: { error: where === "test" ? "אין כתובת לאתר הבדיקה של הלקוח" : "אין כתובת לאתר האמיתי של הלקוח" } };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetchImpl(`${base}/api/owner/features`, {
      method,
      headers: { authorization: `Bearer ${c.token}`, "content-type": "application/json", accept: "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
      redirect: "error",
    });
    const data = await res.json().catch(() => null);
    if (!data) return { status: 502, data: { error: `האתר ${base} לא החזיר תשובה תקינה (${res.status}). אולי עוד אין בו את מערכת הפיצ׳רים (גרסה 0.22.0 ומעלה).` } };
    if (res.status === 401) return { status: 502, data: { error: `${data.error || "המפתח נדחה"} – העתיקו את המפתח של הלקוח למשתנה CONSOLE_TOKEN בנטליפיי של ${base} ופרסמו מחדש.` } };
    if (!res.ok) return { status: 502, data: { error: data.error || `שגיאה מהאתר (${res.status})` } };
    return { status: 200, data: { ...data, site: base, where } };
  } catch (e) {
    return { status: 502, data: { error: e.name === "AbortError" ? `האתר ${base} לא ענה בזמן` : `אין חיבור לאתר ${base}: ${e.message}` } };
  } finally {
    clearTimeout(timer);
  }
}
