// Server-side rendering of all public pages (RTL Hebrew).
export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nl2p = (s) => String(s || "").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
const byOrder = (a, b) => (a.order ?? 999) - (b.order ?? 999);
const HE_MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
export const fmtDate = (d) => {
  if (!d) return "";
  const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
  return `${day} ב${HE_MONTHS[m - 1]} ${y}`;
};
const shortDate = (d) => { if (!d) return ""; const [y, m, day] = String(d).slice(0, 10).split("-"); return `${Number(day)}.${Number(m)}.${y.slice(2)}`; };
export const ltr = (s) => esc(s).replace(/(\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2})/g, '<span dir="ltr">$1</span>');
const dur = (d) => (/^\d+$/.test(String(d ?? "").trim()) ? `${d} שעות` : d);
const today = () => new Date().toISOString().slice(0, 10);
const VERSION = "1.1.2";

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
  { href: "/about", label: "אודות" },
  { href: "/courses", label: "קורסים", match: "/courses" },
  { href: "/courses/schedule", label: "לוח מחזורים" },
  { href: "/services", label: "ייעוץ לארגונים" },
  { href: "/web-development", label: "פיתוח אתרים" },
  { href: "/blog", label: "בלוג" },
];

export function layout({ title, rawTitle, description, path, body, s, image, jsonld }) {
  const fullTitle = rawTitle || (title ? `${title} | NGQA` : "NGQA | בדיקות תוכנה ופיתוח אתרים");
  const desc = description || s.hero_sub;
  const isActive = (n) => (n.match ? path === n.match || (path.startsWith(n.match + "/") && !path.startsWith("/courses/schedule")) : path === n.href || path.startsWith(n.href + "/"));
  const nav = NAV.map((n) => `<a href="${n.href}"${isActive(n) ? ' aria-current="page"' : ""}>${n.label}</a>`).join("");
  return `<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://www.ngqa.net${esc(path)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://www.ngqa.net${esc(image || "/img/og.png")}">
<meta property="og:locale" content="he_IL">
<meta name="theme-color" content="#121132">
<link rel="icon" href="/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans+Hebrew:wght@400;500;600;700&family=Secular+One&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/site.css?v=${VERSION}">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body>
<a class="skip" href="#main">דלג לתוכן</a>
<header class="hdr">
  <div class="wrap hdr-in">
    <a class="brand" href="/" aria-label="NGQA – דף הבית"><img src="/img/ngqa-logo.png" alt="NGQA" width="118" height="48"></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav" type="button"><span></span><span></span><span></span><span class="sr">תפריט</span></button>
    <nav id="nav" class="nav" aria-label="ניווט ראשי">${nav}<a class="btn btn-sm btn-orange" href="/contact">צור קשר</a></nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="ftr">
  <div class="wrap ftr-grid">
    <div class="ftr-brand">
      <img src="/img/ngqa-logo-dark.png" alt="NGQA – Software Testing Services" width="190" height="109" loading="lazy">
      <p>ייעוץ, הדרכה וקורסים בבדיקות תוכנה, ופיתוח אתרים ומערכות שנבדקים לעומק.</p>
    </div>
    <div>
      <h2>באתר</h2>
      <ul><li><a href="/about">אודות</a></li><li><a href="/courses">קורסים</a></li><li><a href="/courses/schedule">לוח מחזורים</a></li><li><a href="/services">ייעוץ לארגונים</a></li><li><a href="/web-development">פיתוח אתרים</a></li><li><a href="/blog">בלוג</a></li></ul>
    </div>
    <div>
      <h2>יצירת קשר</h2>
      <ul>
        <li><a href="${waLink(s)}" rel="noopener">WhatsApp ${esc(s.phone)}</a></li>
        <li><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></li>
        <li>${ltr(s.hours)}</li>
      </ul>
    </div>
    <div>
      <h2>עקבו אחרינו</h2>
      ${socialIcons(s)}
      <ul><li><a href="https://www.itcb.org.il" rel="noopener">ITCB – עמותת הבודקים</a></li></ul>
    </div>
  </div>
  <div class="wrap ftr-base">
    <span>© ${new Date().getFullYear()} NGQA. כל הזכויות שמורות.</span>
    <a href="/privacy">מדיניות פרטיות</a>
    <a href="/accessibility">הצהרת נגישות</a>
    <span class="ver">גרסה ${VERSION}</span>
  </div>
<a class="wa-float" href="${waLink(s)}" rel="noopener" aria-label="שיחה בוואטסאפ">${icons.wa}</a>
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
  if (sl && f && sl !== f) return `<span class="price"><del aria-label="מחיר מלא ${esc(f)}">${esc(f)}</del> <strong aria-label="מחיר מבצע ${esc(sl)}">${esc(sl)}</strong></span>`;
  if (sl || f) return `<span class="price"><strong>${esc(sl || f)}</strong></span>`;
  return "";
}
// A batch with its own price overrides the course price.
// (a batch whose full price equals the course's and has no sale of its own follows the course, so a course sale shows there too)
const batchPrice = (b) =>
  b.price_sale || (b.price_label && fmtPrice(b.price_label) !== fmtPrice(b.course.price_label))
    ? priceHTML(b.price_label || b.course.price_label, b.price_sale)
    : priceHTML(b.course.price_label, b.course.price_sale);

const levelClass = (l) => ({ "מתחיל": "lv1", "בינוני": "lv2", "מתקדם": "lv3" }[l] || "lv1");

function courseCard(c) {
  return `<a class="ccard" href="/courses/${esc(c.slug)}">
    <div class="ccard-img">${c.image_url ? `<img src="${esc(c.image_url)}" alt="" loading="lazy">` : `<span class="ccard-emoji">${esc(c.emoji || "🎓")}</span>`}</div>
    <div class="ccard-body">
      <div class="tags">${c.level ? `<span class="tag ${levelClass(c.level)}">${esc(c.level)}</span>` : ""}${c.is_certification_prep ? `<span class="tag cert">הכנה להסמכה</span>` : ""}</div>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.short_desc)}</p>
      <div class="ccard-meta"><span>${esc(dur(c.duration))}</span>${c.sessions_count ? `<span>${esc(c.sessions_count)} מפגשים</span>` : ""}${priceHTML(c.price_label, c.price_sale)}</div>
    </div>
  </a>`;
}

function seatsLeft(b) {
  return Math.max(0, Number(b.total_seats || 0) - Number(b.registered_count || 0));
}
function batchStatus(b) {
  const left = seatsLeft(b);
  if (b.status === "closed") return { cls: "closed", txt: "ההרשמה נסגרה" };
  if (b.status === "full" || left === 0) return { cls: "full", txt: "המחזור מלא" };
  if (left === 1) return { cls: "low", txt: "נותר מקום אחד" };
  if (left <= 3) return { cls: "low", txt: `נותרו ${left} מקומות` };
  return { cls: "open", txt: `${left} מקומות פנויים` };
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
const batchShareText = (b) => `${b.course.title}: מחזור חדש נפתח ב-${shortDate(b.start_date)}, ${b.days || ""} ${b.time || ""}`.trim();
function shareButton(path, text) {
  return `<button type="button" class="share-btn" data-share-path="${esc(path)}" data-share-text="${esc(text)}" aria-label="שיתוף">${icons.share}<span>שיתוף</span></button>`;
}

function scheduleTable(rows, { withCourse = true } = {}) {
  if (!rows.length) return `<div class="empty"><p>אין כרגע מחזורים פתוחים. רוצים לשמוע ראשונים על המחזור הבא?</p><a class="btn btn-ghost" href="/contact?topic=${encodeURIComponent("הרשמה לקורס")}">השאירו פרטים</a></div>`;
  return `<div class="sched">${rows
    .map((b) => {
      const st = batchStatus(b);
      const canReg = st.cls === "open" || st.cls === "low";
      return `<div class="sched-row">
        ${withCourse ? `<div class="sched-course"><a href="/courses/${esc(b.course.slug)}">${esc(b.course.title)}</a></div>` : ""}
        <div class="sched-date"><a href="${esc(b.url)}"><strong>${shortDate(b.start_date)}</strong></a>${b.end_date ? `<span>עד ${shortDate(b.end_date)}</span>` : ""}</div>
        <div class="sched-when"><span>${esc(b.days)}</span><span dir="ltr">${esc(b.time)}</span><span>${esc(b.location)}</span></div>
        <div class="sched-price">${batchPrice(b)}</div>
        <div class="sched-status"><span class="seat ${st.cls}">${st.txt}</span></div>
        <div class="sched-cta">${canReg ? `<a class="btn btn-sm" href="${esc(b.url)}#register">להרשמה</a>` : ""}${shareButton(b.url, batchShareText(b))}</div>
      </div>`;
    })
    .join("")}</div>`;
}

function faqList(items) {
  return `<div class="faq">${items
    .map((f) => `<details><summary>${esc(f.q)}</summary><div class="faq-a">${nl2p(f.a)}</div></details>`)
    .join("")}</div>`;
}

function testimonialsBlock(list, heading = "מה אומרים עלינו") {
  const items = list.filter((t) => t.is_visible !== false);
  if (!items.length) return "";
  return `<section class="sec"><div class="wrap">
    <h2 class="h2">${esc(heading)}</h2>
    <div class="quotes">${items
      .map(
        (t) => `<figure class="quote${String(t.text || "").length > 400 ? " long" : ""}">
        <blockquote>${nl2p(String(t.text || "").replace(/^\*(.+)\*\s*$/m, "$1"))}</blockquote>
        <figcaption><strong>${esc(t.author_name)}</strong><span>${esc([t.author_role, t.author_company].filter(Boolean).join(", "))}</span></figcaption>
      </figure>`
      )
      .join("")}</div>
  </div></section>`;
}

function clientsStrip(companies) {
  const list = companies.filter((c) => c.is_visible !== false).sort(byOrder);
  if (!list.length) return "";
  return `<section class="sec clients"><div class="wrap">
    <h2 class="h3">בין לקוחותיי ושותפיי המקצועיים</h2>
    <ul class="logos">${list
      .map((c) => {
        const inner = c.logo_url ? `<img src="${esc(c.logo_url)}" alt="${esc(c.name)}" loading="lazy">` : `<span>${esc(c.name)}</span>`;
        return `<li>${c.website_url ? `<a href="${esc(c.website_url)}" rel="noopener" title="${esc(c.name)}">${inner}</a>` : inner}</li>`;
      })
      .join("")}</ul>
  </div></section>`;
}

const TOPICS = ["הרשמה לקורס", "הדרכה אישית", "קורס לארגון", "ייעוץ לארגון", "פיתוח אתר או מערכת", "הרצאה או כנס", "שיתוף פעולה", "פנייה כללית"];

function contactForm({ topic = "", formName = "contact", title = "שלחו פנייה" } = {}) {
  return `<form class="form" data-form="${formName}" novalidate>
    <h2 class="h3">${esc(title)}</h2>
    <div class="grid2">
      <label>שם מלא<input name="name" autocomplete="name" required></label>
      <label>טלפון<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
      <label>דוא״ל<input name="email" type="email" autocomplete="email"></label>
      <label>חברה / ארגון<input name="company" autocomplete="organization"></label>
    </div>
    <label>נושא הפנייה<select name="topic">${TOPICS.map((t) => `<option${t === topic ? " selected" : ""}>${t}</option>`).join("")}</select></label>
    <label>הודעה<textarea name="message" rows="4"></textarea></label>
    ${formTail()}
  </form>`;
}
function formTail(btn = "שליחת הפנייה") {
  return `<label class="hp" aria-hidden="true">אתר<input name="website" tabindex="-1" autocomplete="off"></label>
    <label class="chk"><input type="checkbox" name="consent" required> קראתי ואני מאשר/ת את <a href="/privacy" target="_blank">מדיניות הפרטיות</a></label>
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
  const checks = ["הכנה להסמכות ISTQB®", "אוטומציה ו-AI בבדיקות", "ייעוץ QA לארגונים", "פיתוח אתרים ומערכות"];

  const body = `
<section class="hero"><div class="wrap hero-in">
  <div class="hero-copy">
    <h1>${esc(s.hero_title)}</h1>
    <p class="lead">${esc(s.hero_sub)}</p>
    <div class="cta-row">
      <a class="btn btn-orange" href="/courses">לקורסים</a>
      <a class="btn" href="/web-development">לבניית אתר</a>
      <a class="btn btn-ghost" href="/services">ייעוץ לארגונים</a>
    </div>
  </div>
  <div class="run" aria-label="השירותים של NGQA">
    <div class="run-bar"><i></i><i></i><i></i><span>ngqa.test.ts</span></div>
    <ol class="run-list">
      ${checks.map((c, i) => `<li style="--i:${i}"><span class="st">${icons.check}</span><span class="nm">${esc(c)}</span><span class="ms">${[412, 286, 351, 198][i]}ms</span></li>`).join("")}
    </ol>
    <div class="run-sum"><span class="pass">${checks.length} עברו</span><span>0 נכשלו</span></div>
  </div>
</div></section>

<section class="stats"><div class="wrap stats-in">
  ${(s.stats || []).map((x) => `<div><strong>${esc(x.value)}</strong><span>${esc(x.label)}</span></div>`).join("")}
</div></section>

<section class="sec intro"><div class="wrap intro-in">
  <h2 class="h2">ב-NGQA מלווים בודקי תוכנה, ארגונים וסטודנטים בדרך להצלחה</h2>
  <div><p>${esc(s.intro_text)}</p><a class="link" href="/about">עוד על NGQA ועליי</a></div>
</div></section>

<section class="sec tint"><div class="wrap">
  <div class="sec-head"><h2 class="h2">קורסים מובילים</h2><a class="link" href="/courses">לכל הקורסים</a></div>
  <div class="cgrid">${courses.slice(0, 4).map(courseCard).join("")}</div>
</div></section>

<section class="sec"><div class="wrap">
  <div class="sec-head"><h2 class="h2">המחזורים הקרובים</h2><a class="link" href="/courses/schedule">ללוח המלא</a></div>
  ${scheduleTable(upcomingBatches(data).slice(0, 4))}
</div></section>

<section class="sec split"><div class="wrap split-in">
  <div class="split-col">
    <h2 class="h2">ייעוץ QA לארגונים</h2>
    <ul class="svc">${services.map((x) => `<li><span class="ic" aria-hidden="true">${esc(x.icon)}</span><div><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p></div></li>`).join("")}</ul>
    <a class="btn btn-ghost" href="/services">לכל שירותי הייעוץ</a>
  </div>
  <div class="split-col web-teaser">
    <h2 class="h2">חדש: פיתוח אתרים ומערכות</h2>
    <p>${esc(s.webdev_sub)}</p>
    ${flagship ? `<a class="shot" href="/web-development#projects"><img src="${esc(flagship.image_url)}" alt="${esc(flagship.title)}" loading="lazy"><span>${esc(flagship.client || flagship.title)}</span></a>` : ""}
    <a class="btn" href="/web-development">לעמוד פיתוח האתרים</a>
  </div>
</div></section>

<section class="sec tint"><div class="wrap">
  <h2 class="h2">איך אנחנו עובדים</h2>
  <ol class="steps">
    <li><h3>אבחון</h3><p>שיחת היכרות לזיהוי הפערים, המטרות ונקודות הכניסה הנכונות.</p></li>
    <li><h3>תכנון</h3><p>תוכנית עבודה מותאמת אישית עם מטרות ברורות, ציוני דרך ולוח זמנים ריאלי.</p></li>
    <li><h3>ביצוע</h3><p>יישום הפרקטיקות, הדרכות חיות וסימולציות, עם משוב מיידי בכל שלב.</p></li>
    <li><h3>מסירה</h3><p>כל לקוח יוצא עם כלים, ביטחון ויכולת לפעול עצמאית בשטח.</p></li>
  </ol>
</div></section>

${testimonialsBlock(data.testimonials)}

${posts.length ? `<section class="sec tint"><div class="wrap">
  <div class="sec-head"><h2 class="h2">מאמרים אחרונים</h2><a class="link" href="/blog">לכל המאמרים</a></div>
  <div class="posts">${posts.map(postCard).join("")}</div>
