// Public endpoint for every site form: contact, registration, consulting, webdev, newsletter.
import { addLead, getSettings, env } from "../../lib/store.mjs";
import { FORM_ERRORS } from "../../lib/i18n.mjs";

const TYPES = { contact: "פנייה", registration: "הרשמה לקורס", consulting: "בקשת ייעוץ", webdev: "פיתוח אתר", newsletter: "הרשמה לניוזלטר" };
const MAX = 4000;

export async function handleLead(req, context) {
  if (req.method !== "POST") return Response.json({ error: "method" }, { status: 405 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: FORM_ERRORS.he.bad }, { status: 400 }); }
  const lang = FORM_ERRORS[body.lang] ? body.lang : "he";
  const E = FORM_ERRORS[lang];
  const type = TYPES[body.type] ? body.type : "contact";
  // Honeypot: bots fill the hidden "website" field. Pretend success.
  if (body.website) return Response.json({ ok: true });
  const clean = {};
  for (const [k, v] of Object.entries(body.fields || {})) {
    if (typeof v !== "string" || k === "website") continue;
    clean[k.slice(0, 40)] = v.trim().slice(0, MAX);
  }
  if (type === "newsletter") {
    if (!/^\S+@\S+\.\S+$/.test(clean.email || "")) return Response.json({ error: E.email }, { status: 400 });
  } else {
    if (!clean.name) return Response.json({ error: E.name }, { status: 400 });
    if (!clean.phone && !clean.email) return Response.json({ error: E.contact }, { status: 400 });
    if (clean.email && !/^\S+@\S+\.\S+$/.test(clean.email)) return Response.json({ error: E.email }, { status: 400 });
    if (!clean.consent) return Response.json({ error: E.consent }, { status: 400 });
  }
  delete clean.lang;
  const lead = await addLead({ type, type_label: TYPES[type], lang, page: String(body.page || "").slice(0, 200), fields: clean });
  const notify = sendEmail(lead).catch((e) => console.error("email failed", e));
  if (context?.waitUntil) context.waitUntil(notify); else await notify;
  return Response.json({ ok: true });
}

async function sendEmail(lead) {
  const key = env("RESEND_API_KEY");
  if (!key) return;
  const s = await getSettings();
  const to = s.notify_email || s.email;
  const rows = Object.entries(lead.fields).filter(([k]) => k !== "consent").map(([k, v]) => `<tr><td style="padding:4px 8px;color:#555">${k}</td><td style="padding:4px 8px">${String(v).replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]))}</td></tr>`).join("");
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: env("NOTIFY_FROM") || "NGQA <onboarding@resend.dev>",
      to: [to],
      reply_to: lead.fields.email || undefined,
      subject: `${lead.type_label} חדשה באתר${lead.lang && lead.lang !== "he" ? ` (${lead.lang.toUpperCase()})` : ""}: ${lead.fields.name || lead.fields.email || ""}`,
      html: `<div dir="rtl" style="font-family:Arial"><h2>${lead.type_label}</h2><table>${rows}</table><p>כל הפניות בממשק הניהול: https://www.ngqa.net/admin/</p></div>`,
    }),
  });
}

export default (req, context) => handleLead(req, context);

export const config = {
  path: "/api/lead",
  method: ["POST"],
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
