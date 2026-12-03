// Serves images uploaded through the admin panel (stored in Netlify Blobs).
import { store } from "../../lib/store.mjs";

export async function handleMedia(req) {
  const key = decodeURIComponent(new URL(req.url).pathname.replace(/^\/u\//, ""));
  if (!/^[\w.-]+$/.test(key)) return new Response("Not found", { status: 404 });
  const s = await store("uploads");
  const entry = await s.getWithMetadata(key, { type: "arrayBuffer" });
  if (!entry) return new Response("Not found", { status: 404 });
  const type = entry.metadata?.type || "application/octet-stream";
  const headers = { "content-type": type, "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" };
  if (type === "image/svg+xml") headers["content-security-policy"] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
  return new Response(entry.data, { headers });
}

export default (req) => handleMedia(req);
export const config = { path: "/u/*" };