</div></section>` : ""}

${clientsStrip(data.companies)}

<section class="sec"><div class="wrap faq-wrap">
  <div><h2 class="h2">שאלות נפוצות</h2><p>לא מצאתם תשובה? <a href="/contact">כתבו לנו</a> ונחזור אליכם.</p></div>
  ${faqList(data.faq.filter((f) => f.page === "home").sort(byOrder))}
</div></section>

${ctaBand(s)}`;
  return layout({
    title: "", path: "/", body, s,
    jsonld: { "@context": "https://schema.org", "@type": "ProfessionalService", name: "NGQA", url: "https://www.ngqa.net", email: s.email, telephone: s.phone, description: s.hero_sub, areaServed: "IL", sameAs: [s.linkedin, s.instagram, s.tiktok].filter(Boolean) },
  });
}

function ctaBand(s, { title = "בואו נדבר", text = "שיחת היכרות ראשונה ללא עלות. ספרו לנו מה אתם צריכים ונחזור אליכם תוך יום עסקים.", topic = "" } = {}) {
  return `<section class="band"><div class="wrap band-in">
    <div><h2>${esc(title)}</h2><p>${esc(text)}</p></div>
    <div class="cta-row">
      <a class="btn btn-orange" href="/contact${topic ? "?topic=" + encodeURIComponent(topic) : ""}">להשארת פרטים</a>
      <a class="btn btn-light" href="${waLink(s)}" rel="noopener">${icons.wa} וואטסאפ</a>
    </div>
  </div></section>`;
}

