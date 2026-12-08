// Server-side rendering of all public pages, in Hebrew (RTL), English and Russian (LTR).
import { STR, LANG_META, LANGS, longDate } from "./i18n.mjs";
let L = "he";
let T = STR.he;
// Called once per request before rendering (rendering is synchronous, so this is safe).
export function setLang(lang) { L = LANGS.includes(lang) ? lang : "he"; T = STR[L]; }
// Link inside the current language: "/courses" -> "/en/courses".
const u = (p) => (LANG_META[L].prefix ? (p === "/" ? LANG_META[L].prefix : LANG_META[L].prefix + p) : p);
export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nl2p = (s) => String(s || "").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
const byOrder = (a, b) => (a.order ?? 999) - (b.order ?? 999);
export const fmtDate = (d) => longDate(d, L);
const shortDate = (d) => { if (!d) return ""; const [y, m, day] = String(d).slice(0, 10).split("-"); return `${Number(day)}.${Number(m)}.${y.slice(2)}`; };
export const ltr = (s) => esc(s).replace(/(\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2})/g, '<span dir="ltr">$1</span>');
const dur = (d) => (/^\d+$/.test(String(d ?? "").trim()) ? T.hours(String(d).trim()) : d);
const today = () => new Date().toISOString().slice(0, 10);
const VERSION = "1.4.0";

const icons = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z"/></svg>',
  check: '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m4.5 10.5 3.5 3.5 7.5-8"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M18 8a3 3 0 1 0-2.8-4M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 6a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  ext: '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M8 4H4v12h12v-4M11 3h6v6M17 3l-8 8"/></svg>',
};

// WhatsApp Business: wa.me works the same for business accounts. Number in international format without "+" or leading 0.
function waNumber(s) {
  let n = String(s.whatsapp || "").replace(/\D/g, "");
  if (n.startsWith("0")) n = "972" + n.slice(1);
  return n;
}
function waLink(s, text) {
  const msg = text || s.whatsapp_message || "";
  return `https://wa.me/${waNumber(s)}${msg ? "?text=" + encodeURIComponent(msg) : ""}`;
}


const SOCIAL = [
  ["linkedin", "LinkedIn", '<path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.54h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.02c0-1.2-.02-2.74-1.67-2.74-1.67 0-1.93 1.3-1.93 2.65V21h-4V9.75Z"/>'],
  ["facebook", "Facebook", '<path fill="currentColor" d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.69c0-.85.24-1.43 1.45-1.43h1.55V4.63A20.8 20.8 0 0 0 14.24 4.5c-2.24 0-3.77 1.37-3.77 3.88v2.18H7.94v2.94h2.53V21h3.03Z"/>'],
  ["instagram", "Instagram", '<path fill="none" stroke="currentColor" stroke-width="1.8" d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Z"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor"/>'],
  ["tiktok", "TikTok", '<path fill="currentColor" d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v2.6a6.7 6.7 0 0 1-3.8-1.2v5.6c0 3.3-2.3 5.7-5.7 5.7A5.6 5.6 0 0 1 5.4 14c0-3.4 2.8-5.9 6.5-5.5v2.8c-.4-.1-.8-.2-1.1-.2-1.6 0-2.7 1.2-2.7 2.8 0 1.6 1.1 2.8 2.7 2.8 1.7 0 2.9-1.1 2.9-3.2V3h2.9Z"/>'],
  ["youtube", "YouTube", '<path fill="currentColor" d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z"/>'],
  ["x", "X", '<path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.5l11.2 14.5Z"/>'],
];
function socialIcons(s) {
  const items = SOCIAL.filter(([k]) => s[k]).map(([k, label, svg]) => `<li><a href="${esc(s[k])}" rel="noopener" target="_blank" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg></a></li>`);
  if (s.whatsapp) items.push(`<li><a href="${waLink(s)}" rel="noopener" target="_blank" aria-label="WhatsApp" title="WhatsApp">${icons.wa}</a></li>`);
  return items.length ? `<ul class="social">${items.join("")}</ul>` : "";
}

// ---------------------------------------------------------------- layout
const NAV = [
  { href: "/about", key: "about" },
  { href: "/courses", key: "courses", match: "/courses" },
  { href: "/courses/schedule", key: "schedule" },
  { href: "/services", key: "services" },
  { href: "/web-development", key: "webdev" },
  { href: "/blog", key: "blog" },
];
const FONTS = {
  he: "family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans+Hebrew:wght@400;500;600;700&family=Secular+One",
  en: "family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans:wght@400;500;600;700&family=Secular+One",
  ru: "family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans:wght@400;500;600;700&family=Rubik:wght@600;700",
};
const altUrl = (lang, path) => "https://www.ngqa.net" + (LANG_META[lang].prefix ? (path === "/" ? LANG_META[lang].prefix : LANG_META[lang].prefix + path) : path);

