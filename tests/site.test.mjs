// Smoke tests: every page renders, no "undefined"/"null" leaks, forms validate. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdtempSync } from "node:fs";

process.env.NGQA_LOCAL_STORE = mkdtempSync(path.join(os.tmpdir(), "ngqa-"));
process.env.ADMIN_PASSWORD = "secret-test";
const { renderPath } = await import("../netlify/functions/site.mjs");
const { handleLead } = await import("../netlify/functions/lead.mjs");
const { handleAdmin } = await import("../netlify/functions/admin.mjs");
const seed = (await import("../lib/seed.mjs")).default;

const pages = ["/", "/about", "/courses", "/courses/schedule", "/services", "/web-development", "/blog", "/contact", "/privacy", "/accessibility",
  ...seed.courses.map((c) => "/courses/" + c.slug), ...seed.posts.map((p) => "/blog/" + p.slug)];

for (const p of pages) {
  test(`page ${p} renders`, async () => {
    const res = await renderPath(p);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /<html lang="he" dir="rtl">/);
    const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    assert.ok(!/\bundefined\b|\bnull\b|NaN/.test(text), "no undefined/null leaks in visible text");
  });
}
test("unknown page is 404", async () => assert.equal((await renderPath("/no-such-page")).status, 404));
test("old course slug redirects", async () => {
  const res = await renderPath("/courses/istqb-foundation");
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "/courses/ctfl");
});
const post = (body) => new Request("http://x/api/lead", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } });
test("lead without consent is rejected", async () => {
  assert.equal((await handleLead(post({ type: "contact", fields: { name: "a", phone: "050" } }), {})).status, 400);
});
test("valid lead is stored", async () => {
  assert.equal((await handleLead(post({ type: "contact", fields: { name: "a", phone: "050", consent: "on" } }), {})).status, 200);
});
test("admin API requires login", async () => {
  assert.equal((await handleAdmin(new Request("http://x/api/admin/data"))).status, 401);
});
test("admin login rejects wrong password", async () => {
  const r = await handleAdmin(new Request("http://x/api/admin/login", { method: "POST", body: JSON.stringify({ password: "nope" }) }));
  assert.equal(r.status, 401);
});
test("admin login sets a working session", async () => {
  const r = await handleAdmin(new Request("http://x/api/admin/login", { method: "POST", body: JSON.stringify({ password: "secret-test" }) }));
  const cookie = r.headers.get("set-cookie").split(";")[0];
  const d = await handleAdmin(new Request("http://x/api/admin/data", { headers: { cookie } }));
  assert.equal(d.status, 200);
  const bad = await handleAdmin(new Request("http://x/api/admin/collection/courses", { method: "PUT", headers: { cookie }, body: JSON.stringify({ items: [{ id: "1", title: "x", slug: "Bad Slug" }] }) }));
  assert.equal(bad.status, 400);
});
test("price formatting", async () => {
  const { fmtPrice } = await import("../lib/render.mjs");
  assert.equal(fmtPrice("4000"), "₪4,000");
  assert.equal(fmtPrice("₪4,000"), "₪4,000");
  assert.equal(fmtPrice("5,499"), "₪5,499");
  assert.equal(fmtPrice(""), "");
  assert.equal(fmtPrice("לפי הצעת מחיר"), "לפי הצעת מחיר");
});