function postCard(p) {
  return `<a class="post" href="/blog/${esc(p.slug)}">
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
${pageHead("אודות NGQA", s.about_lead)}
<section class="sec"><div class="wrap${s.about_image ? " about" : ""}">
  <article class="prose prose-wide">${s.about_html}</article>
  ${s.about_image ? `<figure class="about-img"><img src="${esc(s.about_image)}" alt="${esc(s.about_image_alt || "ניצן גולדנברג, NGQA")}"></figure>` : ""}
</div></section>
<section class="sec tint"><div class="wrap">
  <h2 class="h2">תחנות מרכזיות בדרך</h2>
  <ol class="timeline">${(s.timeline || []).map((t) => `<li><span class="yr">${esc(t.year)}</span><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></li>`).join("")}</ol>
</div></section>
<section class="sec"><div class="wrap">
  <h2 class="h2">פעילות קהילתית</h2>
  <div class="comm">${(s.community || []).map((c) => `<div class="card"><h3>${esc(c.title)}</h3><p class="muted">${esc(c.sub)}</p><p>${esc(c.text)}</p></div>`).join("")}</div>
</div></section>
${ctaBand(s, { text: "שיחת ייעוץ ראשונה ללא עלות. נבחן יחד איך אפשר לעזור לך." })}`;
  return layout({ title: "אודות", description: s.about_lead, path: "/about", body, s });
}

