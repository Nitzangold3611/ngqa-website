// Storage layer: Netlify Blobs in production, local folder in development (NGQA_LOCAL_STORE).
import { promises as fs } from "node:fs";
import path from "node:path";
import seed from "./seed.mjs";

export function env(name) {
  try {
    if (globalThis.Netlify?.env) {
      const v = globalThis.Netlify.env.get(name);
      if (v !== undefined) return v;
    }
  } catch {}
  return process.env[name];
}

const LOCAL = process.env.NGQA_LOCAL_STORE;

function localStore(name) {
  const dir = path.join(LOCAL, name);
  const file = (key) => path.join(dir, encodeURIComponent(key));
  return {
    async get(key, opts = {}) {
      try {
        const buf = await fs.readFile(file(key));
        if (opts.type === "json") return JSON.parse(buf.toString());
        if (opts.type === "arrayBuffer") return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
        return buf.toString();
      } catch { return null; }
    },
    async getWithMetadata(key, opts = {}) {
      const data = await this.get(key, opts);
      if (data === null) return null;
      let metadata = {};
      try { metadata = JSON.parse(await fs.readFile(file(key) + ".meta")); } catch {}
      return { data, metadata };
    },
    async set(key, value, opts = {}) {
      await fs.mkdir(dir, { recursive: true });
      const buf = typeof value === "string" ? value : Buffer.from(value instanceof Blob ? await value.arrayBuffer() : value);
      await fs.writeFile(file(key), buf);
      if (opts.metadata) await fs.writeFile(file(key) + ".meta", JSON.stringify(opts.metadata));
    },
    async setJSON(key, value) { return this.set(key, JSON.stringify(value)); },
    async delete(key) { await fs.rm(file(key), { force: true }); await fs.rm(file(key) + ".meta", { force: true }); },
    async list({ prefix = "" } = {}) {
      let names = [];
      try { names = await fs.readdir(dir); } catch {}
      const blobs = names.filter((n) => !n.endsWith(".meta")).map((n) => ({ key: decodeURIComponent(n) })).filter((b) => b.key.startsWith(prefix));
      return { blobs };
    },
  };
}

export async function store(name) {
  if (LOCAL) return localStore(name);
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name, consistency: "strong" });
}

// ---------- content ----------
export const COLLECTIONS = ["courses", "batches", "posts", "testimonials", "companies", "services", "webservices", "projects", "faq"];

export async function getCollection(name) {
  const s = await store("content");
  const v = await s.get("col/" + name, { type: "json" });
  return Array.isArray(v) ? v : structuredClone(seed[name] || []);
}
export async function saveCollection(name, items) {
  const s = await store("content");
  await s.setJSON("col/" + name, items);
}
export async function getSettings() {
  const s = await store("content");
  const v = await s.get("settings", { type: "json" });
  return { ...structuredClone(seed.settings), ...(v || {}) };
}
export async function saveSettings(obj) {
  const s = await store("content");
  await s.setJSON("settings", obj);
}
export async function getAll() {
  const [settings, ...cols] = await Promise.all([getSettings(), ...COLLECTIONS.map(getCollection)]);
  const out = { settings };
  COLLECTIONS.forEach((c, i) => (out[c] = cols[i]));
  return out;
}

// ---------- leads ----------
export async function addLead(lead) {
  const s = await store("leads");
  const id = new Date().toISOString().replace(/[:.]/g, "-") + "_" + Math.random().toString(36).slice(2, 8);
  const rec = { id, created_at: new Date().toISOString(), status: "new", ...lead };
  await s.setJSON(id, rec);
  return rec;
}
export async function listLeads() {
  const s = await store("leads");
  const { blobs } = await s.list();
  const items = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })));
  return items.filter(Boolean).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}
export async function updateLead(id, patch) {
  const s = await store("leads");
  const cur = await s.get(id, { type: "json" });
  if (!cur) return null;
  const next = { ...cur, ...patch, id };
  await s.setJSON(id, next);
  return next;
}
export async function deleteLead(id) {
  const s = await store("leads");
  await s.delete(id);
}
