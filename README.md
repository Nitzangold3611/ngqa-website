# NGQA: בדיקות תוכנה ופיתוח אתרים

The new site for www.ngqa.net, replacing the site built by 2bnmedia. Includes everything from the old site, plus a website-development page with a portfolio and a full admin panel.

## Architecture

| Part | What it does | Where |
|---|---|---|
| Pages | Server-rendered on request (good for SEO), cached on the Netlify CDN and purged automatically on every admin save | `netlify/functions/site.mjs`, `lib/render.mjs` |
| Data | Netlify Blobs (no external database, no monthly fee). Initial content migrated from the old site | `lib/store.mjs`, `lib/seed.mjs` |
| Admin panel | `/admin/`, password login | `public/admin/`, `netlify/functions/admin.mjs` |
| Forms | Contact, course registration, consulting, website development, newsletter. Stored in the admin under "פניות והרשמות" (inquiries and registrations), with optional email alerts | `netlify/functions/lead.mjs` |
| Uploaded images | Uploaded from the admin, stored in Blobs, served at `/u/...` | `netlify/functions/media.mjs` |
| Design | `public/css/site.css`: the logo's turquoise and orange on paper white, navy `#121132` from the brand, Secular One + IBM Plex Sans Hebrew | |

## Languages
Hebrew at the site root, English under `/en`, Russian under `/ru`. Fixed text lives in `lib/i18n.mjs`; content translations are stored per item under `i18n.en` / `i18n.ru` and edited in the admin tabs. The translations of the initial content are in `lib/translations/`. Batch days and locations are translated automatically.

## Pages
`/` · `/about` · `/courses` · `/courses/<slug>` (with a registration form) · `/courses/schedule` · `/services` · **`/web-development`** (new) · `/blog` · `/blog/<slug>` · `/contact` · `/privacy` · `/sitemap.xml`

Old course URLs (for example `/courses/istqb-foundation`) redirect with a 301 to the new ones (`/courses/ctfl`) so search rankings are kept.

## Netlify setup (one time)
Environment variables (Site configuration → Environment variables, scope: Functions):

| Variable | Required | What |
|---|---|---|
| `ADMIN_PASSWORD` | Yes | The admin panel password |
| `ADMIN_SECRET` | Recommended | A long random string for signing sessions (if missing, the password is used) |
| `RESEND_API_KEY` | Optional | Sends an email for every new inquiry (resend.com) |
| `NOTIFY_FROM` | Optional | The sender for the alerts, for example `NGQA <site@ngqa.net>` (requires verifying the domain in Resend) |

## Local development
```bash
npm install
ADMIN_PASSWORD=test npm run dev     # http://localhost:8888, admin at /admin/
npm test                            # 29 smoke tests: all pages, forms, admin auth
```
Locally, data is saved in `.local-store/` (not committed).

## Working rules
- Every change goes to the `dev` branch. `main` changes and production deploys only after Nitzan approves.
- Pending changes are listed in [PENDING.md](PENDING.md), and released versions in [CHANGELOG.md](CHANGELOG.md).
- The version number appears at the bottom of every page (`VERSION` in `lib/render.mjs`).