export function coursesPage(data) {
  const s = data.settings;
  const courses = data.courses.filter((c) => c.is_visible !== false).sort(byOrder);
  const levels = [...new Set(courses.map((c) => c.level).filter(Boolean))];
  const body = `
${pageHead("קורסים והדרכות", "הדרכות אישיות וקבוצתיות בבדיקות תוכנה, אוטומציה, AI והכנה להסמכות ISTQB®. במתכונת מקוונת ופרונטלית.")}
<section class="sec"><div class="wrap">
  <div class="filters" role="group" aria-label="סינון לפי רמה">
    <button type="button" class="chip-btn" aria-pressed="true" data-filter="">הכל</button>
    ${levels.map((l) => `<button type="button" class="chip-btn" aria-pressed="false" data-filter="${esc(l)}">${esc(l)}</button>`).join("")}
    <button type="button" class="chip-btn" aria-pressed="false" data-filter="cert">הכנה להסמכה</button>
  </div>
  <h2 class="sr">רשימת הקורסים</h2>
  <div class="cgrid" data-filter-list>${courses.map((c) => `<div data-level="${esc(c.level)}" data-cert="${c.is_certification_prep ? 1 : 0}">${courseCard(c)}</div>`).join("")}</div>
</div></section>
<section class="sec tint"><div class="wrap org">
  <div><h2 class="h2">קורס לארגון שלך</h2><p>הדרכות פנים-ארגוניות לקבוצות של 7 משתתפים ומעלה, בתכנים ובתאריכים שמתאימים לצוות. אנחנו מגיעים אליכם או נפגשים בזום.</p></div>
  <div class="cta-row"><a class="btn btn-orange" href="/contact?topic=${encodeURIComponent("קורס לארגון")}">להזמנת הדרכה לארגון</a><a class="btn btn-ghost" href="/courses/schedule">ללוח המחזורים</a></div>
</div></section>`;
  return layout({ title: "קורסים", description: "קורסים בבדיקות תוכנה, ISTQB, אוטומציה ו-AI", path: "/courses", body, s });
}

