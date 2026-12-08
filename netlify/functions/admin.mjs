// Admin API: login, content CRUD, settings, image uploads, leads.
import { checkPassword, sessionCookie, clearCookie, isAdmin } from "../../lib/auth.mjs";
import { COLLECTIONS, getAll, saveCollection, saveSettings, getSettings, getCollection, listLeads, updateLead, deleteLead, listSubmissions, getSubmission, deleteSubmission, store, env } from "../../lib/store.mjs";
import { SCHEMA, SETTINGS_SCHEMA } from "../../lib/schema.mjs";
import { TRANSLATABLE } from "../../lib/i18n.mjs";
import { listClients, addClient, updateClient, deleteClient, clientFeatures } from "../../lib/console.mjs";

const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { "cache-control": "no-store", ...headers } });
const IMG_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/svg+xml": "svg" };

async function purge() {
  if (process.env.NGQA_LOCAL_STORE) return;
  try {
    const { purgeCache } = await import("@netlify/functions");
    await purgeCache({ tags: ["pages"] });
  } catch (e) { console.error("purge failed", e); }
}

function validItems(name, items) {
  if (!Array.isArray(items)) return "הנתונים לא תקינים";
  const schema = SCHEMA[name];
  for (const it of items) {
    if (!it || typeof it !== "object" || !it.id) return "לכל פריט חייב להיות מזהה";
    for (const f of schema.fields) if (f.required && (it[f.key] === undefined || it[f.key] === "")) return `חסר שדה חובה: ${f.label}`;
    if ("slug" in it && !/^[a-z0-9-]+$/.test(it.slug || "")) return `כתובת (slug) לא תקינה: "${it.slug}". מותר רק אותיות באנגלית קטנות, ספרות ומקפים.`;
  }
  if (items.some((it) => "slug" in it) && new Set(items.map((i) => i.slug)).size !== items.length) return "יש שני פריטים עם אותה כתובת (slug)";
  return null;
}