// `path` is always the language-neutral path ("/courses/ctfl"); the language prefix is added here.
export function layout({ title, rawTitle, description, path, body, s, image, jsonld, noAlt, noindex }) {
  const fullTitle = rawTitle || (title ? `${title} | NGQA` : T.siteTitle);
  const desc = description || s.hero_sub;
  const isActive = (n) => (n.match ? path === n.match || (path.startsWith(n.match + "/") && !path.startsWith("/courses/schedule")) : path === n.href || path.startsWith(n.href + "/"));
  const nav = NAV.map((n) => `<a href="${u(n.href)}"${isActive(n) ? ' aria-current="page"' : ""}>${T.nav[n.key]}</a>`).join("");
  const langs = LANGS.map((l) => `<a href="${esc(altUrl(l, path).replace("https://www.ngqa.net", ""))}" hreflang="${l}" lang="${l}"${l === L ? ' aria-current="true"' : ""} title="${LANG_META[l].name}">${LANG_META[l].short}</a>`).join("");
  const alternates = noAlt ? "" : LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(altUrl(l, path))}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${esc(altUrl("he", path))}">`;
  return `<!doctype html>
<html lang="${L}" dir="${LANG_META[L].dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ""}<link rel="canonical" href="${esc(altUrl(L, path))}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://www.ngqa.net${esc(image || "/img/og.png")}">
<meta property="og:locale" content="${LANG_META[L].locale}">
<meta name="theme-color" content="#121132">
<link rel="icon" href="/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${FONTS[L]}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/site.css?v=${VERSION}">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body>
<a class="skip" href="#main">${T.skip}</a>
<header class="hdr">
  <div class="wrap hdr-in">
    <a class="brand" href="${u("/")}" aria-label="${T.home}"><img src="/img/ngqa-logo.png" alt="NGQA" width="118" height="48"></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav" type="button"><span></span><span></span><span></span><span class="sr">${T.menu}</span></button>
    <nav id="nav" class="nav" aria-label="${T.mainNav}">${nav}<a class="btn btn-sm btn-orange" href="${u("/contact")}">${T.nav.contact}</a><span class="langs" role="group" aria-label="${T.langNav}">${langs}</span></nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="ftr">
  <div class="wrap ftr-grid">
    <div class="ftr-brand">
      <img src="/img/ngqa-logo-dark.png" alt="NGQA – Software Testing Services" width="190" height="109" loading="lazy">
      <p>${T.ftrText}</p>
    </div>
    <div>
      <h2>${T.ftrSite}</h2>
      <ul>${NAV.map((n) => `<li><a href="${u(n.href)}">${T.nav[n.key]}</a></li>`).join("")}</ul>
    </div>
    <div>
      <h2>${T.ftrContact}</h2>
      <ul>
        <li><a href="${waLink(s)}" rel="noopener">WhatsApp ${esc(s.phone)}</a></li>
        <li><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></li>
        <li>${ltr(s.hours)}</li>
      </ul>
    </div>
    <div>
      <h2>${T.ftrFollow}</h2>
      ${socialIcons(s)}
      <ul><li><a href="https://www.itcb.org.il" rel="noopener">${T.itcb}</a></li></ul>
    </div>
  </div>
  <div class="wrap ftr-base">
    <span>© ${new Date().getFullYear()} NGQA. ${T.rights}</span>
    <a href="${u("/privacy")}">${T.privacy}</a>
    <a href="${u("/accessibility")}">${T.accessibility}</a>
    <span class="ver">${T.version} ${VERSION}</span>
  </div>
<a class="wa-float" href="${waLink(s)}" rel="noopener" aria-label="${T.waFloat}">${icons.wa}</a>
</footer>
<script src="/js/site.js?v=${VERSION}" defer></script>
</body>
</html>`;
}

// ---------------------------------------------------------------- shared blocks
const pageHead = (h1, sub, extra = "") => `
<section class="phead"><div class="wrap">
  <h1>${esc(h1)}</h1>
  ${sub ? `<p class="lead">${esc(sub)}</p>` : ""}
  ${extra}
</div></section>`;


// Prices: "4000", "4,000" or "₪4,000" all display as ₪4,000. With a sale price: full price struck through + sale price.
export function fmtPrice(v) {
  const s = String(v ?? "").trim();
  if (!s) return "";
  const n = s.replace(/[₪,\s]/g, "");
  return /^\d+(\.\d+)?$/.test(n) ? "₪" + Number(n).toLocaleString("en-US") : s;
}
function priceHTML(full, sale) {
  const f = fmtPrice(full), sl = fmtPrice(sale);
  if (sl && f && sl !== f) return `<span class="price"><del aria-label="${T.fullPrice} ${esc(f)}">${esc(f)}</del> <strong aria-label="${T.salePrice} ${esc(sl)}">${esc(sl)}</strong></span>`;
  if (sl || f) return `<span class="price"><strong>${esc(sl || f)}</strong></span>`;
  return "";
}
// A batch with its own price overrides the course price.
// (a batch whose full price equals the course's and has no sale of its own follows the course, so a course sale shows there too)
const batchPrice = (b) =>
  b.price_sale || (b.price_label && fmtPrice(b.price_label) !== fmtPrice(b.course.price_label))
    ? priceHTML(b.price_label || b.course.price_label, b.price_sale)
    : priceHTML(b.course.price_label, b.course.price_sale);

// Teaching languages of a course (Hebrew by default).
export const courseLangs = (c) => { const l = ["he", "en", "ru"].filter((x) => c["teach_" + x]); return l.length ? l : ["he"]; };
const levelClass = (l) => ({ "מתחיל": "lv1", "בינוני": "lv2", "מתקדם": "lv3" }[l] || "lv1");

function courseCard(c) {
  return `<a class="ccard" href="${u("/courses/" + esc(c.slug))}">
    <div class="ccard-img">${c.image_url ? `<img src="${esc(c.image_url)}" alt="" loading="lazy">` : `<span class="ccard-emoji">${esc(c.emoji || "🎓")}</span>`}</div>
    <div class="ccard-body">
      <div class="tags">${c.level ? `<span class="tag ${levelClass(c.level)}">${esc(T.levels[c.level] || c.level)}</span>` : ""}${c.is_certification_prep ? `<span class="tag cert">${T.certPrep}</span>` : ""}</div>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.short_desc)}</p>
      <div class="ccard-meta"><span>${esc(dur(c.duration))}</span>${c.sessions_count ? `<span>${esc(T.sessions(c.sessions_count))}</span>` : ""}${priceHTML(c.price_label, c.price_sale)}</div>
    </div>
  </a>`;
}

function seatsLeft(b) {
  return Math.max(0, Number(b.total_seats || 0) - Number(b.registered_count || 0));
}
function batchStatus(b) {
  const left = seatsLeft(b);
  if (b.status === "closed") return { cls: "closed", txt: T.seatsClosed };
  if (b.status === "full" || left === 0) return { cls: "full", txt: T.seatsFull };
  if (left === 1) return { cls: "low", txt: T.seatsOne };
  if (left <= 3) return { cls: "low", txt: T.seatsFew(left) };
  return { cls: "open", txt: T.seatsOpen(left) };
}
// Minimum registrants for a batch to run (optional): "guaranteed" once reached, otherwise "opens with X".
function minBadge(b) {
  const min = Number(b.min_participants || 0);
  if (!min || b.status === "closed") return "";
  return Number(b.registered_count || 0) >= min
    ? `<span class="seat sure">${icons.check}${T.minSure}</span>`
    : `<span class="min-note">${T.minNeeded(min)}</span>`;
}
// Each batch has its own shareable page: /courses/<course-slug>/<start-date> (plus a short id if a course has two batches on the same date).
export function batchSlug(b, batches) {
  const dup = batches.some((x) => x.id !== b.id && x.course_id === b.course_id && x.start_date === b.start_date);
  return dup ? `${b.start_date}-${String(b.id).slice(0, 4)}` : b.start_date;
}
export function batchPath(c, b, batches) {
  return `/courses/${c.slug}/${batchSlug(b, batches)}`;
}
export function upcomingBatches(data) {
  const courses = Object.fromEntries(data.courses.map((c) => [c.id, c]));
  return data.batches
    .filter((b) => b.start_date >= today() && courses[b.course_id] && courses[b.course_id].is_visible !== false && b.status !== "closed")
    .sort((a, b) => (a.start_date < b.start_date ? -1 : 1))
    .map((b) => ({ ...b, course: courses[b.course_id], url: batchPath(courses[b.course_id], b, data.batches) }));
}
const batchShareText = (b) => T.batchShare(b.course.title, shortDate(b.start_date), `${b.days || ""} ${b.time || ""}`.trim());
function shareButton(path, text) {
  return `<button type="button" class="share-btn" data-share-path="${esc(path)}" data-share-text="${esc(text)}" aria-label="${T.share}">${icons.share}<span>${T.share}</span></button>`;
}

