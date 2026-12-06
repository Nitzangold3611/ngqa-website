// Central console (clients & feature flags): admin-only, keys never leave the server, the client site is called
// with that client's key, errors explained. The client site is faked (fetch). Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdtempSync } from "node:fs";

process.env.NGQA_LOCAL_STORE = mkdtempSync(path.join(os.tmpdir(), "ngqa-console-"));
process.env.ADMIN_PASSWORD = "secret-test";
const { handleAdmin } = await import("../netlify/functions/admin.mjs");
const { clientFeatures, cleanUrl } = await import("../lib/console.mjs");

const BASE = "https://ngqa.example";
let cookie = "";
async function call(p, opts = {}) {
  const res = await handleAdmin(new Request(BASE + "/api/admin/" + p, { ...opts, headers: { "content-type": "application/json", cookie, ...(opts.headers || {}) } }));
  const sc = res.headers.get("set-cookie");
  if (sc) cookie = sc.split(";")[0];
  return { status: res.status, data: await res.json() };
}

test("בלי כניסה – אין גישה לקונסולה", async () => {
  cookie = "";
  assert.equal((await call("console/clients")).status, 401);
});

test("כתובות: רק https (או localhost), בלי נתיב ובלי פרטי כניסה", () => {
  assert.equal(cleanUrl("www.parco.co.il/menu"), "https://www.parco.co.il");
  assert.equal(cleanUrl("https://dev--parcoitaly.netlify.app/"), "https://dev--parcoitaly.netlify.app");
  assert.equal(cleanUrl("http://parco.co.il"), null);
  assert.equal(cleanUrl("https://user:pw@parco.co.il"), null);
  assert.equal(cleanUrl("http://localhost:8888"), "http://localhost:8888");
  assert.equal(cleanUrl(""), "");
});

let id, token;
test("הוספת לקוח: המפתח מוחזר פעם אחת ולא מופיע ברשימה", async () => {
  assert.equal((await call("login", { method: "POST", body: JSON.stringify({ password: "secret-test" }) })).status, 200);
  const r = await call("console/clients", { method: "POST", body: JSON.stringify({ name: "Parco", liveUrl: "www.parco.co.il", testUrl: "dev--parcoitaly.netlify.app" }) });
  assert.equal(r.status, 200);
  ({ id } = r.data.client);
  token = r.data.token;
  assert.match(token, /^[a-f0-9]{48}$/);
  const list = await call("console/clients");
  assert.equal(list.data.clients.length, 1);
  assert.ok(!JSON.stringify(list.data).includes(token), "the key is not in the list");
  assert.equal(list.data.clients[0].keyEnd, token.slice(-4));
});

test("הוספה בלי שם או עם כתובת לא תקינה – נדחית", async () => {
  assert.equal((await call("console/clients", { method: "POST", body: JSON.stringify({ name: "", liveUrl: "https://a.co.il" }) })).status, 400);
  assert.equal((await call("console/clients", { method: "POST", body: JSON.stringify({ name: "x", liveUrl: "ftp://a" }) })).status, 400);
});

test("בקשה מאתר אחר (origin זר) נחסמת", async () => {
  const r = await call("console/clients", { method: "POST", headers: { origin: "https://evil.example" }, body: JSON.stringify({ name: "x", liveUrl: "https://a.co.il" }) });
  assert.equal(r.status, 403);
});

test("קריאה לאתר הלקוח: הכתובת הנכונה, המפתח בכותרת, אתר אמיתי מול אתר בדיקה", async () => {
  const calls = [];
  const fake = async (url, opts) => {
    calls.push({ url, auth: opts.headers.authorization, method: opts.method, body: opts.body });
    return new Response(JSON.stringify({ catalog: { club: { label: "מועדון" } }, code: {}, screen: {}, env: {}, resolved: { club: true } }), { status: 200 });
  };
  let r = await clientFeatures(id, "live", "GET", null, fake);
  assert.equal(r.status, 200);
  assert.equal(calls[0].url, "https://www.parco.co.il/api/owner/features");
  assert.equal(calls[0].auth, `Bearer ${token}`);
  r = await clientFeatures(id, "test", "PUT", { features: { club: false } }, fake);
  assert.equal(calls[1].url, "https://dev--parcoitaly.netlify.app/api/owner/features");
  assert.equal(calls[1].method, "PUT");
  assert.deepEqual(JSON.parse(calls[1].body), { features: { club: false } });
});

test("שגיאות מהאתר מוסברות: מפתח שגוי, אתר בלי המערכת, אין חיבור", async () => {
  let r = await clientFeatures(id, "live", "GET", null, async () => new Response(JSON.stringify({ error: "מפתח הקונסולה לא תואם" }), { status: 401 }));
  assert.equal(r.status, 502);
  assert.match(r.data.error, /CONSOLE_TOKEN/);
  r = await clientFeatures(id, "live", "GET", null, async () => new Response("<html>not found</html>", { status: 404 }));
  assert.match(r.data.error, /0\.22\.0/);
  r = await clientFeatures(id, "live", "GET", null, async () => { throw new Error("ECONNREFUSED"); });
  assert.match(r.data.error, /אין חיבור/);
});

test("מפתח חדש מחליף את הישן; הסרה מוחקת", async () => {
  const r = await call(`console/clients/${id}`, { method: "PATCH", body: JSON.stringify({ newKey: true }) });
  assert.equal(r.status, 200);
  assert.notEqual(r.data.token, token);
  assert.equal((await call(`console/clients/${id}`, { method: "DELETE" })).status, 200);
  assert.equal((await call("console/clients")).data.clients.length, 0);
});
