// Public testimonial form (the link Nitzan sends): stores a submission that waits for approval in the admin.
import { addSubmission, getSettings, store, env } from "../../lib/store.mjs";
import { FORM_ERRORS } from "../../lib/i18n.mjs";

const IMG = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX = 4 * 1024 * 1024;

export async function handleTestimonial(req, context) {
  const form = await req.formData().catch(() => null);
  const lang = ["en", "ru"].includes(form?.get("lang")) ? form.get("lang") : "he";
  const E = FORM_ERRORS[lang];
  const bad = (msg) => Response.json({ error: msg }, { status: 400 });
  if (!form) return bad(E.bad);
  // Honeypot: bots fill the hidden "website" field. Pretend success.
  if (form.get("website")) return Response.json({ ok: true });
  const str = (k, max) => String(form.get(k) || "").trim().slice(0, max);
  const name = str("name", 80), role = str("role", 100), text = str("text", 2000);
  if (name.length < 2) return bad(E.name);
  if (text.length < 10) return bad(E.text);
  if (!form.get("consent")) return bad(E.tmConsent);

  let photo_url = "";
  const file = form.get("photo");
  if (file && typeof file !== "string" && file.size > 0) {
    const ext = IMG[file.type];
    if (!ext || file.size > MAX) return bad(E.photo);
    const key = `tm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const s = await store("uploads");
    await s.set(key, await file.arrayBuffer(), { metadata: { type: file.type, name: "testimonial" } });
    photo_url = "/u/" + key;
  }

  const sub = await addSubmission({ name, role, text, photo_url, lang });
  const notify = sendEmail(sub).catch((e) => console.error("email failed", e));
  if (context?.waitUntil) context.waitUntil(notify); else await notify;
  return Response.json({ ok: true });
}

async function sendEmail(sub) {
  const key = env("RESEND_API_KEY");
  if (!key) return;
  const s = await getSettings();
  const to = s.notify_email || s.email;
  const e = (v) => String(v).replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: env("NOTIFY_FROM") || "NGQA <onboarding@resend.dev>",
      to: [to],
      subject: `[אתר NGQA] המלצה חדשה ממתינה לאישור: ${sub.name}`,
      html: `<div dir="rtl" style="font-family:Arial"><div style="background:#0B5D63;color:#fff;padding:10px 14px;border-radius:8px;font-weight:bold;margin-bottom:12px">📍 מקור: אתר NGQA – www.ngqa.net</div><h2>המלצה חדשה ממתינה לאישור</h2><p><strong>${e(sub.name)}</strong>${sub.role ? ` · ${e(sub.role)}` : ""}</p><p style="white-space:pre-wrap">${e(sub.text)}</p>${sub.photo_url ? "<p>צורפה תמונה.</p>" : ""}<p>לאישור ולקביעת הסדר: https://www.ngqa.net/admin/#c/testimonials</p></div>`,
    }),
  });
  if (!res.ok) console.error("resend error", res.status, await res.text());
}

export default (req, context) => handleTestimonial(req, context);

export const config = {
  path: "/api/testimonial",
  method: ["POST"],
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
