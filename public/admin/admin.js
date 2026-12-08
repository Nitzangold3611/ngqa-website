// NGQA admin panel – single page app. Routes: #dashboard, #leads, #c/<collection>, #c/<collection>/<id>, #settings
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
import { renderClients, renderClientFeatures } from "./console.js?v=1.3.0";
const view = $("#view");
let SCHEMA, DATA, LEADS = [], SUBS = [];
let dirty = false;

function toast(msg, bad = false) {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "toast show" + (bad ? " bad" : "");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (t.className = "toast"), 2600);
}

async function api(path, opts = {}) {
  const res = await fetch("/api/admin/" + path, { credentials: "same-origin", ...opts, headers: opts.body instanceof FormData ? {} : { "content-type": "application/json", ...(opts.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "login") { showLogin(); throw new Error(data.error || "צריך להתחבר"); }
  if (!res.ok) throw new Error(data.error || "הפעולה נכשלה");
  return data;
}

// ---------- auth ----------
function showLogin() { $("#app").hidden = true; $("#login").hidden = false; }
$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("#login-form .err");
  err.textContent = "";
  try {
    await api("login", { method: "POST", body: JSON.stringify({ password: e.target.password.value }) });
    e.target.reset();
    await boot();
  } catch (x) { err.textContent = x.message; }
});
$("#logout").addEventListener("click", async () => { await api("logout", { method: "POST" }).catch(() => {}); showLogin(); });

async function boot() {
  try { await api("me"); } catch { return showLogin(); }
  [SCHEMA, DATA, { leads: LEADS }, { submissions: SUBS }] = await Promise.all([api("schema"), api("data"), api("leads"), api("submissions").catch(() => ({ submissions: [] }))]);
  $("#login").hidden = true;
  $("#app").hidden = false;
  renderNav();
  route();
}

function renderNav() {
  const newCount = LEADS.filter((l) => l.status === "new").length;
  const links = [["#dashboard", "ראשי"], ["#leads", "פניות והרשמות", newCount], "sep"];
  for (const [k, v] of Object.entries(SCHEMA.collections)) links.push(["#c/" + k, v.label, k === "testimonials" ? SUBS.length : 0]);
  links.push("sep", ["#settings", "הגדרות ותוכן עמודים"], "sep", ["#clients", "לקוחות ופיצ׳רים"]);
  $("#side-nav").innerHTML = links.map((l) => (l === "sep" ? '<div class="sep"></div>' : `<a href="${l[0]}">${l[1]}${l[2] ? `<span class="badge">${l[2]}</span>` : ""}</a>`)).join("");
  markNav();
}
function markNav() {
  const h = location.hash || "#dashboard";
  document.querySelectorAll("#side-nav a").forEach((a) => a.classList.toggle("on", h === a.getAttribute("href") || h.startsWith(a.getAttribute("href") + "/")));
}

window.addEventListener("hashchange", () => {
  if (dirty && !confirm("יש שינויים שלא נשמרו. לצאת בלי לשמור?")) { history.back(); return; }
  dirty = false;
  route();
});
window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

function route() {
  markNav();
  const h = (location.hash || "#dashboard").slice(1).split("/");
  window.scrollTo(0, 0);
  if (h[0] === "leads") return renderLeads();
  if (h[0] === "settings") return renderSettings();
  if (h[0] === "clients") return h[1] ? renderClientFeatures(view, h[1], { api, toast }, (d) => (dirty = d)) : renderClients(view, { api, toast });
  if (h[0] === "c" && SCHEMA.collections[h[1]]) return h[2] ? renderEdit(h[1], h[2]) : renderList(h[1]);
  renderDashboard();
}

// ---------- dashboard ----------
function belowMin() {
  const now = new Date(), soon = new Date(Date.now() + 14 * 864e5);
  const iso = (d) => d.toISOString().slice(0, 10);
  return DATA.batches.filter((b) => b.min_participants && b.status !== "closed" && b.start_date >= iso(now) && b.start_date <= iso(soon) && Number(b.registered_count || 0) < Number(b.min_participants));
}
function renderDashboard() {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = DATA.batches.filter((b) => b.start_date >= today && b.status !== "closed").length;
  const newLeads = LEADS.filter((l) => l.status === "new").length;
  view.innerHTML = `<div class="bar"><h1>שלום ניצן</h1><div class="actions"><a class="btn ghost" href="/" target="_blank">צפייה באתר</a></div></div>
  <div class="cards">
    <a href="#leads"><strong>${newLeads}</strong>פניות חדשות</a>
    <a href="#c/batches"><strong>${upcoming}</strong>מחזורים קרובים</a>
    <a href="#c/courses"><strong>${DATA.courses.length}</strong>קורסים</a>
    <a href="#c/posts"><strong>${DATA.posts.length}</strong>מאמרים</a>
    <a href="#c/projects"><strong>${DATA.projects.length}</strong>פרויקטים בתיק העבודות</a>
  </div>
  <h2 style="margin-top:28px">פעולות מהירות</h2>
  <div class="actions" style="display:flex;gap:8px;flex-wrap:wrap">
    <a class="btn" href="#c/batches/new">מחזור חדש</a><a class="btn" href="#c/posts/new">מאמר חדש</a><a class="btn" href="#c/courses/new">קורס חדש</a><a class="btn" href="#c/projects/new">פרויקט חדש</a>
  </div>
  ${SUBS.length ? `<div class="warn"><strong>${SUBS.length === 1 ? "המלצה חדשה ממתינה" : `${SUBS.length} המלצות חדשות ממתינות`} לאישור.</strong> <a href="#c/testimonials">לאישור ולקביעת הסדר</a></div>` : ""}
  ${belowMin().length ? `<div class="warn"><strong>מחזורים שמתחילים בשבועיים הקרובים ועדיין לא הגיעו למינימום:</strong><ul>${belowMin().map((b) => `<li><a href="#c/batches/${b.id}">${esc(itemTitle("batches", b))}</a>: נרשמו ${b.registered_count || 0} מתוך מינימום ${b.min_participants}</li>`).join("")}</ul></div>` : ""}
  ${upcoming === 0 ? `<p class="empty" style="margin-top:24px">אין מחזורים עתידיים פתוחים, ולכן לוח המחזורים באתר מציג הודעה שאין מחזורים. <a href="#c/batches/new">להוספת מחזור</a></p>` : ""}`;
}

// ---------- batch sharing ----------
function batchSlug(b) {
  const dup = DATA.batches.some((x) => x.id !== b.id && x.course_id === b.course_id && x.start_date === b.start_date);
  return dup ? `${b.start_date}-${String(b.id).slice(0, 4)}` : b.start_date;
}
function batchUrl(b) {
  const c = DATA.courses.find((x) => x.id === b.course_id);
  return c && b.start_date ? `${location.origin}/courses/${c.slug}/${batchSlug(b)}` : "";
}
function batchShareHTML(b) {
  const url = batchUrl(b);
  if (!url) return "";
  const c = DATA.courses.find((x) => x.id === b.course_id);
  const [y, m, d] = b.start_date.split("-");
  const text = `${c.title}: מחזור חדש נפתח ב-${Number(d)}.${Number(m)}.${y.slice(2)}${b.days ? ", " + b.days : ""}${b.time ? " " + b.time : ""}`;
  const u = encodeURIComponent(url), t = encodeURIComponent(text);
  return `<div class="share-box"><div><strong>קישור לשיתוף המחזור</strong><small>הכותרת, התיאור והתמונה בשיתוף נלקחים מהגדרות ה-SEO של הקורס</small></div>
    <div class="share-row"><input type="text" readonly value="${esc(url)}" dir="ltr" onclick="this.select()"><button type="button" class="btn sm" data-copy="${esc(url)}">העתקה</button></div>
    <div class="share-row">
      <a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${t}%20${u}">וואטסאפ</a>
      <a class="btn sm ghost" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${u}">פייסבוק</a>
      <a class="btn sm ghost" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${u}">לינקדאין</a>
      <a class="btn sm ghost" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${t}&url=${u}">X</a>
      <a class="btn sm ghost" target="_blank" rel="noopener" href="https://t.me/share/url?url=${u}&text=${t}">טלגרם</a>
      <a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(url)}">פתיחת העמוד</a>
    </div></div>`;
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copy); toast("הקישור הועתק ✓"); } catch { toast("לא הצלחתי להעתיק, סמנו את הקישור והעתיקו ידנית", true); }
});