export async function handleAdmin(req) {
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/api\/admin\/?/, "");
  const method = req.method;

  if (route === "login" && method === "POST") {
    if (!env("ADMIN_PASSWORD")) return json({ error: "לא הוגדרה סיסמת ניהול (ADMIN_PASSWORD) בהגדרות האתר ב-Netlify." }, 500);
    const { password } = await req.json().catch(() => ({}));
    if (!checkPassword(password)) return json({ error: "סיסמה שגויה" }, 401);
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(req) });
  }
  if (route === "logout") return json({ ok: true }, 200, { "set-cookie": clearCookie() });
  if (!isAdmin(req)) return json({ error: "צריך להתחבר מחדש" }, 401);

  if (route === "me") return json({ ok: true });
  if (route === "schema") return json({ collections: SCHEMA, settings: SETTINGS_SCHEMA, translatable: TRANSLATABLE });
  if (route === "data" && method === "GET") return json(await getAll());

  let m;
  if ((m = route.match(/^collection\/([a-z]+)$/)) && method === "PUT") {
    const name = m[1];
    if (!COLLECTIONS.includes(name)) return json({ error: "אוסף לא מוכר" }, 404);
    const { items } = await req.json();
    const err = validItems(name, items);
    if (err) return json({ error: err }, 400);
    // Remember previous URLs so old links (shared posts, Google) redirect to the new one.
    if (name === "courses" || name === "posts") {
      const prev = Object.fromEntries((await getCollection(name)).map((x) => [x.id, x]));
      for (const it of items) {
        const before = prev[it.id];
        const olds = new Set([...(before?.old_slugs || []), ...(it.old_slugs || [])]);
        if (before && before.slug && before.slug !== it.slug) olds.add(before.slug);
        olds.delete(it.slug);
        it.old_slugs = [...olds];
      }
      const taken = new Map();
      for (const it of items) for (const s of [it.slug, ...it.old_slugs]) {
        if (taken.has(s) && taken.get(s) !== it.id) {
          if (s === it.slug) return json({ error: `הכתובת "${s}" כבר בשימוש (כרגע או בעבר) בפריט אחר` }, 400);
          it.old_slugs = it.old_slugs.filter((x) => x !== s);
        } else taken.set(s, it.id);
      }
    }
    await saveCollection(name, items);
    await purge();
    return json({ ok: true });
  }
  if (route === "settings" && method === "PUT") {
    const { settings } = await req.json();
    if (!settings || typeof settings !== "object") return json({ error: "הנתונים לא תקינים" }, 400);
    await saveSettings({ ...(await getSettings()), ...settings });
    await purge();
    return json({ ok: true });
  }
  if (route === "upload" && method === "POST") {
    const form = await req.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") return json({ error: "לא נבחר קובץ" }, 400);
    const ext = IMG_TYPES[file.type];
    if (!ext) return json({ error: "אפשר להעלות רק תמונות (JPG, PNG, WebP, GIF, SVG)" }, 400);
    if (file.size > 4 * 1024 * 1024) return json({ error: "התמונה גדולה מ-4MB. כדאי להקטין אותה ולנסות שוב." }, 400);
    const key = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const s = await store("uploads");
    await s.set(key, await file.arrayBuffer(), { metadata: { type: file.type, name: String(file.name || "").slice(0, 100) } });
    return json({ url: "/u/" + key });
  }
  // ---- central console: client sites and their feature flags ----
  const sameOrigin = !req.headers.get("origin") || req.headers.get("origin") === url.origin;
  if (route.startsWith("console/") && method !== "GET" && !sameOrigin) return json({ error: "בקשה נחסמה" }, 403);
  if (route === "console/clients" && method === "GET") return json({ clients: await listClients() });
  if (route === "console/clients" && method === "POST") {
    const r = await addClient(await req.json().catch(() => ({})));
    return r.error ? json({ error: r.error }, 400) : json(r);
  }
  if ((m = route.match(/^console\/clients\/([a-f0-9]{12})$/))) {
    if (method === "PATCH") {
      const r = await updateClient(m[1], await req.json().catch(() => ({})));
      return r.error ? json({ error: r.error }, r.status || 400) : json(r);
    }
    if (method === "DELETE") return json(await deleteClient(m[1]));
  }
  if ((m = route.match(/^console\/clients\/([a-f0-9]{12})\/features$/)) && (method === "GET" || method === "PUT")) {
    const where = url.searchParams.get("site") === "test" ? "test" : "live";
    let body = null;
    if (method === "PUT") {
      const b = await req.json().catch(() => null);
      if (!b || typeof b.features !== "object") return json({ error: "בקשה לא תקינה" }, 400);
      body = { features: b.features };
    }
    const r = await clientFeatures(m[1], where, method, body);
    return json(r.data, r.status);
  }

  // Testimonials sent through the public link: approve (adds to the end of the list, visible) or delete.
  if (route === "submissions" && method === "GET") return json({ submissions: await listSubmissions() });
  if ((m = route.match(/^submissions\/([\w-]+)\/approve$/)) && method === "POST") {
    const sub = await getSubmission(m[1]);
    if (!sub) return json({ error: "לא נמצא" }, 404);
    // Number the current list in its display order (items without an order keep their place), new one goes last.
    const list = (await getCollection("testimonials"))
      .map((t, i) => [t, i]).sort(([x, i], [y, j]) => (x.order ?? 1e6 + i) - (y.order ?? 1e6 + j))
      .map(([t], k) => ({ ...t, order: k + 1 }));
    const maxOrder = list.length;
    const item = { id: crypto.randomUUID(), author_name: sub.name, author_role: sub.role || "", author_company: "", text: sub.text, photo_url: sub.photo_url || "", type: "", is_visible: true, order: maxOrder + 1, submitted_at: sub.created_at };
    if (sub.lang && sub.lang !== "he") { item.lang_original = sub.lang; item.i18n = { [sub.lang]: { author_name: sub.name, author_role: sub.role || "", text: sub.text } }; }
    list.push(item);
    await saveCollection("testimonials", list);
    await deleteSubmission(sub.id);
    await purge();
    return json({ item, items: list });
  }
  if ((m = route.match(/^submissions\/([\w-]+)$/)) && method === "DELETE") {
    const sub = await getSubmission(m[1]);
    if (sub?.photo_url?.startsWith("/u/")) await (await store("uploads")).delete(sub.photo_url.slice(3)).catch(() => {});
    await deleteSubmission(m[1]);
    return json({ ok: true });
  }
  if (route === "leads" && method === "GET") return json({ leads: await listLeads() });
  if ((m = route.match(/^leads\/([\w-]+)$/))) {
    if (method === "PATCH") {
      const patch = await req.json();
      const allowed = {};
      if (["new", "handled", "confirmed", "archived"].includes(patch.status)) allowed.status = patch.status;
      if (typeof patch.note === "string") allowed.note = patch.note.slice(0, 2000);
      const lead = await updateLead(m[1], allowed);
      return lead ? json({ lead }) : json({ error: "לא נמצא" }, 404);
    }
    if (method === "DELETE") { await deleteLead(m[1]); return json({ ok: true }); }
  }
  // Confirm a course registration: mark lead confirmed and add a seat to its batch.
  if ((m = route.match(/^leads\/([\w-]+)\/confirm$/)) && method === "POST") {
    const leads = await listLeads();
    const lead = leads.find((l) => l.id === m[1]);
    if (!lead) return json({ error: "לא נמצא" }, 404);
    if (lead.status === "confirmed") return json({ lead });
    const batchId = lead.fields?.batch_id;
    if (batchId) {
      const batches = await getCollection("batches");
      const b = batches.find((x) => x.id === batchId);
      if (b) {
        b.registered_count = Number(b.registered_count || 0) + 1;
        if (b.registered_count >= Number(b.total_seats || 0) && b.status === "open") b.status = "full";
        await saveCollection("batches", batches);
        await purge();
      }
    }
    return json({ lead: await updateLead(lead.id, { status: "confirmed" }) });
  }
  return json({ error: "לא נמצא" }, 404);
}

export default async (req) => {
  try { return await handleAdmin(req); }
  catch (e) { console.error(e); return json({ error: "שגיאת שרת: " + e.message }, 500); }
};

export const config = { path: "/api/admin/*" };
