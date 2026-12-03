// Admin auth: one password (env ADMIN_PASSWORD), session = HMAC-signed cookie.
import crypto from "node:crypto";
import { env } from "./store.mjs";

const COOKIE = "ngqa_admin";
const TTL = 7 * 24 * 3600 * 1000;

function secret() {
  const s = env("ADMIN_SECRET") || env("ADMIN_PASSWORD");
  if (!s) throw new Error("ADMIN_PASSWORD is not configured");
  return s;
}
function sign(payload) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}
export function checkPassword(pw) {
  const real = env("ADMIN_PASSWORD");
  if (!real || typeof pw !== "string") return false;
  const a = crypto.createHash("sha256").update(pw).digest();
  const b = crypto.createHash("sha256").update(real).digest();
  return crypto.timingSafeEqual(a, b);
}
export function sessionCookie(req) {
  const exp = Date.now() + TTL;
  const payload = String(exp);
  const token = payload + "." + sign(payload);
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${TTL / 1000}${secure}`;
}
export function clearCookie() {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
}
export function isAdmin(req) {
  const raw = req.headers.get("cookie") || "";
  const m = raw.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [payload, sig] = m[1].split(".");
  if (!payload || !sig) return false;
  let expected;
  try { expected = sign(payload); } catch { return false; }
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return false;
  return Number(payload) > Date.now();
}