// ---------- lists ----------
function itemTitle(name, it) {
  if (name === "batches") {
    const c = DATA.courses.find((x) => x.id === it.course_id);
    return `${it.start_date || ""} · ${c ? c.title : "קורס לא נמצא"}`;
  }
  return it[SCHEMA.collections[name].title] || "(ללא כותרת)";
}
function sorted(name) {
  const sch = SCHEMA.collections[name];
  const list = DATA[name].slice();
  if (!sch.sort) return list;
  if (sch.sort === "order") return list.map((x, i) => [x, i]).sort(([a, i], [b, j]) => (a.order ?? 1e6 + i) - (b.order ?? 1e6 + j)).map(([x]) => x);
  const desc = sch.sort.startsWith("-");
  const key = sch.sort.replace("-", "");
  return list.sort((a, b) => {
    const x = a[key] ?? "", y = b[key] ?? "";
    const r = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
    return desc ? -r : r;
  });
}
function renderList(name) {
  const sch = SCHEMA.collections[name];
  const items = sorted(name);
  const today = new Date().toISOString().slice(0, 10);
  const isTm = name === "testimonials";
  const homeIds = isTm ? items.filter((t) => t.is_visible !== false).slice(0, 3).map((t) => t.id) : [];
  view.innerHTML = `<div class="bar"><h1>${sch.label}</h1><div class="actions"><a class="btn orange" href="#c/${name}/new">+ ${sch.item} חדש</a></div></div>
  ${isTm ? tmTopHTML() : ""}
  ${items.length ? `<div class="list">${items
    .map((it) => {
      const img = it.image_url || it.logo_url || it.photo_url;
      const hidden = it.is_visible === false || it.is_published === false;
      let sub = "";
      if (name === "batches") sub = `${it.days || ""} ${it.time || ""} · ${it.location || ""} · נרשמו ${it.registered_count || 0}/${it.total_seats || 0}${it.min_participants ? ` · מינימום ${it.min_participants}${Number(it.registered_count || 0) >= Number(it.min_participants) ? " ✓ יוצא לפועל" : ` · חסרים ${Number(it.min_participants) - Number(it.registered_count || 0)}`}` : ""}${it.start_date < today ? " · עבר" : ""}`;
      if (name === "courses") sub = `/courses/${it.slug}`;
      if (name === "posts") sub = `${it.published_at || ""} · ${it.category || ""}`;
      if (name === "faq") sub = it.page === "webdev" ? "עמוד פיתוח אתרים" : "דף הבית";
      if (isTm) sub = String(it.text || "").slice(0, 110) + (String(it.text || "").length > 110 ? "…" : "");
      return `<div class="row">${img ? `<img class="thumb" src="${esc(img)}" alt="">` : `<span class="thumb"></span>`}
        <div><div class="t">${esc(itemTitle(name, it))}${hidden ? '<span class="pill off">מוסתר</span>' : ""}${homeIds.includes(it.id) ? '<span class="pill home">בעמוד הראשי</span>' : ""}${(SCHEMA.translatable?.[name] || []).length && !["batches"].includes(name) ? LANGS.slice(1).map(([l]) => `<span class="pill ${hasTr(it, name, l) ? "" : "off"}" title="${hasTr(it, name, l) ? "יש תרגום" : "חסר תרגום"}">${l.toUpperCase()}</span>`).join("") : ""}${name === "batches" && it.status ? `<span class="pill">${{ open: "פתוח", full: "מלא", closed: "סגור" }[it.status] || it.status}</span>` : ""}</div><div class="sub">${esc(sub)}</div></div>
        <div class="acts">${isTm ? `<button class="btn sm ghost icon" data-move="-1" data-id="${it.id}" title="למעלה" aria-label="להזיז למעלה">▲</button><button class="btn sm ghost icon" data-move="1" data-id="${it.id}" title="למטה" aria-label="להזיז למטה">▼</button>` : ""}<a class="btn sm" href="#c/${name}/${it.id}">עריכה</a>${name === "batches" && batchUrl(it) ? `<button class="btn sm ghost" data-sharetoggle="${it.id}">שיתוף</button>` : ""}<button class="btn sm ghost" data-dup="${it.id}">שכפול</button><button class="btn sm danger" data-del="${it.id}">מחיקה</button></div></div>`;
    })
    .join("")}</div>` : `<p class="empty">אין עדיין פריטים. <a href="#c/${name}/new">להוספת ${sch.item}</a></p>`}`;
  view.onclick = async (e) => {
    const mv = e.target.closest("[data-move]");
    if (mv) {
      const list = sorted(name);
      const i = list.findIndex((x) => x.id === mv.dataset.id), j = i + Number(mv.dataset.move);
      if (j < 0 || j >= list.length) return;
      [list[i], list[j]] = [list[j], list[i]];
      const order = Object.fromEntries(list.map((x, k) => [x.id, k + 1]));
      if (await saveCol(name, DATA[name].map((x) => ({ ...x, order: order[x.id] })), "הסדר עודכן")) renderList(name);
      return;
    }
    const ap = e.target.closest("[data-approve]");
    if (ap) {
      ap.disabled = true;
      try {
        const { items } = await api(`submissions/${ap.dataset.approve}/approve`, { method: "POST" });
        DATA.testimonials = items;
        SUBS = SUBS.filter((x) => x.id !== ap.dataset.approve);
        toast("ההמלצה אושרה ומוצגת באתר ✓ אפשר להזיז אותה בחצים");
        renderNav(); renderList(name);
      } catch (x) { toast(x.message, true); ap.disabled = false; }
      return;
    }
    const rj = e.target.closest("[data-reject]");
    if (rj) {
      const sb = SUBS.find((x) => x.id === rj.dataset.reject);
      if (!confirm(`למחוק את ההמלצה של "${sb?.name}"? היא לא תוצג באתר ואי אפשר לבטל.`)) return;
      try { await api("submissions/" + rj.dataset.reject, { method: "DELETE" }); SUBS = SUBS.filter((x) => x.id !== rj.dataset.reject); toast("נמחק ✓"); renderNav(); renderList(name); } catch (x) { toast(x.message, true); }
      return;
    }
    const st = e.target.closest("[data-sharetoggle]");
    if (st) {
      const row = st.closest(".row");
      const open = row.nextElementSibling?.classList.contains("share-wrap");
      document.querySelectorAll(".share-wrap").forEach((x) => x.remove());
      if (!open) row.insertAdjacentHTML("afterend", `<div class="share-wrap">${batchShareHTML(DATA.batches.find((x) => x.id === st.dataset.sharetoggle))}</div>`);
      return;
    }
    const del = e.target.closest("[data-del]");
    const dup = e.target.closest("[data-dup]");
    if (del) {
      const it = DATA[name].find((x) => x.id === del.dataset.del);
      if (!confirm(`למחוק את "${itemTitle(name, it)}"? אי אפשר לבטל.`)) return;
      await saveCol(name, DATA[name].filter((x) => x.id !== it.id), "נמחק");
      renderList(name);
    }
    if (dup) {
      const it = structuredClone(DATA[name].find((x) => x.id === dup.dataset.dup));
      it.id = uid();
      if ("slug" in it) it.slug = it.slug + "-copy";
      if ("title" in it) it.title = it.title + " (עותק)";
      if ("is_visible" in it) it.is_visible = false;
      await saveCol(name, [...DATA[name], it], "שוכפל (מוסתר עד שתפרסם)");
      location.hash = `#c/${name}/${it.id}`;
    }
  };
}