function scheduleTable(rows, { withCourse = true } = {}) {
  if (!rows.length) return `<div class="empty"><p>${T.noBatches}</p><a class="btn btn-ghost" href="${u("/contact")}?topic=${encodeURIComponent(T.topics[0])}">${T.leaveDetails}</a></div>`;
  return `<div class="sched">${rows
    .map((b) => {
      const st = batchStatus(b);
      const canReg = st.cls === "open" || st.cls === "low";
      return `<div class="sched-row">
        ${withCourse ? `<div class="sched-course"><a href="${u("/courses/" + esc(b.course.slug))}">${esc(b.course.title)}</a></div>` : ""}
        <div class="sched-date"><a href="${esc(u(b.url))}"><strong>${shortDate(b.start_date)}</strong></a>${b.end_date ? `<span>${T.until(shortDate(b.end_date))}</span>` : ""}</div>
        <div class="sched-when"><span>${esc(b.days)}</span><span dir="ltr">${esc(b.time)}</span><span>${esc(b.location)}</span></div>
        <div class="sched-price">${batchPrice(b)}</div>
        <div class="sched-status"><span class="seat ${st.cls}">${st.txt}</span>${minBadge(b)}</div>
        <div class="sched-cta">${canReg ? `<a class="btn btn-sm" href="${esc(u(b.url))}#register">${T.register}</a>` : ""}${shareButton(b.url, batchShareText(b))}</div>
      </div>`;
    })
    .join("")}</div>`;
}

function faqList(items) {
  return `<div class="faq">${items
    .map((f) => `<details><summary>${esc(f.q)}</summary><div class="faq-a">${nl2p(f.a)}</div></details>`)
    .join("")}</div>`;
}

// Visible testimonials in the admin's order. Translated pages only show testimonials that have a translation.
export function visibleTestimonials(list) {
  return list
    .map((t, i) => [t, i])
    .filter(([t]) => t.is_visible !== false && (L === "he" || t.i18n?.[L]?.text))
    .sort(([a, i], [b, j]) => (a.order ?? 1e6 + i) - (b.order ?? 1e6 + j))
    .map(([t]) => t);
}
function avatar(t) {
  if (t.photo_url) return `<img class="av" src="${esc(t.photo_url)}" alt="" width="48" height="48" loading="lazy">`;
  const ch = String(t.author_name || "").trim().charAt(0);
  return ch ? `<span class="av av-ini" aria-hidden="true">${esc(ch)}</span>` : "";
}
function quoteHTML(t) {
  const role = [t.author_role, t.author_company].filter(Boolean).join(", ");
  return `<figure class="quote${String(t.text || "").length > 400 ? " long" : ""}">
        <blockquote>${nl2p(String(t.text || "").replace(/^\*(.+)\*\s*$/m, "$1"))}</blockquote>
        <figcaption>${avatar(t)}<div><strong>${esc(t.author_name)}</strong>${role ? `<span>${esc(role)}</span>` : ""}${T.translatedNote && t.i18n?.[L]?.text && !t.lang_original ? `<small class="tr-note">${T.translatedNote}</small>` : ""}</div></figcaption>
      </figure>`;
}
function testimonialsBlock(list, heading = T.testimonialsTitle, { limit = 0 } = {}) {
  const all = visibleTestimonials(list);
  if (!all.length) return "";
  const items = limit ? all.slice(0, limit) : all;
  return `<section class="sec"><div class="wrap">
    <h2 class="h2">${esc(heading)}</h2>
    <div class="quotes${limit ? " three" : ""}">${items.map(quoteHTML).join("")}</div>
    ${limit && all.length > limit ? `<p class="more-row"><a class="btn btn-ghost" href="${u("/testimonials")}">${T.tm.all} (${all.length})</a></p>` : ""}
  </div></section>`;
}

function clientsStrip(companies) {
  const list = companies.filter((c) => c.is_visible !== false).sort(byOrder);
  if (!list.length) return "";
  return `<section class="sec clients"><div class="wrap">
    <h2 class="h3">${T.clientsTitle}</h2>
    <ul class="logos">${list
      .map((c) => {
        const inner = c.logo_url ? `<img src="${esc(c.logo_url)}" alt="${esc(c.name)}" loading="lazy">` : `<span>${esc(c.name)}</span>`;
        return `<li>${c.website_url ? `<a href="${esc(c.website_url)}" rel="noopener" title="${esc(c.name)}">${inner}</a>` : inner}</li>`;
      })
      .join("")}</ul>
  </div></section>`;
}

function contactForm({ topic = "", formName = "contact", title = T.f.title } = {}) {
  return `<form class="form" data-form="${formName}" novalidate>
    <h2 class="h3">${esc(title)}</h2>
    <div class="grid2">
      <label>${T.f.name}<input name="name" autocomplete="name" required></label>
      <label>${T.f.phone}<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
      <label>${T.f.email}<input name="email" type="email" autocomplete="email"></label>
      <label>${T.f.company}<input name="company" autocomplete="organization"></label>
    </div>
    <label>${T.f.topic}<select name="topic">${T.topics.map((t) => `<option${t === topic ? " selected" : ""}>${t}</option>`).join("")}</select></label>
    <label>${T.f.message}<textarea name="message" rows="4"></textarea></label>
    ${formTail()}
  </form>`;
}
function formTail(btn = T.f.send) {
  return `<label class="hp" aria-hidden="true">${T.f.hp}<input name="website" tabindex="-1" autocomplete="off"></label>
    <input type="hidden" name="lang" value="${L}">
    <label class="chk"><input type="checkbox" name="consent" required> ${T.f.consent} <a href="${u("/privacy")}" target="_blank">${T.f.consentLink}</a></label>
    <button class="btn btn-orange" type="submit">${btn}</button>
    <p class="form-msg" role="status" aria-live="polite"></p>`;
}

