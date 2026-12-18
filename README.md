# Handover Crew — React website + Node admin backend

## Structure
- `client/` — React (Vite) website + admin dashboard (`/admin`)
- `server/` — Node/Express API, JSON database (`server/data/db.json`), image uploads, SEO (meta tags, sitemap.xml, robots.txt, JSON-LD)

## Run (production)
```
npm run setup      # installs server + client dependencies
npm run build      # builds React into client/dist
npm start          # http://localhost:4000
```
Admin: http://localhost:4000/admin — default login `admin` / `admin123` (change it in Account; or set ADMIN_USER / ADMIN_PASSWORD in server/.env before first run).

## Dev (one command)
`npm run setup` once, then `npm run dev` — starts backend (4000) AND React (http://localhost:5173) together. The website needs the backend running, otherwise it shows "Unable to load the site".

## What the admin controls
Site settings (logo, header/footer, contact, images, global SEO, GA, verification), every page's text + SEO (meta title, meta description, focus keyword, canonical, OG image, robots), Services (each with its own page/SEO), FAQs, What's-included table, Who-we-serve, Process, Calculator rates/add-ons, Blog (editor, categories, tags, featured image, schedule, per-post SEO + score), Enquiries, Media library.
Defaults = original website content; "Reset to default" restores any section.

## Pages (no redirect to home)
/, /services, /services/:slug, /transformations, /cost-calculator, /whats-included, /faqs, /contact, /blog, /blog/:slug

## Notes
- Back up `server/data/db.json` and `server/uploads/` — they hold all content.
- Set the real domain in Site settings → Global SEO → Website URL.
- Mobile (<760px) shows an app-style bottom tab bar.

## Deploy on Contabo / Ubuntu (handovercrew.com)
1. DNS: A record `@` -> server IP, CNAME `www` -> domain.
2. On your PC: `bash deploy/push-to-github.sh`
3. On the server (root): `git clone https://github.com/Shivamvats6/handovercrew.git /var/www/handovercrew && bash /var/www/handovercrew/deploy/setup-server.sh`
   (private repo? use a GitHub token in the clone URL). Port defaults to 4010: `PORT=4020 bash deploy/setup-server.sh` to change.
4. Later updates: push, then on server `bash /var/www/handovercrew/deploy/update.sh`
Data (`server/data`, `server/uploads`) is never overwritten by updates — back it up.