// Testimonials page top: the link to send people + submissions waiting for approval.
function tmTopHTML() {
  const url = `${location.origin}/recommend`;
  const t = encodeURIComponent("אשמח מאוד אם תכתבו לי המלצה קצרה על העבודה איתי. זה לוקח דקה:");
  return `<div class="share-box"><div><strong>קישור לבקשת המלצה</strong><small>שלחו את הקישור למי שתרצו. ההמלצה שימלאו תגיע לכאן לאישור, ורק אחרי האישור תוצג באתר.</small></div>
    <div class="share-row"><input type="text" readonly value="${esc(url)}" dir="ltr" onclick="this.select()"><button type="button" class="btn sm" data-copy="${esc(url)}">העתקה</button>
    <a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${t}%20${encodeURIComponent(url)}">שליחה בוואטסאפ</a>
    <a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(url)}">פתיחת הטופס</a></div>
    <small>יש גם גרסה באנגלית וברוסית: <span dir="ltr">${esc(location.origin)}/en/recommend</span> · <span dir="ltr">${esc(location.origin)}/ru/recommend</span></small></div>
  ${SUBS.length ? `<h2 class="sub-h">ממתינות לאישור (${SUBS.length})</h2><div class="list pending">${SUBS.map((sb) => `<div class="row">${sb.photo_url ? `<img class="thumb round" src="${esc(sb.photo_url)}" alt="">` : `<span class="thumb round"></span>`}
      <div><div class="t">${esc(sb.name)}${sb.role ? ` <span class="muted">· ${esc(sb.role)}</span>` : ""}${sb.lang && sb.lang !== "he" ? `<span class="pill">${sb.lang.toUpperCase()}</span>` : ""}</div><div class="sub full">${esc(sb.text)}</div><div class="sub">${new Date(sb.created_at).toLocaleString("he-IL")}</div></div>
      <div class="acts"><button class="btn sm orange" data-approve="${sb.id}">אישור והצגה באתר</button><button class="btn sm danger" data-reject="${sb.id}">מחיקה</button></div></div>`).join("")}</div>
    <h2 class="sub-h">המלצות באתר</h2>` : ""}
  <p class="hint-line">שלוש ההמלצות הראשונות שמוצגות באתר מופיעות בעמוד הראשי. משנים את הסדר בחצים ▲▼.</p>`;
}