// ---------------------------------------------------------------- pages
export function home(data) {
  const s = data.settings;
  const courses = data.courses.filter((c) => c.is_visible !== false).sort(byOrder);
  const services = data.services.filter((x) => x.show_on_home).sort(byOrder);
  const posts = data.posts.filter((p) => p.is_published !== false).sort((a, b) => (a.published_at < b.published_at ? 1 : -1)).slice(0, 3);
  const flagship = data.projects.filter((p) => p.is_visible !== false).sort(byOrder)[0];

  const body = `
<section class="hero"><div class="wrap hero-in${s.hero_image ? " has-img" : ""}">
  <div class="hero-copy">
    <h1>${esc(s.hero_title)}</h1>
    <p class="lead">${esc(s.hero_sub)}</p>
    <div class="cta-row">
      <a class="btn btn-orange" href="${u("/courses")}">${T.hero.courses}</a>
      <a class="btn" href="${u("/web-development")}">${T.hero.webdev}</a>
      <a class="btn btn-ghost" href="${u("/services")}">${T.hero.services}</a>
    </div>
  </div>
  ${s.hero_image ? `<figure class="hero-img"><img src="${esc(s.hero_image)}" alt="${esc(s.hero_image_alt || T.about.imgAlt)}" fetchpriority="high"></figure>` : ""}
</div></section>

<section class="stats"><div class="wrap stats-in">
  ${(s.stats || []).map((x) => `<div><strong>${esc(x.value)}</strong><span>${esc(x.label)}</span></div>`).join("")}
</div></section>

<section class="sec intro"><div class="wrap intro-in">
  <h2 class="h2">${T.h.introTitle}</h2>
  <div><p>${esc(s.intro_text)}</p><a class="link" href="${u("/about")}">${T.h.introMore}</a></div>
</div></section>

<section class="sec tint"><div class="wrap">
  <div class="sec-head"><h2 class="h2">${T.h.topCourses}</h2><a class="link" href="${u("/courses")}">${T.h.allCourses}</a></div>
  <div class="cgrid">${courses.slice(0, 4).map(courseCard).join("")}</div>
</div></section>

<section class="sec"><div class="wrap">
  <div class="sec-head"><h2 class="h2">${T.h.upcoming}</h2><a class="link" href="${u("/courses/schedule")}">${T.h.fullSchedule}</a></div>
  ${scheduleTable(upcomingBatches(data).slice(0, 4))}
</div></section>

<section class="sec split"><div class="wrap split-in">
  <div class="split-col">
    <h2 class="h2">${T.h.consulting}</h2>
    <ul class="svc">${services.map((x) => `<li><span class="ic" aria-hidden="true">${esc(x.icon)}</span><div><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p></div></li>`).join("")}</ul>
    <a class="btn btn-ghost" href="${u("/services")}">${T.h.allConsulting}</a>
  </div>
  <div class="split-col web-teaser">
    <h2 class="h2">${T.h.webNew}</h2>
    <p>${esc(s.webdev_sub)}</p>
    ${flagship ? `<a class="shot" href="${u("/web-development")}#projects"><img src="${esc(flagship.image_url)}" alt="${esc(flagship.title)}" loading="lazy"><span>${esc(flagship.client || flagship.title)}</span></a>` : ""}
    <a class="btn" href="${u("/web-development")}">${T.h.webPage}</a>
  </div>
</div></section>

<section class="sec tint"><div class="wrap">
  <h2 class="h2">${T.h.howWeWork}</h2>
  ${steps(T.h.steps)}
</div></section>

${testimonialsBlock(data.testimonials, T.testimonialsTitle, { limit: 3 })}

${posts.length ? `<section class="sec tint"><div class="wrap">
  <div class="sec-head"><h2 class="h2">${T.h.latestPosts}</h2><a class="link" href="${u("/blog")}">${T.h.allPosts}</a></div>
  <div class="posts">${posts.map(postCard).join("")}</div>
</div></section>` : ""}

${clientsStrip(data.companies)}

<section class="sec"><div class="wrap faq-wrap">
  <div><h2 class="h2">${T.h.faq}</h2><p>${T.h.faqMore[0]} <a href="${u("/contact")}">${T.h.faqMore[1]}</a> ${T.h.faqMore[2]}</p></div>
  ${faqList(data.faq.filter((f) => f.page === "home").sort(byOrder))}
</div></section>

${ctaBand(s)}`;
  return layout({
    title: "", path: "/", body, s,
    jsonld: { "@context": "https://schema.org", "@type": "ProfessionalService", name: "NGQA", url: altUrl(L, "/"), email: s.email, telephone: s.phone, description: s.hero_sub, areaServed: "IL", sameAs: [s.linkedin, s.instagram, s.tiktok].filter(Boolean) },
  });
}

const steps = (list, cls = "") => `<ol class="steps${cls}">${list.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}</ol>`;

function ctaBand(s, { title = T.band.title, text = T.band.text, topic = "" } = {}) {
  return `<section class="band"><div class="wrap band-in">
    <div><h2>${esc(title)}</h2><p>${esc(text)}</p></div>
    <div class="cta-row">
      <a class="btn btn-orange" href="${u("/contact")}${topic ? "?topic=" + encodeURIComponent(topic) : ""}">${T.band.cta}</a>
      <a class="btn btn-light" href="${waLink(s)}" rel="noopener">${icons.wa} ${T.band.wa}</a>
    </div>
  </div></section>`;
}

function postCard(p) {
  return `<a class="post" href="${u("/blog/" + esc(p.slug))}">
    ${p.image_url ? `<img src="${esc(p.image_url)}" alt="" loading="lazy">` : ""}
    <span class="post-cat">${esc(p.category)}</span>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.excerpt)}</p>
    <time datetime="${esc(p.published_at)}">${fmtDate(p.published_at)}</time>
  </a>`;
}

