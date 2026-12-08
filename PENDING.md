# Pending changes

> **Working rule (from 2026-12-03, 19:13):** changes are saved locally only (commits on `dev`, not pushed). Nothing goes to GitHub or Netlify until Nitzan says "upload". Every push triggers a deploy.

## ⏳ Waiting to upload (local only, not yet on www.ngqa.net)

_(nothing at the moment)_

## ✅ Already uploaded to `dev` (shows on ngqa-website.netlify.app)

### v1.4.1: email alerts say they came from the NGQA site (uploaded 08/12, live on www.ngqa.net)
- [x] Inquiry alerts: the subject starts with **[אתר NGQA]** (for example "[אתר NGQA] פנייה חדשה: דנה", "[אתר NGQA] הרשמה לקורס חדשה (EN): ..."), with a "מקור הפנייה: אתר NGQA – www.ngqa.net" banner at the top of the email, including the page the inquiry was sent from
- [x] Testimonial alerts: the same tag in the subject and a banner
- [x] Why: inquiries from the Tafriton site arrive from the same sender (site@ngqa.net), so you can tell them apart and filter by label in Gmail
- [x] Test added; all 98 tests pass

### v1.4.0: testimonials (uploaded 08/12, live on www.ngqa.net)
- [x] Home page: the first 3 visible testimonials in a row, each with a small round photo (or the first letter of the name if there's no photo)
- [x] More than 3: a "לכל ההמלצות (N)" button leading to a new testimonials page /testimonials (also in /en and /ru)
- [x] Public testimonial link /recommend (+ /en/recommend, /ru/recommend): full name, role (optional), testimonial, photo (optional, up to 4MB), publication consent. Not indexed in Google
- [x] Submissions wait in the admin under "המלצות" → "ממתינות לאישור", with buttons to approve and display on the site, or to delete; an email arrives for every new testimonial
- [x] Ordering with ▲▼ arrows; the first 3 are marked "בעמוד הראשי". Photo and order fields added to the testimonial edit form
- [x] Copy / WhatsApp link box at the top of the testimonials list
- [x] English/Russian sites show only testimonials that have a translation (adding a translation is done in the language tabs)

### v1.3.0: central console – clients and features (uploaded 07/12, live on www.ngqa.net)
- [x] New admin screen **"Clients and features"** (at the bottom of the menu): the list of client sites on the restaurant system (Parco template), with their live and test site addresses
- [x] **Pick a client** to see all its features with switches, grouped (content, ordering, customers, in the business, extras). For each feature it shows whether it is on the site now, which features it depends on ("closed because the club is closed"), and features locked in the client's Netlify (🔒). Save, undo, and "default from the client's code"
- [x] **Live site / test site:** switching between them; on the live site a confirmation appears before saving. The client's site updates within about half a minute
- [x] **Security:** only after the admin login. Every client gets its own secret key, shown once when the client is added (also "create a new key" in editing). The key is stored on the server only and never sent to the browser. Requests from another site are blocked
- [x] **Adding a client:** "+ New client" → name and addresses → copy the key to the client's Netlify: variable `CONSOLE_TOKEN` (all contexts) → Trigger deploy. Clear error messages: wrong key, a site without the features system, no connection
- [x] Tests: `tests/console.test.mjs` (8). All 87 tests pass
- **Requires on the client side:** Parco version 0.22.0 or later (the features system), which is still waiting to upload in the Parco repo



### v1.2.1: opening screen
- [x] Removed the "test run" panel (ngqa.test.ts) from the home page's opening screen in all 3 languages, and the similar panel from the 404 page
- [x] Option for an image beside the opening (Settings → Home page → "image beside the opening"). No image = text only


### v1.2.0: English and Russian
- [x] The whole site in 3 languages: Hebrew (`/`), English (`/en`), Russian (`/ru`), with a language switcher in the menu. English and Russian are left-to-right, with fonts that support Cyrillic
- [x] All content translated: courses (descriptions, objectives, topics, FAQ), 6 articles, services, portfolio, testimonials (with a "Translated from Hebrew" note), FAQ, about, privacy, accessibility statement and all site text
- [x] Admin: Hebrew / English / Russian tabs on every item and in settings; an empty translation field shows the Hebrew; a green dot or "EN/RU" label shows what's translated
- [x] Batches: days and locations translate automatically (for example "ראשון ורביעי" becomes "Sunday and Wednesday"), so new batches need no translation
- [x] Courses: "Language of instruction" field (Hebrew / English / Russian); on the English or Russian page of a course taught only in Hebrew, a note says so
- [x] Forms in English and Russian: error and confirmation messages in the page's language; the inquiry shows in the admin with an EN/RU label
- [x] SEO: hreflang between the languages, a sitemap with all 3 languages, old links redirect while keeping the language
- [x] 79 automated tests (every page in all 3 languages, no Hebrew on translated pages, identical dictionaries) + accessibility scan: 0 violations
- [x] Note: the course images contain Hebrew text inside the image. For English and Russian, images without text or in the matching language would be better

### v1.1.2: accessibility
- [x] New accessibility statement page at `/accessibility`, with a link in the footer of every page: the adjustments made, how to use the site, tests performed, parts not fully accessible and alternatives, and accessibility coordinator details (Nitzan, phone, email)
- [x] The statement and coordinator details are editable in the admin: Settings → Accessibility
- [x] Accessibility fixes after an axe scan (WCAG 2.0/2.1 A+AA) of all pages, desktop and mobile: contrast of gray text and WhatsApp buttons, floating WhatsApp button inside a landmark, heading order on the courses and blog pages, main landmark on the admin login page. Result: 0 violations

### v1.1.1: mobile fixes
- [x] Footer: the logo (and the text below it) is centered on mobile
- [x] Home: the three buttons (Courses, Build a site, Consulting for companies) sit in one row on mobile, down to a 360px-wide screen


### v1.1.0: course SEO, batch sharing, course URL
- [x] Every course has SEO fields in the admin: title for Google, description for Google (with a character counter), image for sharing on social networks (1200×630). Empty = falls back to the course name, short description and image
- [x] Every batch has its own page with a readable address: `/courses/<course>/<start-date>`, for example `/courses/ctfl/2027-02-07`. The page pulls its SEO from the course and adds the batch details (date, days, hours, location) to the title and description
- [x] Batch sharing: a "share" button on every batch in the schedule and on the course and batch pages (WhatsApp, Facebook, LinkedIn, X, Telegram, copy link; on a phone it opens the device share sheet). In the admin, every batch has a "share" button with the link and share buttons
- [x] Course URL: the "course URL on the site" field shows the full address live. When the address changes, the old one is kept automatically and redirects (301) to the new one, including old batch links. Works for articles too
- [x] The batch pages are in sitemap.xml, and the course page includes the batches in structured data for Google



## v1.0.0: the new site (not yet deployed)
- [x] All content from the old site moved over: 7 courses, 8 batches, 6 articles, 7 testimonials, 8 clients, FAQ, about, privacy
- [x] All images copied off Supabase (no dependency on the old developer's account)
- [x] New design based on the logo colors
- [x] New page: website development, with a portfolio (Parco as the flagship, Mamlechet HaYeladim, the courses site, ITCB systems)
- [x] Full admin panel: courses, batches, articles, consulting services, development services, portfolio, testimonials, clients, FAQ, site settings and page content, image uploads, inquiries and registrations (including confirming a registration, which updates the seat count)
- [x] Course registration form linked to a specific batch
- [x] Redirects from old course URLs to new ones
- [x] SEO: titles, descriptions, Open Graph image, sitemap.xml, robots.txt, JSON-LD

## v1.0.1: full-width layout
- [x] Content spans the full screen width (instead of a 1160px middle column), with a side margin
- [x] Course, article and project grids add columns on wide screens; home shows 4 courses
- [x] Hero headline grows on large screens; career timeline in two columns

## v1.0.2: header
- [x] Top menu aligned to the right, logo moved to the left (on mobile: menu button on the right, logo on the left)

## v1.0.3: about page
- [x] Removed the sidebar (certifications, tools and technologies, buttons); the content spans a wider area

## v1.0.4–1.0.6: image, social networks, WhatsApp
- [x] About page: optional image on the left side, uploaded in the admin (Settings → About). No image = text only
- [x] Footer: social media icons (LinkedIn, Instagram, Facebook, TikTok, YouTube, X, WhatsApp). Links are set in the admin; an empty field hides the icon
- [x] WhatsApp Business: number and default opening message editable in the admin; every WhatsApp button on the site (floating button, footer, contact, courses) uses them

## v1.0.7: sale prices
- [x] Courses and batches: separate "full price" and "sale price" fields in the admin. With a sale, the full price shows crossed out next to the sale price (course cards, course page, batch schedule)
- [x] Prices can be typed as 4000 and display as ₪4,000
- [x] A batch with no price of its own follows the course price (including the sale)

## v1.0.8: admin login
- [x] Login window: the password field is full width and aligned with the button

## v1.0.9: full-width admin
- [x] The admin spans the full screen width (no longer capped at 1100px)
- [x] Dashboard: the 5 boxes sit in one row and wrap only on narrow screens

## Waiting on Nitzan
- [ ] **Required before launch:** turn on email alerts for inquiries. Today the old site's form sends inquiries to nitzan@ngqa.info, and it will stop working when ngqa.net moves to the new site. Steps: create an API key in Resend (Sending access) → in Netlify add `RESEND_API_KEY` (secret, Functions scope) and, with a verified domain, also `NOTIFY_FROM` → Trigger deploy → test inquiry from the site
- [ ] **On launch day:** change only the website records of ngqa.net (root domain and www) and don't touch the email records (MX). If DNS management moves to Netlify, copy the MX records too
- [x] GitHub repo created: Nitzangold3611/ngqa-website (`dev` branch pushed)
- [x] Netlify project ngqa-website linked to the repo (test address: https://ngqa-website.netlify.app; deploys from `dev` until launch)
- [x] Admin password set in Netlify
- [ ] Check the content: there are no future batches (all the old site's batches have passed), and some course descriptions repeat the title
- [ ] Final step: point the ngqa.net domain to Netlify (DNS), after approval

## 🌐 דומיין
- 05/12: הדומיין חובר — www.ngqa.net מגיש את האתר החדש מ-Netlify (https תקין), ngqa.net מפנה ל-www, כתובות ישנות מפנות 301.
- ⚠️ מעכשיו כל העלאה של dev עולה ישר ל-ngqa.net.
- 05/12: RESEND_API_KEY הוגדר — התראות מייל על פניות עובדות (נבדק, הגיע ל-nitzan@ngqa.info).
- 05/12: ngqa.net אומת ב-Resend, NOTIFY_FROM=NGQA <site@ngqa.net> — נבדק, מגיע תקין.
- 05/12: en.ngqa.net → www.ngqa.net/en עובד (alias + CNAME + תעודה).
- 05/12: Production branch = main. מעכשיו: עבודה ב-dev; "תעלה" = מיזוג dev→main ודחיפה.