async function saveCol(name, items, msg = "נשמר") {
  try {
    await api("collection/" + name, { method: "PUT", body: JSON.stringify({ items }) });
    DATA[name] = items;
    toast(msg + " ✓");
    return true;
  } catch (e) { toast(e.message, true); return false; }
}

// ---------- field rendering ----------
function fieldHTML(f, val, path) {
  const id = "f_" + path.replace(/\W/g, "_");
  const v = val ?? f.default ?? (f.type === "bool" ? false : "");
  const name = `data-path="${esc(path)}"`;
  switch (f.type) {
    case "bool": return `<label class="f bool"><input type="checkbox" ${name} data-type="bool" ${v ? "checked" : ""}><span>${esc(f.label)}</span></label>`;
    case "textarea": return `<label class="f"><span>${esc(f.label)}</span><textarea ${name} rows="${f.rows || 4}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ""}${f.max ? ` data-max="${f.max}"` : ""}>${esc(v)}</textarea>${f.max ? `<small class="hint count"></small>` : ""}</label>`;
    case "number": return `<label class="f"><span>${esc(f.label)}</span><input type="number" ${name} data-type="number" value="${esc(v)}"></label>`;
    case "date": return `<label class="f"><span>${esc(f.label)}</span><input type="date" ${name} value="${esc(v)}"></label>`;
    case "select": return `<label class="f"><span>${esc(f.label)}</span><select ${name}>${f.options.map((o) => `<option value="${esc(o)}"${o === v ? " selected" : ""}>${esc(f.optionLabels?.[o] || o)}</option>`).join("")}</select></label>`;
    case "ref": return `<label class="f"><span>${esc(f.label)}</span><select ${name}><option value="">בחרו...</option>${DATA[f.ref].map((o) => `<option value="${esc(o.id)}"${o.id === v ? " selected" : ""}>${esc(o.title)}</option>`).join("")}</select></label>`;
    case "list": return `<label class="f"><span>${esc(f.label)}</span><textarea ${name} data-type="list" rows="${Math.max(3, (v || []).length + 1)}">${esc((v || []).join("\n"))}</textarea></label>`;
    case "image": return `<div class="f"><span>${esc(f.label)}</span><div class="img-f"><img src="${esc(v) || "/img/favicon.png"}" alt="" id="${id}_img"><input type="text" ${name} value="${esc(v)}" placeholder="כתובת תמונה או העלאה" data-img="${id}_img"><label class="btn sm ghost">העלאת תמונה<input type="file" accept="image/*" hidden data-upload="${esc(path)}"></label></div></div>`;
    case "html": return `<div class="f"><span>${esc(f.label)}</span>
      <div class="html-tools" data-for="${id}"><button type="button" data-wrap="h2">כותרת</button><button type="button" data-wrap="h3">תת-כותרת</button><button type="button" data-wrap="p">פסקה</button><button type="button" data-wrap="strong">מודגש</button><button type="button" data-list>רשימה</button><button type="button" data-link>קישור</button><button type="button" data-prev>תצוגה מקדימה</button></div>
      <textarea id="${id}" class="mono" ${name} rows="16">${esc(v)}</textarea><div class="html-prev" hidden></div></div>`;
    case "objlist": {
      const arr = Array.isArray(v) ? v : [];
      return `<div class="f"><span>${esc(f.label)}</span><div class="obj-list" data-objlist="${esc(path)}">${arr.map((o, i) => objRow(f, o, `${path}.${i}`, i)).join("")}</div><button type="button" class="btn sm ghost" data-addrow="${esc(path)}" style="justify-self:start">+ הוספה</button></div>`;
    }
    default: return `<label class="f"><span>${esc(f.label)}${f.required ? " *" : ""}</span><input type="text" ${name} value="${esc(v)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ""}${f.key === "slug" || f.key === "url" || f.key?.endsWith("_url") ? ' dir="ltr"' : ""}${f.max ? ` data-max="${f.max}"` : ""}${f.prefix ? ` data-prefix="${esc(f.prefix)}"` : ""}>${f.prefix ? `<small class="hint" dir="ltr">${esc(location.origin + f.prefix + (v || ""))}</small>` : ""}${f.max ? `<small class="hint count"></small>` : ""}</label>`;
  }
}
function objRow(f, o, path, i) {
  return `<div class="obj" data-row="${esc(path)}"><div class="obj-head"><span>#${i + 1}</span><span><button type="button" class="linkbtn" data-up>למעלה</button> · <button type="button" class="linkbtn" data-rm>הסרה</button></span></div>${f.fields.map((sf) => fieldHTML(sf, o?.[sf.key], `${path}.${sf.key}`)).join("")}</div>`;
}