export function about(data) {
  const s = data.settings;
  const body = `
${pageHead(T.about.title, s.about_lead)}
<section class="sec"><div class="wrap${s.about_image ? " about" : ""}">
  <article class="prose prose-wide">${s.about_html}</article>
  ${s.about_image ? `<figure class="about-img"><img src="${esc(s.about_image)}" alt="${esc(s.about_image_alt || T.about.imgAlt)}"></figure>` : ""}
</div></section>
<section class="sec tint"><div class="wrap">
  <h2 class="h2">${T.about.timeline}</h2>
  <ol class="timeline">${(s.timeline || []).map((t) => `<li><span class="yr">${esc(t.year)}</span><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></li>`).join("")}</ol>
</div></section>
<section class="sec"><div class="wrap">
  <h2 class="h2">${T.about.community}</h2>
  <div class="comm">${(s.community || []).map((c) => `<div class="card"><h3>${esc(c.title)}</h3><p class="muted">${esc(c.sub)}</p><p>${esc(c.text)}</p></div>`).join("")}</div>
</div></section>
${ctaBand(s, { text: T.band.aboutText })}`;
  return layout({ title: T.about.short, description: s.about_lead, path: "/about", body, s });
}

export function coursesPage(data) {
  const s = data.settings;
  const courses = data.courses.filter((c) => c.is_visible !== false).sort(byOrder);
  const levels = [...new Set(courses.map((c) => c.level).filter(Boolean))];
  const body = `
${pageHead(T.courses.title, T.courses.sub)}
<section class="sec"><div class="wrap">
  <div class="filters" role="group" aria-label="${T.courses.filterLabel}">
    <button type="button" class="chip-btn" aria-pressed="true" data-filter="">${T.courses.all}</button>
    ${levels.map((l) => `<button type="button" class="chip-btn" aria-pressed="false" data-filter="${esc(l)}">${esc(T.levels[l] || l)}</button>`).join("")}
    <button type="button" class="chip-btn" aria-pressed="false" data-filter="cert">${T.certPrep}</button>
  </div>
  <h2 class="sr">${T.courses.listTitle}</h2>
  <div class="cgrid" data-filter-list>${courses.map((c) => `<div data-level="${esc(c.level)}" data-cert="${c.is_certification_prep ? 1 : 0}">${courseCard(c)}</div>`).join("")}</div>
</div></section>
<section class="sec tint"><div class="wrap org">
  <div><h2 class="h2">${T.courses.orgTitle}</h2><p>${T.courses.orgText}</p></div>
  <div class="cta-row"><a class="btn btn-orange" href="${u("/contact")}?topic=${encodeURIComponent(T.topics[2])}">${T.courses.orgCta}</a><a class="btn btn-ghost" href="${u("/courses/schedule")}">${T.courses.toSchedule}</a></div>
</div></section>`;
  return layout({ title: T.courses.short, description: T.courses.desc, path: "/courses", body, s });
}

export function schedulePage(data) {
  const s = data.settings;
  const body = `
${pageHead(T.schedule.title, T.schedule.sub)}
<section class="sec"><div class="wrap">${scheduleTable(upcomingBatches(data))}</div></section>
<section class="sec tint"><div class="wrap org">
  <div><h2 class="h2">${T.schedule.noDateTitle}</h2><p>${T.schedule.noDateText}</p></div>
  <div class="cta-row"><a class="btn btn-orange" href="${u("/contact")}?topic=${encodeURIComponent(T.topics[2])}">${T.schedule.orgBatch}</a><a class="btn btn-ghost" href="${u("/contact")}?topic=${encodeURIComponent(T.topics[1])}">${T.schedule.personal}</a></div>
</div></section>`;
  return layout({ title: T.schedule.title, description: T.schedule.desc, path: "/courses/schedule", body, s });
}

