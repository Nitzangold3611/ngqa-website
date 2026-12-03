# Pending changes (on `dev`, not yet in production)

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
- [x] GitHub repo created: Nitzangold3611/ngqa-website (`dev` branch pushed)
- [x] Netlify project ngqa-website linked to the repo (test address: https://ngqa-website.netlify.app; deploys from `dev` until launch)
- [x] Admin password set in Netlify
- [ ] Check the content: there are no future batches (all the old site's batches have passed), and some course descriptions repeat the title
- [ ] Final step: point the ngqa.net domain to Netlify (DNS), after approval