// Read the form back into an object using data-path attributes.
function collect(root, fields, prefix = "") {
  const out = {};
  for (const f of fields) {
    if (f.group) continue;
    if (f.type === "objlist") {
      const list = root.querySelector(`[data-objlist="${CSS.escape(prefix + f.key)}"]`);
      if (!list) continue;
      out[f.key] = [...list.children].map((row) => {
        const o = {};
        for (const sf of f.fields) {
          const el = row.querySelector(`[data-path$=".${sf.key}"]`);
          o[sf.key] = readEl(el);
        }
        return o;
      });
      continue;
    }
    const el = root.querySelector(`[data-path="${CSS.escape(prefix + f.key)}"]`);
    if (el) out[f.key] = readEl(el);
  }
  return out;
}

// ---------- languages ----------
const LANGS = [["he", "עברית"], ["en", "English"], ["ru", "Русский"]];
function trFields(fields, col) {
  const keys = SCHEMA.translatable?.[col] || [];
  return fields.filter((f) => !f.group && keys.includes(f.key));
}
function hasTr(it, col, lang) {
  const keys = SCHEMA.translatable?.[col] || [];
  const tr = it.i18n?.[lang];
  return !!tr && keys.some((k) => it[k] && tr[k] && (!Array.isArray(tr[k]) || tr[k].length));
}
// Hebrew panel = all fields; English/Russian panels = translatable fields only, stored under i18n.<lang>.
function langPanels(fields, it, col) {
  const tf = trFields(fields, col);
  if (!tf.length) return fields.map((f) => (f.group ? `<h2>${esc(f.group)}</h2>` : fieldHTML(f, it[f.key], f.key))).join("");
  const hint = (f) => (["text", "textarea", undefined].includes(f.type) && typeof it[f.key] === "string" ? it[f.key].slice(0, 140) : "");
  return `<div class="lang-tabs" role="tablist" aria-label="שפה">${LANGS.map(([l, n], i) => `<button type="button" role="tab" data-lang="${l}" aria-selected="${i === 0}">${n}${l !== "he" ? `<span class="dot ${hasTr(it, col, l) ? "ok" : ""}" aria-hidden="true"></span>` : ""}</button>`).join("")}</div>
  <div class="lang-panel" data-panel="he">${fields.map((f) => (f.group ? `<h2>${esc(f.group)}</h2>` : fieldHTML(f, it[f.key], f.key))).join("")}</div>
  ${LANGS.slice(1).map(([l, n]) => `<div class="lang-panel" data-panel="${l}" dir="ltr" lang="${l}" hidden>
    <p class="tr-hint" dir="rtl">התרגום ל${l === "en" ? "אנגלית" : "רוסית"}. שדה שנשאר ריק יוצג באתר בעברית. מחירים, תאריכים, תמונות וכתובות משותפים לכל השפות ונערכים בלשונית עברית.</p>
    ${tf.map((f) => fieldHTML({ ...f, label: `${f.label} · ${n}`, required: false, max: f.max, ph: hint(f) }, it.i18n?.[l]?.[f.key], `i18n.${l}.${f.key}`)).join("")}
  </div>`).join("")}`;
}
function wireLangTabs(root) {
  root.addEventListener("click", (e) => {
    const b = e.target.closest(".lang-tabs [data-lang]");
    if (!b) return;
    root.querySelectorAll(".lang-tabs [data-lang]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    root.querySelectorAll(".lang-panel").forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.lang));
  });
}
function collectAll(root, fields, it, col) {
  const he = root.querySelector('.lang-panel[data-panel="he"]') || root;
  const next = { ...it, ...collect(he, fields) };
  const tf = trFields(fields, col);
  if (tf.length) {
    next.i18n = { ...(it.i18n || {}) };
    for (const [l] of LANGS.slice(1)) {
      const panel = root.querySelector(`.lang-panel[data-panel="${l}"]`);
      if (panel) next.i18n[l] = { ...(it.i18n?.[l] || {}), ...collect(panel, tf, `i18n.${l}.`) };
    }
  }
  return next;
}
function readEl(el) {
  if (!el) return "";
  if (el.dataset.type === "bool") return el.checked;
  if (el.dataset.type === "number") return el.value === "" ? null : Number(el.value);
  if (el.dataset.type === "list") return el.value.split("\n").map((s) => s.trim()).filter(Boolean);
  return el.value;
}

function updateHints(root) {
  root.querySelectorAll("[data-max]").forEach((el) => {
    const c = el.parentElement.querySelector(".count");
    const n = el.value.length, max = Number(el.dataset.max);
    c.textContent = `${n} / ${max} תווים${n > max ? " – ארוך מדי, גוגל יקצר" : ""}`;
    c.classList.toggle("over", n > max);
  });
  root.querySelectorAll("[data-prefix]").forEach((el) => {
    el.parentElement.querySelector(".hint").textContent = location.origin + el.dataset.prefix + el.value;
  });
}
function wireForm(root, fields) {
  updateHints(root);
  root.addEventListener("input", () => { dirty = true; updateHints(root); });
  root.addEventListener("change", async (e) => {
    dirty = true;
    const up = e.target.closest("[data-upload]");
    if (up && up.files[0]) {
      const fd = new FormData();
      fd.append("file", up.files[0]);
      toast("מעלה תמונה...");
      try {
        const { url } = await api("upload", { method: "POST", body: fd });
        const input = root.querySelector(`[data-path="${CSS.escape(up.dataset.upload)}"]`);
        input.value = url;
        root.querySelector("#" + input.dataset.img).src = url;
        toast("התמונה הועלתה. לא לשכוח לשמור ✓");
      } catch (x) { toast(x.message, true); }
      up.value = "";
    }
  });
  root.addEventListener("input", (e) => { if (e.target.dataset.img) root.querySelector("#" + e.target.dataset.img).src = e.target.value || "/img/favicon.png"; });
  root.addEventListener("click", (e) => {
    const t = e.target;
    const tools = t.closest(".html-tools");
    if (tools) {
      const ta = root.querySelector("#" + tools.dataset.for);
      const prev = ta.nextElementSibling;
      const [s, en] = [ta.selectionStart, ta.selectionEnd];
      const sel = ta.value.slice(s, en);
      let ins = null;
      if (t.dataset.wrap) ins = `<${t.dataset.wrap}>${sel || "טקסט"}</${t.dataset.wrap}>`;
      if ("list" in t.dataset) ins = `<ul>\n${(sel || "פריט").split("\n").map((l) => `<li>${l}</li>`).join("\n")}\n</ul>`;
      if ("link" in t.dataset) { const href = prompt("כתובת הקישור:", "https://"); if (href) ins = `<a href="${href}">${sel || href}</a>`; }
      if ("prev" in t.dataset) { prev.hidden = !prev.hidden; prev.innerHTML = ta.value; ta.hidden = !prev.hidden ? true : false; t.textContent = prev.hidden ? "תצוגה מקדימה" : "חזרה לעריכה"; }
      if (ins) { ta.setRangeText(ins, s, en, "end"); ta.focus(); dirty = true; }
      return;
    }
    const add = t.closest("[data-addrow]");
    if (add) {
      const key = add.dataset.addrow;
      const f = fields.find((x) => x.key === key.replace(/^i18n\.(en|ru)\./, ""));
      const list = root.querySelector(`[data-objlist="${CSS.escape(key)}"]`);
      list.insertAdjacentHTML("beforeend", objRow(f, {}, `${key}.${list.children.length}`, list.children.length));
      dirty = true;
    }
    if ("rm" in t.dataset) { t.closest(".obj").remove(); dirty = true; }
    if ("up" in t.dataset) { const row = t.closest(".obj"); if (row.previousElementSibling) row.parentNode.insertBefore(row, row.previousElementSibling); dirty = true; }
  });
}

// ---------- edit item ----------
function renderEdit(name, id) {
  const sch = SCHEMA.collections[name];
  const isNew = id === "new";
  const it = isNew ? { id: uid() } : DATA[name].find((x) => x.id === id);
  if (!it) { view.innerHTML = `<p class="empty">הפריט לא נמצא. <a href="#c/${name}">חזרה לרשימה</a></p>`; return; }
  if (isNew && name === "batches") Object.assign(it, { status: "open", total_seats: 10, registered_count: 0, is_online: true });
  if (isNew && "order" in (sch.fields.reduce((a, f) => ((a[f.key] = 1), a), {}))) it.order = DATA[name].length + 1;
  const viewUrl = name === "courses" && !isNew ? `/courses/${it.slug}` : name === "posts" && !isNew ? `/blog/${it.slug}` : "";
  view.innerHTML = `<div class="bar"><h1>${isNew ? `${sch.item} חדש` : esc(itemTitle(name, it))}</h1><div class="actions">${viewUrl ? `<a class="btn ghost" href="${viewUrl}" target="_blank">צפייה באתר</a>` : ""}<a class="btn ghost" href="#c/${name}">חזרה לרשימה</a></div></div>
  <form class="form" id="edit">${name === "batches" && !isNew ? batchShareHTML(it) : ""}${langPanels(sch.fields, it, name)}
  <div class="sticky-save"><button class="btn orange" type="submit">שמירה</button><a class="btn ghost" href="#c/${name}">ביטול</a></div></form>`;
  const form = $("#edit");
  wireForm(form, sch.fields);
  wireLangTabs(form);
  if (name === "posts" || name === "courses") {
    const title = form.querySelector('[data-path="title"]'), slug = form.querySelector('[data-path="slug"]');
    if (isNew) title.addEventListener("input", () => { if (!slug.dataset.touched) slug.value = slugify(title.value); });
    slug.addEventListener("input", () => (slug.dataset.touched = 1));
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("[type=submit]");
    btn.disabled = true;
    const next = collectAll(form, sch.fields, it, name);
    const items = isNew ? [...DATA[name], next] : DATA[name].map((x) => (x.id === it.id ? next : x));
    const ok = await saveCol(name, items);
    btn.disabled = false;
    if (ok) { dirty = false; if (isNew) location.hash = `#c/${name}/${next.id}`; }
  });
}
function slugify(s) {
  const t = String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return t || "item-" + Date.now().toString(36);
}

