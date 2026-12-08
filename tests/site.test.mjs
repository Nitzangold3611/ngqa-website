// Smoke tests: every page renders, no "undefined"/"null" leaks, forms validate. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdtempSync } from "node:fs";

process.env.NGQA_LOCAL_STORE = mkdtempSync(path.join(os.tmpdir(), "ngqa-"));
process.env.ADMIN_PASSWORD = "secret-test";
const { renderPath } = await import("../netlify/functions/site.mjs");
const { handleLead, leadEmailText } = await import("../netlify/functions/lead.mjs");
const { handleAdmin } = await import("../netlify/functions/admin.mjs");
const { handleTestimonial } = await import("../netlify/functions/testimonial.mjs");
const seed = (await import("../lib/seed.mjs")).default;

const pages = ["/", "/about", "/courses", "/courses/schedule", "/services", "/web-development", "/blog", "/testimonials", "/recommend", "/contact", "/privacy", "/accessibility",
  ...seed.courses.map((c) => "/courses/" + c.slug), ...seed.posts.map((p) => "/blog/" + p.slug)];

const all = pages.flatMap((p) => [p, "/en" + (p === "/" ? "" : p), "/ru" + (p === "/" ? "" : p)]);
for (const p of all) {
  test(`page ${p} renders`, async () => {
    const res = await renderPath(p);
    assert.equal(res.status, 200);
    const html = await res.text();
    const lang = p.startsWith("/en") ? "en" : p.startsWith("/ru") ? "ru" : "he";
    assert.match(html, new RegExp(`<html lang="${lang}" dir="${lang === "he" ? "rtl" : "ltr"}">`));
    const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    assert.ok(!/\bundefined\b|\bnull\b|NaN|\[object/.test(text), "no undefined/null leaks in visible text");
    if (lang !== "he") {
      const body = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<head>[\s\S]*?<\/head>/, "").replace(/<[^>]+>/g, "\n");
      const heb = body.split("\n").map((x) => x.trim()).filter((x) => /[\u0590-\u05FF]/.test(x) && x !== "עב");
      assert.deepEqual(heb, [], "no Hebrew text on translated pages");
    }
  });
}
test("unknown page is 404", async () => assert.equal((await renderPath("/no-such-page")).status, 404));
test("old course slug redirects keep the language", async () => {
  const res = await renderPath("/en/courses/istqb-foundation");
  assert.equal(res.headers.get("location"), "/en/courses/ctfl");
});
test("dictionaries have the same keys in every language", async () => {
  const { STR } = await import("../lib/i18n.mjs");
  const keys = (o, pre = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" && !Array.isArray(v) ? keys(v, pre + k + ".") : [pre + k]));
  const he = keys(STR.he).sort();
  assert.deepEqual(keys(STR.en).sort(), he);
  assert.deepEqual(keys(STR.ru).sort(), he);
});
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

// ---------- testimonials ----------
const tmForm = (fields, file) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  if (file) fd.append("photo", file, "me.png");
  return new Request("http://x/api/testimonial", { method: "POST", body: fd });
};
async function adminCookie() {
  const r = await handleAdmin(new Request("http://x/api/admin/login", { method: "POST", body: JSON.stringify({ password: "secret-test" }) }));
  return r.headers.get("set-cookie").split(";")[0];
}
test("home shows 3 testimonials and a link to all of them", async () => {
  const html = await (await renderPath("/")).text();
  const home = html.slice(html.indexOf('class="quotes three"'));
  assert.equal((home.slice(0, home.indexOf("</section>")).match(/<figure class="quote/g) || []).length, 3);
  assert.match(html, /href="\/testimonials">לכל ההמלצות \(7\)/);
  const all = await (await renderPath("/testimonials")).text();
  assert.equal((all.match(/<figure class="quote/g) || []).length, 7);
});
test("recommend page is not indexed and not in the sitemap", async () => {
  assert.match(await (await renderPath("/recommend")).text(), /<meta name="robots" content="noindex">/);
  const sm = await (await renderPath("/sitemap.xml")).text();
  assert.ok(!sm.includes("/recommend") && sm.includes("/testimonials"));
});
test("testimonial form validates", async () => {
  assert.equal((await handleTestimonial(tmForm({ name: "דנה", text: "קצר", consent: "on" }), {})).status, 400);
  assert.equal((await handleTestimonial(tmForm({ name: "דנה", text: "קורס מצוין, ממליצה בחום" }), {})).status, 400);
  const bad = new File(["x"], "a.txt", { type: "text/plain" });
  assert.equal((await handleTestimonial(tmForm({ name: "דנה", text: "קורס מצוין, ממליצה בחום", consent: "on" }, bad), {})).status, 400);
});
test("submitted testimonial waits for approval, then appears in order", async () => {
  const png = new File([new Uint8Array([137, 80, 78, 71])], "me.png", { type: "image/png" });
  assert.equal((await handleTestimonial(tmForm({ name: "דנה כהן", role: "בודקת תוכנה", text: "קורס מצוין, ממליצה בחום", consent: "on", lang: "he" }, png), {})).status, 200);
  assert.ok(!(await (await renderPath("/testimonials")).text()).includes("דנה כהן"), "not shown before approval");
  const cookie = await adminCookie();
  const { submissions } = await (await handleAdmin(new Request("http://x/api/admin/submissions", { headers: { cookie } }))).json();
  assert.equal(submissions.length, 1);
  assert.match(submissions[0].photo_url, /^\/u\/tm-.+\.png$/);
  const ap = await handleAdmin(new Request(`http://x/api/admin/submissions/${submissions[0].id}/approve`, { method: "POST", headers: { cookie } }));
  assert.equal(ap.status, 200);
  const all = await (await renderPath("/testimonials")).text();
  const names = [...all.matchAll(/<figcaption>[\s\S]*?<strong>([^<]+)<\/strong>/g)].map((m) => m[1]);
  assert.equal(names.length, 8);
  assert.equal(names.at(-1), "דנה כהן", "added at the end");
  assert.match(all, /class="av" src="\/u\/tm-/);
  const left = await (await handleAdmin(new Request("http://x/api/admin/submissions", { headers: { cookie } }))).json();
  assert.equal(left.submissions.length, 0);
  // move it to the top: it becomes the first testimonial on the home page
  const { testimonials } = await (await handleAdmin(new Request("http://x/api/admin/data", { headers: { cookie } }))).json();
  const items = testimonials.map((t) => ({ ...t, order: t.author_name === "דנה כהן" ? 0 : (t.order ?? 5) }));
  assert.equal((await handleAdmin(new Request("http://x/api/admin/collection/testimonials", { method: "PUT", headers: { cookie }, body: JSON.stringify({ items }) }))).status, 200);
  const home = await (await renderPath("/")).text();
  const first = home.slice(home.indexOf('class="quotes three"')).match(/<strong>([^<]+)<\/strong>/)[1];
  assert.equal(first, "דנה כהן");
  // untranslated testimonial stays off the English site
  assert.ok(!(await (await renderPath("/en/testimonials")).text()).includes("דנה כהן"));
});

test("lead alert email says it came from the NGQA site", () => {
  const m = leadEmailText({ type_label: "פנייה", lang: "he", page: "/contact", fields: { name: "דנה" } });
  assert.match(m.subject, /^\[אתר NGQA\] פנייה חדשה: דנה$/);
  assert.ok(m.html.includes("מקור הפנייה: אתר NGQA") && m.html.includes("/contact"));
  const en = leadEmailText({ type_label: "הרשמה לקורס", lang: "en", page: "<x>", fields: { email: "a@b.co" } });
  assert.match(en.subject, /^\[אתר NGQA\] הרשמה לקורס חדשה \(EN\): a@b\.co$/);
  assert.ok(!en.html.includes("<x>"));
});