export function schedulePage(data) {
  const s = data.settings;
  const body = `
${pageHead("לוח מחזורים", "כל המחזורים הפתוחים להרשמה. בחרו מחזור, בדקו כמה מקומות נשארו והירשמו.")}
<section class="sec"><div class="wrap">${scheduleTable(upcomingBatches(data))}</div></section>
<section class="sec tint"><div class="wrap org">
  <div><h2 class="h2">לא מצאתם תאריך שמתאים?</h2><p>נבנה עבורכם מחזור פרטי בתאריכים שנוחים לכם, לקבוצות של 7 משתתפים ומעלה, או הדרכה אישית אחד על אחד.</p></div>
  <div class="cta-row"><a class="btn btn-orange" href="/contact?topic=${encodeURIComponent("קורס לארגון")}">מחזור לארגון</a><a class="btn btn-ghost" href="/contact?topic=${encodeURIComponent("הדרכה אישית")}">הדרכה אישית</a></div>
</div></section>`;
  return layout({ title: "לוח מחזורים", description: "מחזורים פתוחים להרשמה לקורסי NGQA", path: "/courses/schedule", body, s });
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
  const facts = [
    ["רמה", c.level], ["היקף", dur(c.duration)], ["מפגשים", c.sessions_count && `${c.sessions_count} מפגשים של ${c.session_duration || ""}`],
    ["מתכונת", c.mode], ["הסמכה", c.is_certification_prep ? c.certification_name : ""], ["מחיר", (c.price_label || c.price_sale) && { html: priceHTML(c.price_label, c.price_sale) }],
  ].filter(([, v]) => v);
  const body = `
<section class="phead course-head"><div class="wrap course-head-in">
  <div>
    <nav class="crumbs" aria-label="פירורי לחם"><a href="/courses">קורסים</a>${batch ? ` <a href="${esc(coursePath)}">${esc(c.title)}</a>` : ""}</nav>
    <h1>${esc(c.title)}</h1>
    ${batch ? `<div class="batch-banner"><strong>מחזור ${batch.start_date < today() ? "שהתחיל" : "שנפתח"} ב-${fmtDate(batch.start_date)}</strong><span>${esc(batch.days)} <span dir="ltr">${esc(batch.time)}</span>, ${esc(batch.location)}</span>${cur ? `<span class="seat ${batchStatus(cur).cls}">${batchStatus(cur).txt}</span>${batchPrice(cur)}` : `<span class="seat closed">ההרשמה למחזור הזה סגורה</span>`}</div>` : `<p class="lead">${esc(c.short_desc)}</p>`}
    <div class="cta-row"><a class="btn btn-orange" href="#register">להרשמה</a><a class="btn btn-ghost" href="${waLink(s, "היי, אשמח לפרטים על " + c.title + (batch ? " (מחזור " + shortDate(batch.start_date) + ")" : ""))}" rel="noopener">${icons.wa} שאלה בוואטסאפ</a>${batch && cur ? shareButton(cur.url, batchShareText(cur)) : shareButton(coursePath, c.title)}</div>
  </div>
  ${c.image_url ? `<img class="course-img" src="${esc(c.image_url)}" alt="">` : ""}
</div></section>
<section class="sec"><div class="wrap course">
  <div class="prose">
    <h2>על הקורס</h2>${nl2p(c.description)}
    ${c.target_audience ? `<h2>למי הקורס מיועד</h2>${nl2p(c.target_audience)}` : ""}
    ${c.objectives?.length ? `<h2>מה תלמדו</h2><ul class="ticks">${c.objectives.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>` : ""}
    ${c.topics?.length ? `<h2>נושאי הקורס</h2><ol class="topics">${c.topics.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : ""}
    ${c.prerequisites ? `<h2>דרישות קדם</h2>${nl2p(c.prerequisites)}` : ""}
  </div>
  <aside class="facts card"><h2 class="h3">פרטי הקורס</h2><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v.html || esc(v)}</dd></div>`).join("")}</dl></aside>
</div></section>
<section class="sec tint"><div class="wrap">
  <h2 class="h2">מחזורים קרובים</h2>
  ${scheduleTable(batches, { withCourse: false })}
</div></section>
${c.faq?.length ? `<section class="sec"><div class="wrap faq-wrap"><div><h2 class="h2">שאלות על הקורס</h2></div>${faqList(c.faq)}</div></section>` : ""}
<section class="sec tint" id="register"><div class="wrap narrow">
  <form class="form" data-form="registration" novalidate>
    <h2 class="h3">הרשמה: ${esc(c.title)}</h2>
    <input type="hidden" name="course" value="${esc(c.title)}">
    <input type="hidden" name="course_id" value="${esc(c.id)}">
    ${regBatches.length ? `<label>מחזור<select name="batch_id">${regBatches.map((b) => `<option value="${esc(b.id)}"${b.id === selectedBatch ? " selected" : ""}>${shortDate(b.start_date)}, ${esc(b.days)} ${esc(b.time)} (${esc(b.location)})</option>`).join("")}<option value="">מחזור אחר / עדכנו אותי על הבא</option></select></label>` : `<p class="muted">אין כרגע מחזור פתוח לקורס הזה. השאירו פרטים ונעדכן אתכם כשייפתח.</p>`}
    <div class="grid2">
      <label>שם מלא<input name="name" autocomplete="name" required></label>
      <label>טלפון<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
      <label>דוא״ל<input name="email" type="email" autocomplete="email" required></label>
      <label>חברה / ארגון (לא חובה)<input name="company" autocomplete="organization"></label>
    </div>
    <label>הערות<textarea name="message" rows="3"></textarea></label>
    ${formTail("שליחת בקשת הרשמה")}
    <p class="muted small">אחרי שליחת הבקשה נחזור אליכם לאישור ההרשמה ולפרטי התשלום.</p>
  </form>
</div></section>`;
  const batchDesc = batch ? `מחזור ב-${fmtDate(batch.start_date)}, ${batch.days || ""} ${batch.time || ""}, ${batch.location || ""}. ` : "";
  return layout({
    rawTitle: batch ? `${seoTitle} | מחזור ${shortDate(batch.start_date)} | NGQA` : c.seo_title ? `${c.seo_title} | NGQA` : "",
    title: c.title,
    description: (batchDesc + (seoDesc || "")).trim(),
    path: batch && cur ? cur.url : coursePath,
    body, s, image: seoImage,
    jsonld: {
      "@context": "https://schema.org", "@type": "Course", name: c.title, description: seoDesc,
      provider: { "@type": "Organization", name: "NGQA", sameAs: "https://www.ngqa.net" }, inLanguage: "he",
      hasCourseInstance: batches.map((b) => ({ "@type": "CourseInstance", startDate: b.start_date, endDate: b.end_date || undefined, courseMode: b.is_online ? "online" : "onsite", location: b.location || undefined })),
    },
  });
}

