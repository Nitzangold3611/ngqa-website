// Renders every public page on request, from the content stored in Netlify Blobs.
import { getAll } from "../../lib/store.mjs";
import * as R from "../../lib/render.mjs";
import { localizeData, LANG_META } from "../../lib/i18n.mjs";

const OLD_SLUGS = {
  "jira-implementation": "ct-mat", "manual-testing-foundations": "ct-genai", "api-testing": "ct-ste",
  "istqb-foundation": "ctfl", "ai-in-testing": "interview-prep", "test-automation-intro": "cv-linkedin",
  "new-course-1788425824969": "playwright-ai",
};

const html = (body, status = 200) =>
  new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      // Browsers revalidate; the CDN keeps a copy that the admin purges on every save.
      "cache-control": "public, max-age=0, must-revalidate",
      "netlify-cdn-cache-control": status === 200 ? "public, s-maxage=86400, stale-while-revalidate=600, durable" : "no-store",
      "netlify-cache-tag": "pages",
    },
  });

export async function renderPath(pathname, search = "") {
  let path = pathname.replace(/\/+$/, "") || "/";
  // Language prefix: /en/... and /ru/... (Hebrew has none).
  let lang = "he";
  const lm = path.match(/^\/(en|ru)(\/.*)?$/);
  if (lm) { lang = lm[1]; path = lm[2] || "/"; }
  const pre = LANG_META[lang].prefix;
  const redirect = (to) => new Response(null, { status: 301, headers: { location: pre + to } });
  const q = new URLSearchParams(search);
  R.setLang(lang);
  const data = localizeData(await getAll(), lang);
  if (path === "/") return html(R.home(data));
  if (path === "/about") return html(R.about(data));
  if (path === "/courses") return html(R.coursesPage(data));
  if (path === "/courses/schedule") return html(R.schedulePage(data));
  if (path === "/services") return html(R.servicesPage(data));
  if (path === "/web-development") return html(R.webdevPage(data));
  if (path === "/blog") return html(R.blogPage(data));
  if (path === "/contact") return html(R.contactPage(data, q.get("topic") || ""));
  if (path === "/testimonials") return html(R.testimonialsPage(data));
  if (path === "/recommend") return html(R.recommendPage(data));
  if (path === "/privacy") return html(R.privacyPage(data));
  if (path === "/accessibility" || path === "/negishut") return html(R.accessibilityPage(data));
  if (path === "/sitemap.xml" && lang !== "he") return new Response(null, { status: 301, headers: { location: "/sitemap.xml" } });
  if (path === "/sitemap.xml") return new Response(R.sitemap(data), { headers: { "content-type": "application/xml; charset=utf-8" } });
  let m;
  if ((m = path.match(/^\/courses\/([^/]+)(?:\/([^/]+))?$/))) {
    const slug = decodeURIComponent(m[1]);
    const sub = m[2] ? decodeURIComponent(m[2]) : "";
    const rest = sub ? "/" + sub : "";
    if (OLD_SLUGS[slug]) return redirect("/courses/" + OLD_SLUGS[slug] + rest);
    // A course whose URL was changed in the admin keeps its old URLs as redirects.
    const moved = data.courses.find((x) => (x.old_slugs || []).includes(slug) && x.slug !== slug);
    if (moved) return redirect("/courses/" + moved.slug + rest + (search || ""));
    const c = data.courses.find((x) => x.slug === slug && x.is_visible !== false);
    if (c && !sub) return html(R.coursePage(data, c, q.get("batch") || ""));
    if (c && sub) {
      const b = data.batches.find((x) => x.course_id === c.id && R.batchSlug(x, data.batches) === sub);
      if (b) return html(R.coursePage(data, c, b.id, b));
    }
  }
  if ((m = path.match(/^\/blog\/([^/]+)$/))) {
    const movedPost = data.posts.find((x) => (x.old_slugs || []).includes(decodeURIComponent(m[1])) && x.slug !== decodeURIComponent(m[1]));
    if (movedPost) return redirect("/blog/" + movedPost.slug);
    const p = data.posts.find((x) => x.slug === decodeURIComponent(m[1]) && x.is_published !== false);
    if (p) return html(R.postPage(data, p));
  }
  return html(R.notFound(data), 404);
}

export default async (req) => {
  const url = new URL(req.url);
  try {
    return await renderPath(url.pathname, url.search);
  } catch (e) {
    console.error(e);
    return new Response("שגיאה זמנית באתר. נסו לרענן בעוד רגע.", { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
};

export const config = {
  path: "/*",
  excludedPath: ["/api/*", "/u/*", "/admin", "/admin/*", "/css/*", "/js/*", "/img/*", "/media/*"],
  preferStatic: true,
};
