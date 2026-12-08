// Local development server: static files from public/ + the Netlify functions, with a local folder as storage.
// Usage: ADMIN_PASSWORD=test npm run dev   (data is kept in .local-store/)
import http from "node:http";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
process.env.NGQA_LOCAL_STORE ||= path.join(root, ".local-store");
process.env.ADMIN_PASSWORD ||= "test";

const site = await import("../netlify/functions/site.mjs");
const lead = await import("../netlify/functions/lead.mjs");
const admin = await import("../netlify/functions/admin.mjs");
const media = await import("../netlify/functions/media.mjs");
const testimonial = await import("../netlify/functions/testimonial.mjs");

const TYPES = { ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".txt": "text/plain" };

async function staticFile(p) {
  let file = path.join(root, "public", decodeURIComponent(p));
  if (!file.startsWith(path.join(root, "public"))) return null;
  try {
    const st = await fs.stat(file);
    if (st.isDirectory()) file = path.join(file, "index.html");
    const buf = await fs.readFile(file);
    return new Response(buf, { headers: { "content-type": TYPES[path.extname(file)] || "application/octet-stream" } });
  } catch { return null; }
}

const port = Number(process.env.PORT || 8888);
http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const url = `http://localhost:${port}${req.url}`;
  const request = new Request(url, { method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks) });
  const p = new URL(url).pathname;
  let response;
  try {
    if (p === "/admin") response = new Response(null, { status: 301, headers: { location: "/admin/" } });
    else if (p.startsWith("/api/admin/")) response = await admin.default(request);
    else if (p === "/api/lead") response = await lead.default(request, {});
    else if (p === "/api/testimonial") response = await testimonial.default(request, {});
    else if (p.startsWith("/u/")) response = await media.default(request);
    else response = (p !== "/" && (await staticFile(p))) || (await site.default(request));
  } catch (e) {
    console.error(e);
    response = new Response(String(e.stack), { status: 500 });
  }
  const headers = {};
  response.headers.forEach((v, k) => (headers[k] = v));
  const sc = response.headers.getSetCookie?.();
  if (sc?.length) headers["set-cookie"] = sc;
  res.writeHead(response.status, headers);
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, () => console.log(`NGQA dev: http://localhost:${port}  (admin password: ${process.env.ADMIN_PASSWORD})`));