export function coursePage(data, c, selectedBatch, batch) {
  const s = data.settings;
  const batches = upcomingBatches(data).filter((b) => b.course_id === c.id);
  if (batch) selectedBatch = batch.id;
  const cur = batch && batches.find((b) => b.id === batch.id);
  const coursePath = "/courses/" + c.slug;
  const seoTitle = c.seo_title || c.title;
  const seoDesc = c.seo_description || c.short_desc;
  const seoImage = c.seo_image || c.image_url;
  const regBatches = batches.filter((b) => ["open", "low"].includes(batchStatus(b).cls));
  const teach = courseLangs(c);
  const langNames = teach.map((l) => T.course.langNames[l]).join(", ");
  const facts = [
    [T.course.fLevel, T.levels[c.level] || c.level], [T.course.fDuration, dur(c.duration)], [T.course.fSessions, c.sessions_count && (c.session_duration ? T.sessionsOf(c.sessions_count, c.session_duration) : T.sessions(c.sessions_count))],
    [T.course.fMode, c.mode], [T.course.fLang, langNames], [T.course.fCert, c.is_certification_prep ? c.certification_name : ""], [T.course.fPrice, (c.price_label || c.price_sale) && { html: priceHTML(c.price_label, c.price_sale) }],
  ].filter(([, v]) => v);
  const langNote = L !== "he" && !teach.includes(L) ? `<p class="lang-note">${T.course.langNote} ${esc(langNames)}.</p>` : "";
  const body = `
<section class="phead course-head"><div class="wrap course-head-in">
  <div>
    <nav class="crumbs" aria-label="${T.course.crumbs}"><a href="${u("/courses")}">${T.courses.short}</a>${batch ? ` <a href="${esc(u(coursePath))}">${esc(c.title)}</a>` : ""}</nav>
    <h1>${esc(c.title)}</h1>
    ${langNote}
    ${batch ? `<div class="batch-banner"><strong>${batch.start_date < today() ? T.course.batchStarted(fmtDate(batch.start_date)) : T.course.batchOpens(fmtDate(batch.start_date))}</strong><span>${esc(batch.days)} <span dir="ltr">${esc(batch.time)}</span>, ${esc(batch.location)}</span>${cur ? `<span class="seat ${batchStatus(cur).cls}">${batchStatus(cur).txt}</span>${minBadge(cur)}${batchPrice(cur)}` : `<span class="seat closed">${T.course.batchClosed}</span>`}</div>` : `<p class="lead">${esc(c.short_desc)}</p>`}
    <div class="cta-row"><a class="btn btn-orange" href="#register">${T.register}</a><a class="btn btn-ghost" href="${waLink(s, T.course.waMsg(c.title, batch ? shortDate(batch.start_date) : ""))}" rel="noopener">${icons.wa} ${T.course.waAsk}</a>${batch && cur ? shareButton(cur.url, batchShareText(cur)) : shareButton(coursePath, c.title)}</div>
  </div>
  ${c.image_url ? `<img class="course-img" src="${esc(c.image_url)}" alt="">` : ""}
</div></section>
<section class="sec"><div class="wrap course">
  <div class="prose">
    <h2>${T.course.about}</h2>${nl2p(c.description)}
    ${c.target_audience ? `<h2>${T.course.audience}</h2>${nl2p(c.target_audience)}` : ""}
    ${c.objectives?.length ? `<h2>${T.course.objectives}</h2><ul class="ticks">${c.objectives.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>` : ""}
    ${c.topics?.length ? `<h2>${T.course.topics}</h2><ol class="topics">${c.topics.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : ""}
    ${c.prerequisites ? `<h2>${T.course.prereq}</h2>${nl2p(c.prerequisites)}` : ""}
  </div>
  <aside class="facts card"><h2 class="h3">${T.course.facts}</h2><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v.html || esc(v)}</dd></div>`).join("")}</dl></aside>
</div></section>
<section class="sec tint"><div class="wrap">
  <h2 class="h2">${T.course.upcoming}</h2>
  ${scheduleTable(batches, { withCourse: false })}
</div></section>
${c.faq?.length ? `<section class="sec"><div class="wrap faq-wrap"><div><h2 class="h2">${T.course.faq}</h2></div>${faqList(c.faq)}</div></section>` : ""}
<section class="sec tint" id="register"><div class="wrap narrow">
  <form class="form" data-form="registration" novalidate>
    <h2 class="h3">${esc(T.course.regTitle(c.title))}</h2>
    <input type="hidden" name="course" value="${esc(c.title)}">
    <input type="hidden" name="course_id" value="${esc(c.id)}">
    ${regBatches.length ? `<label>${T.course.batch}<select name="batch_id">${regBatches.map((b) => `<option value="${esc(b.id)}"${b.id === selectedBatch ? " selected" : ""}>${shortDate(b.start_date)}, ${esc(b.days)} ${esc(b.time)} (${esc(b.location)})</option>`).join("")}<option value="">${T.course.otherBatch}</option></select></label>` : `<p class="muted">${T.course.noOpen}</p>`}
    <div class="grid2">
      <label>${T.f.name}<input name="name" autocomplete="name" required></label>
      <label>${T.f.phone}<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
      <label>${T.f.email}<input name="email" type="email" autocomplete="email" required></label>
      <label>${T.f.companyOpt}<input name="company" autocomplete="organization"></label>
    </div>
    <label>${T.f.notes}<textarea name="message" rows="3"></textarea></label>
    ${formTail(T.course.sendReg)}
    <p class="muted small">${T.course.afterReg}</p>
  </form>
</div></section>`;
  const batchDesc = batch ? T.course.batchDesc(fmtDate(batch.start_date), `${batch.days || ""} ${batch.time || ""}`.trim(), batch.location || "") : "";
  return layout({
    rawTitle: batch ? `${seoTitle} | ${T.course.batchTitle(shortDate(batch.start_date))} | NGQA` : c.seo_title ? `${c.seo_title} | NGQA` : "",
    title: c.title,
    description: (batchDesc + (seoDesc || "")).trim(),
    path: batch && cur ? cur.url : coursePath,
    body, s, image: seoImage,
    jsonld: {
      "@context": "https://schema.org", "@type": "Course", name: c.title, description: seoDesc,
      provider: { "@type": "Organization", name: "NGQA", sameAs: "https://www.ngqa.net" }, inLanguage: teach,
      hasCourseInstance: batches.map((b) => ({ "@type": "CourseInstance", startDate: b.start_date, endDate: b.end_date || undefined, courseMode: b.is_online ? "online" : "onsite", location: b.location || undefined })),
    },
  });
}