export function servicesPage(data) {
  const s = data.settings;
  const services = data.services.slice().sort(byOrder);
  const body = `
${pageHead("ייעוץ QA לארגונים", "מבניית אסטרטגיית בדיקות ועד להקמת מחלקת QA מאפס. ליווי צמוד בכל שלב.", `<div class="cta-row"><a class="btn btn-orange" href="#consult">לבקשת שיחת ייעוץ</a><a class="btn btn-ghost" href="/courses">קורסים לארגון</a></div>`)}
<section class="sec"><div class="wrap">
  <h2 class="h2">תחומי הייעוץ</h2>
  <ul class="svc svc-grid">${services.map((x) => `<li><span class="ic" aria-hidden="true">${esc(x.icon)}</span><div><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p></div></li>`).join("")}</ul>
</div></section>
<section class="sec tint"><div class="wrap">
  <h2 class="h2">איך עובד תהליך הייעוץ</h2>
  <ol class="steps">
    <li><h3>שיחת היכרות</h3><p>הבנת הצרכים, האתגרים והמטרות של הארגון.</p></li>
    <li><h3>תוכנית עבודה</h3><p>בניית תוכנית ייעוץ מותאמת עם יעדים ברורים.</p></li>
    <li><h3>ביצוע הייעוץ</h3><p>ליווי שוטף, ישיבות, כלים ומסמכים מקצועיים.</p></li>
    <li><h3>תוצרים ומדידה</h3><p>מסירת תוצרים, מדידת הצלחה וליווי עד לעצמאות מלאה.</p></li>
  </ol>
</div></section>
<section class="sec"><div class="wrap">
  <h2 class="h2">עם מי אנחנו עובדים</h2>
  <div class="comm">
    <div class="card"><h3>חברות הייטק</h3><p>סטארטאפים וחברות בוגרות המעוניינות לשפר תהליכי QA.</p></div>
    <div class="card"><h3>פיננסים ופינטק</h3><p>ארגונים הדורשים בדיקות מחמירות בסביבה רגולטורית.</p></div>
    <div class="card"><h3>תעשייה וביטחון</h3><p>חברות עם דרישות איכות ובטיחות גבוהות.</p></div>
  </div>
</div></section>
${testimonialsBlock(data.testimonials.filter((t) => t.type === "consulting"), "מה אומרים לקוחות הייעוץ")}
<section class="sec tint" id="consult"><div class="wrap consult">
  <div>
    <h2 class="h2">בקשת ייעוץ</h2>
    <p>שיחת ייעוץ ראשונה ללא עלות. ספרו לנו על האתגר ונחזור עם הצעה.</p>
    <dl class="mini"><div><dt>זמן תגובה</dt><dd>עד 24 שעות</dd></div><div><dt>שיחה ראשונה</dt><dd>ללא עלות</dd></div><div><dt>אופן הייעוץ</dt><dd>Zoom, פרונטלי או טלפון</dd></div></dl>
  </div>
  <form class="form" data-form="consulting" novalidate>
    <div class="grid2">
      <label>שם מלא<input name="name" autocomplete="name" required></label>
      <label>תפקיד<input name="role" autocomplete="organization-title"></label>
      <label>חברה<input name="company" autocomplete="organization"></label>
      <label>גודל צוות QA<select name="team_size"><option>אין צוות QA</option><option>1-3</option><option>4-10</option><option>10+</option></select></label>
      <label>דוא״ל<input name="email" type="email" autocomplete="email" required></label>
      <label>טלפון<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
    </div>
    <label>תחום הייעוץ<select name="topic">${services.map((x) => `<option>${esc(x.title)}</option>`).join("")}<option>אחר</option></select></label>
    <label>ספרו על האתגר או הצורך<textarea name="message" rows="4"></textarea></label>
    <label>מועד רצוי להתחלה<input name="start" placeholder="למשל: בחודש הקרוב"></label>
    ${formTail("שליחת בקשת ייעוץ")}
  </form>
</div></section>`;
  return layout({ title: "ייעוץ QA לארגונים", description: "ייעוץ בדיקות תוכנה לארגונים: אסטרטגיה, הקמת מחלקת QA, אוטומציה ו-AI", path: "/services", body, s });
}