// ---------- settings ----------
function renderSettings() {
  const fields = SCHEMA.settings;
  const s = DATA.settings;
  view.innerHTML = `<div class="bar"><h1>הגדרות ותוכן עמודים</h1></div>
  <form class="form" id="edit">${langPanels(fields, s, "settings")}
  <div class="sticky-save"><button class="btn orange" type="submit">שמירה</button></div></form>`;
  const form = $("#edit");
  wireForm(form, fields);
  wireLangTabs(form);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const settings = collectAll(form, fields, s, "settings");
    try {
      await api("settings", { method: "PUT", body: JSON.stringify({ settings }) });
      DATA.settings = settings;
      dirty = false;
      toast("נשמר ✓");
    } catch (x) { toast(x.message, true); }
  });
}

// ---------- leads ----------
const LEAD_LABELS = { name: "שם", phone: "טלפון", email: "דוא״ל", company: "חברה", topic: "נושא", message: "הודעה", course: "קורס", batch: "מחזור", role: "תפקיד", team_size: "גודל צוות QA", start: "מועד התחלה", project_type: "סוג פרויקט", current_site: "אתר קיים" };
const STATUS = { new: "חדש", handled: "טופל", confirmed: "הרשמה אושרה", archived: "בארכיון" };
function renderLeads() {
  const types = [...new Set(LEADS.map((l) => l.type_label))];
  view.innerHTML = `<div class="bar"><h1>פניות והרשמות</h1><div class="actions">
    <div class="filters"><select id="ft"><option value="">כל הסוגים</option>${types.map((t) => `<option>${esc(t)}</option>`).join("")}</select>
    <select id="fs"><option value="">כל הסטטוסים</option>${Object.entries(STATUS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
    <button class="btn ghost" id="refresh" type="button">רענון</button><button class="btn ghost" id="csv" type="button">ייצוא ל-Excel (CSV)</button></div></div>
  <div id="leads-list"></div>`;
  const draw = () => {
    const ft = $("#ft").value, fs = $("#fs").value;
    const list = LEADS.filter((l) => (!ft || l.type_label === ft) && (!fs || l.status === fs));
    $("#leads-list").innerHTML = list.length ? list.map(leadHTML).join("") : `<p class="empty">אין פניות להצגה.</p>`;
  };
  draw();
  $("#ft").onchange = draw;
  $("#fs").onchange = draw;
  $("#refresh").onclick = async () => { LEADS = (await api("leads")).leads; renderNav(); draw(); toast("עודכן"); };
  $("#csv").onclick = () => exportCSV();
  view.onclick = async (e) => {
    const b = e.target.closest("[data-lead]");
    if (!b) return;
    const id = b.dataset.lead, act = b.dataset.act;
    try {
      if (act === "delete") {
        if (!confirm("למחוק את הפנייה לצמיתות?")) return;
        await api("leads/" + id, { method: "DELETE" });
        LEADS = LEADS.filter((l) => l.id !== id);
      } else if (act === "confirm") {
        const { lead } = await api(`leads/${id}/confirm`, { method: "POST" });
        LEADS = LEADS.map((l) => (l.id === id ? lead : l));
        DATA = await api("data");
        toast("ההרשמה אושרה ונוסף נרשם למחזור ✓");
      } else if (act === "note") {
        const note = b.closest(".lead-body").querySelector("textarea").value;
        const { lead } = await api("leads/" + id, { method: "PATCH", body: JSON.stringify({ note }) });
        LEADS = LEADS.map((l) => (l.id === id ? lead : l));
        toast("ההערה נשמרה ✓");
        return;
      } else {
        const { lead } = await api("leads/" + id, { method: "PATCH", body: JSON.stringify({ status: act }) });
        LEADS = LEADS.map((l) => (l.id === id ? lead : l));
      }
      renderNav();
      const open = [...document.querySelectorAll(".lead[open]")].map((d) => d.dataset.id);
      draw();
      open.forEach((oid) => { const d = document.querySelector(`.lead[data-id="${oid}"]`); if (d) d.open = true; });
    } catch (x) { toast(x.message, true); }
  };
}
function leadHTML(l) {
  const f = l.fields || {};
  const when = new Date(l.created_at).toLocaleString("he-IL", { dateStyle: "short", timeStyle: "short" });
  const rows = Object.entries(f).filter(([k, v]) => v && !["consent", "batch_id", "course_id", "website"].includes(k));
  const wa = f.phone ? "https://wa.me/" + f.phone.replace(/\D/g, "").replace(/^0/, "972") : "";
  return `<details class="lead" data-id="${esc(l.id)}"><summary><div><span class="who">${esc(f.name || f.email || "ללא שם")}</span> <span class="pill ${l.status}">${STATUS[l.status] || l.status}</span><div class="meta">${l.lang && l.lang !== "he" ? `<span class="pill">${esc(l.lang.toUpperCase())}</span> ` : ""}${esc(l.type_label)}${f.course ? " · " + esc(f.course) : ""}${f.topic ? " · " + esc(f.topic) : ""}</div></div><div class="meta">${when}</div></summary>
  <div class="lead-body"><dl>${rows.map(([k, v]) => `<dt>${esc(LEAD_LABELS[k] || k)}</dt><dd>${k === "email" ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : k === "phone" ? `<a href="tel:${esc(v)}">${esc(v)}</a>` : esc(v)}</dd>`).join("")}<dt>עמוד</dt><dd>${esc(l.page)}</dd></dl>
  <label class="f"><span>הערה פנימית</span><textarea rows="2">${esc(l.note || "")}</textarea></label>
  <div class="acts" style="display:flex;gap:6px;flex-wrap:wrap">
    ${wa ? `<a class="btn sm" href="${wa}" target="_blank" rel="noopener">וואטסאפ</a>` : ""}
    ${l.type === "registration" && f.batch_id && l.status !== "confirmed" ? `<button class="btn sm orange" data-lead="${l.id}" data-act="confirm">אישור הרשמה (+1 למחזור)</button>` : ""}
    ${l.status !== "handled" ? `<button class="btn sm ghost" data-lead="${l.id}" data-act="handled">סימון כטופל</button>` : ""}
    ${l.status !== "new" ? `<button class="btn sm ghost" data-lead="${l.id}" data-act="new">החזרה לחדש</button>` : ""}
    <button class="btn sm ghost" data-lead="${l.id}" data-act="note">שמירת הערה</button>
    <button class="btn sm danger" data-lead="${l.id}" data-act="delete">מחיקה</button>
  </div></div></details>`;
}
function exportCSV() {
  const keys = ["created_at", "type_label", "status", "name", "phone", "email", "company", "course", "batch", "topic", "message", "note"];
  const head = ["תאריך", "סוג", "סטטוס", "שם", "טלפון", "דוא״ל", "חברה", "קורס", "מחזור", "נושא", "הודעה", "הערה"];
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [head.map(cell).join(",")].concat(LEADS.map((l) => keys.map((k) => cell(k in l ? (k === "status" ? STATUS[l.status] : l[k]) : l.fields?.[k])).join(",")));
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `ngqa-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

boot();