export function servicesPage(data) {
  const s = data.settings;
  const services = data.services.slice().sort(byOrder);
  const body = `
${pageHead(T.services.title, T.services.sub, `<div class="cta-row"><a class="btn btn-orange" href="#consult">${T.services.ctaConsult}</a><a class="btn btn-ghost" href="${u("/courses")}">${T.services.ctaOrg}</a></div>`)}
<section class="sec"><div class="wrap">
  <h2 class="h2">${T.services.areas}</h2>
  <ul class="svc svc-grid">${services.map((x) => `<li><span class="ic" aria-hidden="true">${esc(x.icon)}</span><div><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p></div></li>`).join("")}</ul>
</div></section>
<section class="sec tint"><div class="wrap">
  <h2 class="h2">${T.services.process}</h2>
  ${steps(T.services.steps)}
</div></section>
<section class="sec"><div class="wrap">
  <h2 class="h2">${T.services.who}</h2>
  <div class="comm">${T.services.whoList.map(([h, p]) => `<div class="card"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div>
</div></section>
${testimonialsBlock(data.testimonials.filter((t) => t.type === "consulting"), T.services.testimonials)}
<section class="sec tint" id="consult"><div class="wrap consult">
  <div>
    <h2 class="h2">${T.services.formTitle}</h2>
    <p>${T.services.formText}</p>
    <dl class="mini">${T.services.mini.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
  </div>
  <form class="form" data-form="consulting" novalidate>
    <div class="grid2">
      <label>${T.f.name}<input name="name" autocomplete="name" required></label>
      <label>${T.services.role}<input name="role" autocomplete="organization-title"></label>
      <label>${T.services.company}<input name="company" autocomplete="organization"></label>
      <label>${T.services.teamSize}<select name="team_size"><option>${T.services.noTeam}</option><option>1-3</option><option>4-10</option><option>10+</option></select></label>
      <label>${T.f.email}<input name="email" type="email" autocomplete="email" required></label>
      <label>${T.f.phone}<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
    </div>
    <label>${T.services.area}<select name="topic">${services.map((x) => `<option>${esc(x.title)}</option>`).join("")}<option>${T.services.other}</option></select></label>
    <label>${T.services.challenge}<textarea name="message" rows="4"></textarea></label>
    <label>${T.services.start}<input name="start" placeholder="${T.services.startPh}"></label>
    ${formTail(T.services.send)}
  </form>
</div></section>`;
  return layout({ title: T.services.title, description: T.services.desc, path: "/services", body, s });
}

export function webdevPage(data) {
  const s = data.settings;
  const ws = data.webservices.slice().sort(byOrder);
  const projects = data.projects.filter((p) => p.is_visible !== false).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || byOrder(a, b));
  const [flag, ...rest] = projects;
  const projCard = (p, big) => `<article class="proj${big ? " proj-flag" : ""}">
    <div class="proj-shot">${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(T.web.shotAlt(p.title))}" loading="lazy">` : ""}</div>
    <div class="proj-body">
      ${big ? `<span class="flag">${T.web.flagship}</span>` : ""}
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.desc)}</p>
      <ul class="chips">${(p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      ${p.url ? `<a class="link-ext" href="${esc(p.url)}" rel="noopener" target="_blank">${T.web.visit} ${icons.ext}</a>` : `<span class="muted small">${T.web.internal}</span>`}
    </div>
  </article>`;
  const qa = T.web.qa;
  const body = `
<section class="phead web-head"><div class="wrap web-head-in">
  <div>
    <h1>${esc(s.webdev_title)}</h1>
    <p class="lead">${esc(s.webdev_sub)}</p>
    <div class="cta-row"><a class="btn btn-orange" href="#webform">${T.web.ctaQuote}</a><a class="btn btn-ghost" href="#projects">${T.web.ctaPortfolio}</a></div>
  </div>
  <div class="qa-card">
    <h2 class="h3">${T.web.qaTitle}</h2>
    <ul class="ticks">${qa.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>
  </div>
</div></section>
<section class="sec"><div class="wrap">
  <h2 class="h2">${T.web.build}</h2>
  <ul class="build">${ws.map((x) => `<li><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p></li>`).join("")}</ul>
</div></section>
<section class="sec tint" id="projects"><div class="wrap">
  <h2 class="h2">${T.web.portfolio}</h2>
  ${flag ? projCard(flag, true) : ""}
  <div class="proj-grid">${rest.map((p) => projCard(p, false)).join("")}</div>
</div></section>
<section class="sec"><div class="wrap">
  <h2 class="h2">${T.web.process}</h2>
  ${steps(T.web.steps, " steps6")}
</div></section>
${testimonialsBlock(data.testimonials.filter((t) => t.type === "webdev"), T.web.testimonials)}
<section class="sec tint"><div class="wrap faq-wrap">
  <div><h2 class="h2">${T.web.faq}</h2></div>
  ${faqList(data.faq.filter((f) => f.page === "webdev").sort(byOrder))}
</div></section>
<section class="sec" id="webform"><div class="wrap consult">
  <div>
    <h2 class="h2">${T.web.formTitle}</h2>
    <p>${T.web.formText}</p>
    <p><a class="btn btn-ghost" href="${waLink(s, T.web.waMsg)}" rel="noopener">${icons.wa} ${T.web.waCta}</a></p>
  </div>
  <form class="form" data-form="webdev" novalidate>
    <div class="grid2">
      <label>${T.f.name}<input name="name" autocomplete="name" required></label>
      <label>${T.f.phone}<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
      <label>${T.f.email}<input name="email" type="email" autocomplete="email"></label>
      <label>${T.web.bizName}<input name="company" autocomplete="organization"></label>
    </div>
    <label>${T.web.ptype}<select name="project_type">${T.web.ptypes.map((p) => `<option>${esc(p)}</option>`).join("")}</select></label>
    <label>${T.web.current}<input name="current_site" inputmode="url" placeholder="${T.web.optional}"></label>
    <label>${T.web.what}<textarea name="message" rows="4"></textarea></label>
    ${formTail(T.web.send)}
  </form>
</div></section>`;
  return layout({ title: T.web.short, description: s.webdev_sub, path: "/web-development", body, s, image: flag?.image_url });
}

export function blogPage(data) {
  const s = data.settings;
  const posts = data.posts.filter((p) => p.is_published !== false).sort((a, b) => (a.published_at < b.published_at ? 1 : -1));
  const cats = [...new Set(posts.map((p) => p.category).filter(Boolean))];
  const body = `
${pageHead(T.blog.title, T.blog.sub)}
<section class="sec"><div class="wrap">
  <div class="filters" role="group" aria-label="${T.blog.filterLabel}">
    <button type="button" class="chip-btn" aria-pressed="true" data-filter="">${T.courses.all}</button>
    ${cats.map((c) => `<button type="button" class="chip-btn" aria-pressed="false" data-filter="${esc(c)}">${esc(c)}</button>`).join("")}
  </div>
  <h2 class="sr">${T.blog.listTitle}</h2>
  <div class="posts" data-filter-list>${posts.map((p) => `<div data-level="${esc(p.category)}">${postCard(p)}</div>`).join("")}</div>
</div></section>
<section class="sec tint"><div class="wrap narrow">
  <form class="form form-inline" data-form="newsletter" novalidate>
    <h2 class="h3">${T.blog.nlTitle}</h2>
    <div class="inline"><label class="sr" for="nl-email">${T.f.email}</label><input id="nl-email" name="email" type="email" autocomplete="email" placeholder="${T.blog.nlPh}" required><button class="btn btn-orange" type="submit">${T.blog.nlBtn}</button></div>
    <label class="hp" aria-hidden="true">${T.f.hp}<input name="website" tabindex="-1" autocomplete="off"></label>
    <input type="hidden" name="lang" value="${L}">
    <input type="hidden" name="consent" value="on">
    <p class="form-msg" role="status" aria-live="polite"></p>
  </form>
</div></section>`;
  return layout({ title: T.blog.title, description: T.blog.desc, path: "/blog", body, s });
}

export function postPage(data, p) {
  const s = data.settings;
  const more = data.posts.filter((x) => x.is_published !== false && x.id !== p.id).sort((a, b) => (a.published_at < b.published_at ? 1 : -1)).slice(0, 3);
  const url = altUrl(L, "/blog/" + p.slug);
  const body = `
<article>
<section class="phead"><div class="wrap narrow">
  <nav class="crumbs" aria-label="${T.course.crumbs}"><a href="${u("/blog")}">${T.blog.title}</a>${p.category ? ` <span>${esc(p.category)}</span>` : ""}</nav>
  <h1>${esc(p.title)}</h1>
  <p class="lead">${esc(p.excerpt)}</p>
  <p class="muted"><time datetime="${esc(p.published_at)}">${fmtDate(p.published_at)}</time>, ${T.blog.author}${T.blog.langNote && p.i18n?.[L]?.content ? `<span class="tr-note">${T.blog.langNote}</span>` : ""}</p>
</div></section>
<section class="sec"><div class="wrap narrow">
  ${p.image_url ? `<img class="post-hero" src="${esc(p.image_url)}" alt="">` : ""}
  <div class="prose">${p.content || ""}</div>
  <div class="share"><span>${T.blog.shareLabel}</span>
    <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" rel="noopener" target="_blank">LinkedIn</a>
    <a href="https://wa.me/?text=${encodeURIComponent(p.title + " " + url)}" rel="noopener" target="_blank">WhatsApp</a>
    <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" rel="noopener" target="_blank">Facebook</a>
  </div>
</div></section>
</article>
${more.length ? `<section class="sec tint"><div class="wrap"><h2 class="h2">${T.blog.more}</h2><div class="posts">${more.map(postCard).join("")}</div></div></section>` : ""}`;
  return layout({
    title: p.title, description: p.excerpt, path: "/blog/" + p.slug, body, s, image: p.image_url,
    jsonld: { "@context": "https://schema.org", "@type": "Article", headline: p.title, datePublished: p.published_at, author: { "@type": "Person", name: T.blog.author }, inLanguage: L, publisher: { "@type": "Organization", name: "NGQA" } },
  });
}

export function contactPage(data, topic) {
  const s = data.settings;
  const body = `
${pageHead(T.contact.title, T.contact.sub)}
<section class="sec"><div class="wrap consult">
  <div class="contact-side">
    <dl class="mini">
      <div><dt>${T.contact.wa}</dt><dd><a href="${waLink(s)}" rel="noopener">${esc(s.phone)}</a></dd></div>
      <div><dt>${T.contact.email}</dt><dd><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></dd></div>
      <div><dt>${T.contact.location}</dt><dd>${esc(s.location)}</dd></div>
      <div><dt>${T.contact.hours}</dt><dd>${ltr(s.hours)}</dd></div>
      <div><dt>${T.contact.channels}</dt><dd>${esc(s.channels)}</dd></div>
    </dl>
    <a class="btn btn-wa" href="${waLink(s)}" rel="noopener">${icons.wa} ${T.contact.waBtn}</a>
  </div>
  ${contactForm({ topic })}
</div></section>`;
  return layout({ title: T.contact.title, description: T.contact.desc, path: "/contact", body, s });
}

export function accessibilityPage(data) {
  const s = data.settings;
  const coord = `<div class="card a11y-contact"><h2 class="h3">${T.a11y.coord}</h2><dl class="mini">
    <div><dt>${T.a11y.name}</dt><dd>${esc(s.a11y_name)}</dd></div>
    ${s.a11y_phone ? `<div><dt>${T.a11y.phone}</dt><dd><a href="tel:${esc(String(s.a11y_phone).replace(/[^\d+]/g, ""))}">${esc(s.a11y_phone)}</a></dd></div>` : ""}
    ${s.a11y_email ? `<div><dt>${T.a11y.email}</dt><dd><a href="mailto:${esc(s.a11y_email)}">${esc(s.a11y_email)}</a></dd></div>` : ""}
  </dl><p>${esc(T.a11y.invite(s.a11y_response || T.a11y.defResp))}</p></div>`;
  const body = `${pageHead(T.accessibility, s.a11y_updated ? T.a11y.updated(s.a11y_updated) : "")}
<section class="sec"><div class="wrap a11y"><div class="prose">${s.accessibility_html || ""}</div>${coord}</div></section>`;
  return layout({ title: T.accessibility, description: T.a11y.desc, path: "/accessibility", body, s });
}

export function testimonialsPage(data) {
  const s = data.settings;
  const list = visibleTestimonials(data.testimonials);
  const body = `${pageHead(T.tm.pageTitle, T.tm.pageSub)}<section class="sec"><div class="wrap">${list.length ? `<div class="quotes">${list.map(quoteHTML).join("")}</div>` : `<p class="empty">${T.tm.empty}</p>`}</div></section>`;
  return layout({ title: T.tm.pageTitle, description: T.tm.pageSub, path: "/testimonials", body, s });
}

// Public link Nitzan sends to people: submissions wait for approval in the admin.
export function recommendPage(data) {
  const s = data.settings;
  const body = `${pageHead(T.tm.formTitle, T.tm.formSub)}<section class="sec"><div class="wrap narrow">
  <form class="form" data-form="testimonial" data-endpoint="/api/testimonial" enctype="multipart/form-data" novalidate>
    <label>${T.tm.name}<input name="name" autocomplete="name" required maxlength="80"></label>
    <label>${T.tm.role}<input name="role" autocomplete="organization-title" maxlength="100"></label>
    <label>${T.tm.text}<textarea name="text" rows="7" required minlength="10" maxlength="2000"></textarea></label>
    <label>${T.tm.photo}<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"><small class="hint">${T.tm.photoHint}</small></label>
    <label class="hp" aria-hidden="true">${T.f.hp}<input name="website" tabindex="-1" autocomplete="off"></label>
    <input type="hidden" name="lang" value="${L}">
    <label class="chk"><input type="checkbox" name="consent" required> ${T.tm.consent}</label>
    <button class="btn btn-orange" type="submit">${T.tm.send}</button>
    <p class="form-msg" role="status" aria-live="polite"></p>
  </form></div></section>`;
  return layout({ title: T.tm.formTitle, path: "/recommend", body, s, noindex: true });
}

export function privacyPage(data) {
  const s = data.settings;
  const body = `${pageHead(T.privacy, "")}<section class="sec"><div class="wrap narrow prose">${s.privacy_html}</div></section>`;
  return layout({ title: T.privacy, path: "/privacy", body, s });
}

export function notFound(data) {
  const s = data.settings;
  const body = `<section class="phead nf"><div class="wrap narrow">
    <p class="nf-code" aria-hidden="true">404</p>
    <h1>${T.nf.title}</h1><p class="lead">${T.nf.text}</p>
    <div class="cta-row"><a class="btn btn-orange" href="${u("/")}">${T.nf.home}</a><a class="btn btn-ghost" href="${u("/courses")}">${T.nf.courses}</a></div>
  </div></section>`;
  return layout({ title: T.nf.title, path: "/404", body, s, noAlt: true });
}

export function sitemap(data) {
  const urls = ["/", "/about", "/courses", "/courses/schedule", "/services", "/web-development", "/blog", "/testimonials", "/contact", "/privacy", "/accessibility"]
    .concat(data.courses.filter((c) => c.is_visible !== false).map((c) => "/courses/" + c.slug))
    .concat(data.posts.filter((p) => p.is_published !== false).map((p) => "/blog/" + p.slug))
    .concat(upcomingBatches(data).map((b) => b.url));
  const entry = (p) => LANGS.map((l) => `<url><loc>${esc(altUrl(l, p))}</loc>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${esc(altUrl(x, p))}"/>`).join("")}</url>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.map(entry).join("")}</urlset>`;
}