export function webdevPage(data) {
  const s = data.settings;
  const ws = data.webservices.slice().sort(byOrder);
  const projects = data.projects.filter((p) => p.is_visible !== false).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || byOrder(a, b));
  const [flag, ...rest] = projects;
  const projCard = (p, big) => `<article class="proj${big ? " proj-flag" : ""}">
    <div class="proj-shot">${p.image_url ? `<img src="${esc(p.image_url)}" alt="צילום מסך: ${esc(p.title)}" loading="lazy">` : ""}</div>
    <div class="proj-body">
      ${big ? `<span class="flag">פרויקט הדגל</span>` : ""}
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.desc)}</p>
      <ul class="chips">${(p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      ${p.url ? `<a class="link-ext" href="${esc(p.url)}" rel="noopener" target="_blank">לצפייה באתר ${icons.ext}</a>` : `<span class="muted small">מערכת פנימית עם כניסה מאובטחת</span>`}
    </div>
  </article>`;
  const qa = ["כל הכפתורים, הטפסים והקישורים עובדים", "תצוגה נכונה במחשב, בטאבלט ובנייד", "טעינה מהירה וביצועים טובים", "נגישות וקריאות", "התאמה למנועי חיפוש (SEO)", "אבטחה, גיבויים ו-SSL"];
  const body = `
<section class="phead web-head"><div class="wrap web-head-in">
  <div>
    <h1>${esc(s.webdev_title)}</h1>
    <p class="lead">${esc(s.webdev_sub)}</p>
    <div class="cta-row"><a class="btn btn-orange" href="#webform">לבקשת הצעת מחיר</a><a class="btn btn-ghost" href="#projects">לתיק העבודות</a></div>
  </div>
  <div class="qa-card">
    <h2 class="h3">לפני שהאתר עולה לאוויר, הוא עובר:</h2>
    <ul class="ticks">${qa.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>
  </div>
</div></section>
<section class="sec"><div class="wrap">
  <h2 class="h2">מה אני בונה</h2>
  <ul class="build">${ws.map((x) => `<li><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p></li>`).join("")}</ul>
</div></section>
<section class="sec tint" id="projects"><div class="wrap">
  <h2 class="h2">תיק עבודות</h2>
  ${flag ? projCard(flag, true) : ""}
  <div class="proj-grid">${rest.map((p) => projCard(p, false)).join("")}</div>
</div></section>
<section class="sec"><div class="wrap">
  <h2 class="h2">איך נבנה האתר שלכם</h2>
  <ol class="steps steps6">
    <li><h3>אפיון</h3><p>שיחה על העסק, הקהל והמטרות, ורשימה מסודרת של מה האתר צריך לעשות.</p></li>
    <li><h3>עיצוב</h3><p>עיצוב שמתאים למותג שלכם, במחשב ובנייד, עם הערות שלכם עד שזה מדויק.</p></li>
    <li><h3>פיתוח</h3><p>בנייה בטכנולוגיות מודרניות, עם ממשק ניהול לעדכון תכנים לפי הצורך.</p></li>
    <li><h3>בדיקות</h3><p>בדיקות פונקציונליות, תצוגה, ביצועים ונגישות, כמו שבודק תוכנה יודע לעשות.</p></li>
    <li><h3>עלייה לאוויר</h3><p>חיבור הדומיין, SSL, אנליטיקס והגשה למנועי החיפוש.</p></li>
    <li><h3>ליווי</h3><p>עדכונים, שיפורים ותוספות גם אחרי שהאתר באוויר.</p></li>
  </ol>
</div></section>
${testimonialsBlock(data.testimonials.filter((t) => t.type === "webdev"), "מה אומרים לקוחות")}
<section class="sec tint"><div class="wrap faq-wrap">
  <div><h2 class="h2">שאלות נפוצות על בניית אתר</h2></div>
  ${faqList(data.faq.filter((f) => f.page === "webdev").sort(byOrder))}
</div></section>
<section class="sec" id="webform"><div class="wrap consult">
  <div>
    <h2 class="h2">ספרו לי על האתר שאתם צריכים</h2>
    <p>כמה פרטים על העסק ועל מה שאתם מחפשים, ואחזור אליכם עם רעיונות והצעת מחיר.</p>
    <p><a class="btn btn-ghost" href="${waLink(s, "היי ניצן, אשמח לשמוע על בניית אתר")}" rel="noopener">${icons.wa} או כתבו לי בוואטסאפ</a></p>
  </div>
  <form class="form" data-form="webdev" novalidate>
    <div class="grid2">
      <label>שם מלא<input name="name" autocomplete="name" required></label>
      <label>טלפון<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
      <label>דוא״ל<input name="email" type="email" autocomplete="email"></label>
      <label>שם העסק<input name="company" autocomplete="organization"></label>
    </div>
    <label>סוג הפרויקט<select name="project_type"><option>אתר תדמית</option><option>אתר קורסים ולמידה</option><option>מערכת ניהול / דשבורד</option><option>חנות או הזמנות אונליין</option><option>שדרוג אתר קיים</option><option>משהו אחר</option></select></label>
    <label>יש לכם כבר אתר? (כתובת)<input name="current_site" inputmode="url" placeholder="לא חובה"></label>
    <label>ספרו בקצרה מה האתר צריך לעשות<textarea name="message" rows="4"></textarea></label>
    ${formTail("שליחת הבקשה")}
  </form>
</div></section>`;
  return layout({ title: "פיתוח אתרים ומערכות", description: s.webdev_sub, path: "/web-development", body, s, image: flag?.image_url });
}

export function blogPage(data) {
  const s = data.settings;
  const posts = data.posts.filter((p) => p.is_published !== false).sort((a, b) => (a.published_at < b.published_at ? 1 : -1));
  const cats = [...new Set(posts.map((p) => p.category).filter(Boolean))];
  const body = `
${pageHead("בלוג", "מדריכים, ניתוחים ועדכונים מעולם בדיקות התוכנה, האוטומציה וה-AI.")}
<section class="sec"><div class="wrap">
  <div class="filters" role="group" aria-label="סינון לפי נושא">
    <button type="button" class="chip-btn" aria-pressed="true" data-filter="">הכל</button>
    ${cats.map((c) => `<button type="button" class="chip-btn" aria-pressed="false" data-filter="${esc(c)}">${esc(c)}</button>`).join("")}
  </div>
  <h2 class="sr">כל המאמרים</h2>
  <div class="posts" data-filter-list>${posts.map((p) => `<div data-level="${esc(p.category)}">${postCard(p)}</div>`).join("")}</div>
</div></section>
<section class="sec tint"><div class="wrap narrow">
  <form class="form form-inline" data-form="newsletter" novalidate>
    <h2 class="h3">רוצים לקבל מאמרים חדשים למייל?</h2>
    <div class="inline"><label class="sr" for="nl-email">דוא״ל</label><input id="nl-email" name="email" type="email" autocomplete="email" placeholder="כתובת דוא״ל" required><button class="btn btn-orange" type="submit">הרשמה</button></div>
    <label class="hp" aria-hidden="true">אתר<input name="website" tabindex="-1" autocomplete="off"></label>
    <input type="hidden" name="consent" value="on">
    <p class="form-msg" role="status" aria-live="polite"></p>
  </form>
</div></section>`;
  return layout({ title: "בלוג", description: "מאמרים מקצועיים על בדיקות תוכנה, אוטומציה ו-AI", path: "/blog", body, s });
}

export function postPage(data, p) {
  const s = data.settings;
  const more = data.posts.filter((x) => x.is_published !== false && x.id !== p.id).sort((a, b) => (a.published_at < b.published_at ? 1 : -1)).slice(0, 3);
  const url = "https://www.ngqa.net/blog/" + p.slug;
  const body = `
<article>
<section class="phead"><div class="wrap narrow">
  <nav class="crumbs" aria-label="פירורי לחם"><a href="/blog">בלוג</a>${p.category ? ` <span>${esc(p.category)}</span>` : ""}</nav>
  <h1>${esc(p.title)}</h1>
  <p class="lead">${esc(p.excerpt)}</p>
  <p class="muted"><time datetime="${esc(p.published_at)}">${fmtDate(p.published_at)}</time>, ניצן גולדנברג</p>
</div></section>
<section class="sec"><div class="wrap narrow">
  ${p.image_url ? `<img class="post-hero" src="${esc(p.image_url)}" alt="">` : ""}
  <div class="prose">${p.content || ""}</div>
  <div class="share"><span>שיתוף:</span>
    <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" rel="noopener" target="_blank">LinkedIn</a>
    <a href="https://wa.me/?text=${encodeURIComponent(p.title + " " + url)}" rel="noopener" target="_blank">WhatsApp</a>
    <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" rel="noopener" target="_blank">Facebook</a>
  </div>
</div></section>
</article>
${more.length ? `<section class="sec tint"><div class="wrap"><h2 class="h2">עוד מאמרים</h2><div class="posts">${more.map(postCard).join("")}</div></div></section>` : ""}`;
  return layout({
    title: p.title, description: p.excerpt, path: "/blog/" + p.slug, body, s, image: p.image_url,
    jsonld: { "@context": "https://schema.org", "@type": "Article", headline: p.title, datePublished: p.published_at, author: { "@type": "Person", name: "ניצן גולדנברג" }, publisher: { "@type": "Organization", name: "NGQA" } },
  });
}

export function contactPage(data, topic) {
  const s = data.settings;
  const body = `
${pageHead("יצירת קשר", "שיחת היכרות ראשונה ללא עלות. נחזור אליכם תוך יום עסקים.")}
<section class="sec"><div class="wrap consult">
  <div class="contact-side">
    <dl class="mini">
      <div><dt>וואטסאפ וטלפון</dt><dd><a href="${waLink(s)}" rel="noopener">${esc(s.phone)}</a></dd></div>
      <div><dt>דוא״ל</dt><dd><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></dd></div>
      <div><dt>מיקום</dt><dd>${esc(s.location)}</dd></div>
      <div><dt>שעות פעילות</dt><dd>${ltr(s.hours)}</dd></div>
      <div><dt>אמצעי תקשורת</dt><dd>${esc(s.channels)}</dd></div>
    </dl>
    <a class="btn btn-wa" href="${waLink(s)}" rel="noopener">${icons.wa} פתיחת שיחה בוואטסאפ</a>
  </div>
  ${contactForm({ topic })}
</div></section>`;
  return layout({ title: "יצירת קשר", description: "צרו קשר עם NGQA: קורסים, ייעוץ ופיתוח אתרים", path: "/contact", body, s });
}

export function accessibilityPage(data) {
  const s = data.settings;
  const coord = `<div class="card a11y-contact"><h2 class="h3">רכז הנגישות</h2><dl class="mini">
    <div><dt>שם</dt><dd>${esc(s.a11y_name)}</dd></div>
    ${s.a11y_phone ? `<div><dt>טלפון</dt><dd><a href="tel:${esc(String(s.a11y_phone).replace(/[^\d+]/g, ""))}">${esc(s.a11y_phone)}</a></dd></div>` : ""}
    ${s.a11y_email ? `<div><dt>דוא״ל</dt><dd><a href="mailto:${esc(s.a11y_email)}">${esc(s.a11y_email)}</a></dd></div>` : ""}
  </dl><p>נשמח לקבל כל פנייה, הערה או הצעה לשיפור. נשתדל להשיב תוך ${esc(s.a11y_response || "5 ימי עסקים")}.</p></div>`;
  const body = `${pageHead("הצהרת נגישות", s.a11y_updated ? `עודכנה לאחרונה: ${s.a11y_updated}` : "")}
<section class="sec"><div class="wrap a11y"><div class="prose">${s.accessibility_html || ""}</div>${coord}</div></section>`;
  return layout({ title: "הצהרת נגישות", description: "הצהרת הנגישות של אתר NGQA: התאמות הנגישות שבוצעו, דרכי שימוש ופרטי רכז הנגישות", path: "/accessibility", body, s });
}

export function privacyPage(data) {
  const s = data.settings;
  const body = `${pageHead("מדיניות פרטיות", "")}<section class="sec"><div class="wrap narrow prose">${s.privacy_html}</div></section>`;
  return layout({ title: "מדיניות פרטיות", path: "/privacy", body, s });
}

export function notFound(data) {
  const s = data.settings;
  const body = `<section class="phead nf"><div class="wrap narrow">
    <div class="run run-fail"><ol class="run-list"><li class="fail"><span class="st">✕</span><span class="nm">GET ${"העמוד המבוקש"}</span><span class="ms">404</span></li></ol></div>
    <h1>העמוד לא נמצא</h1><p class="lead">ייתכן שהכתובת השתנתה. אפשר לחזור לדף הבית או לעבור לקורסים.</p>
    <div class="cta-row"><a class="btn btn-orange" href="/">לדף הבית</a><a class="btn btn-ghost" href="/courses">לקורסים</a></div>
  </div></section>`;
  return layout({ title: "העמוד לא נמצא", path: "/404", body, s });
}

export function sitemap(data) {
  const urls = ["/", "/about", "/courses", "/courses/schedule", "/services", "/web-development", "/blog", "/contact", "/privacy", "/accessibility"]
    .concat(data.courses.filter((c) => c.is_visible !== false).map((c) => "/courses/" + c.slug))
    .concat(data.posts.filter((p) => p.is_published !== false).map((p) => "/blog/" + p.slug))
    .concat(upcomingBatches(data).map((b) => b.url));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>https://www.ngqa.net${esc(u)}</loc></url>`).join("")}</urlset>`;
}
