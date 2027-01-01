# Ishwar B. Mule | Portfolio, Resume, CMS & SEO Platform

Full-stack portfolio, interactive resume, case study library, blog newsroom, Cloudinary creative archive, CRM lead manager, and SEO/AEO/GEO/GSO/AIO control center. Built with React 19, Vite, TypeScript, Tailwind CSS, Express, Neon PostgreSQL, and Cloudinary.

## Live Screenshots

### Home & Interactive Resume Sheet
![Home and Interactive Resume Sheet](docs/screenshots/home.png)

### Portfolio, Live Builds & 100-Asset Cloudinary Gallery
![Portfolio and Live Builds](docs/screenshots/portfolio.png)

### Case Studies Index
![Case Studies Index](docs/screenshots/case-studies.png)

### Private Operations Console (`/console-im-ops`)
![Private Operations Console Sign-In](docs/screenshots/admin-console.png)

---

## Core Architecture

| Layer | Technology | Role |
| :--- | :--- | :--- |
| Frontend SPA | React 19, Vite 8, TypeScript, Tailwind CSS 4 | Public site, A4 print view, masonry gallery, and standalone admin console |
| API & Dynamic SEO | Express 4 (`server-app.ts`, `api/index.ts`, `server.ts`) | Password session gate, signed Cloudinary uploads, `robots.txt`, `sitemap.xml`, `llms.txt`, IndexNow |
| Database | Neon PostgreSQL (`@neondatabase/serverless`) | Leads CRM, CMS overrides, page SEO rules, site settings, live-edit text slots, indexing logs |
| Media Delivery | Cloudinary CDN | 100 archived creative assets plus authenticated direct uploads from the admin panel |
| Hosting | Vercel (Vite + Serverless Function via `vercel.json`) | Edge CDN for static build, serverless Express routes, `X-Robots-Tag` headers on private routes |

### Public Routes
- `/` : Interactive resume (`V1 Spec` and 2-page `V1 A4` copy) with PDF export
- `/portfolio` : Flagship software systems, live web builds, regional client roster, and 100-asset Cloudinary masonry gallery
- `/case-studies` and `/case-studies/:slug` : 9 documented engineering and growth case studies
- `/blog` and `/blog/:slug` : Technical field notes and release logs
- `/contact` : Project brief form wired directly to the PostgreSQL Leads CRM
- `/robots.txt`, `/sitemap.xml`, `/llms.txt` : Dynamically generated from Neon PostgreSQL + bundled content

### Private Operations Route
- `/console-im-ops` : Standalone SaaS operations dashboard (no public header/footer). Protected by a server-verified password session (`ADMIN_PANEL_PASSWORD` + signed `HttpOnly` cookie). Excluded from `robots.txt`, `sitemap.xml`, `llms.txt`, and served with `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`.
- Legacy paths `/admin` and `/admin-panel` return the 404 route.

---

## Project Structure

```text
.
├── api/
│   └── index.ts                 # Vercel serverless entrypoint wrapping Express app
├── docs/screenshots/            # Real-time app captures rendered in this README
├── public/                      # Static assets
├── src/
│   ├── components/              # Public UI, SeoHead, LiveEditToolbar, admin tabs
│   ├── lib/                     # Neon DB client, CMS store, SEO engine, router, tests
│   └── pages/                   # Route pages including standalone AdminPage
├── server-app.ts                # Shared Express app factory (local + Vercel)
├── server.ts                    # Local dev / Cloud Run Node server wrapper
├── vercel.json                  # Vercel build config, rewrites, and security headers
└── .env.example                 # Required server environment variable template
```

---

## Local Development Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your private values:
   ```bash
   cp .env.example .env
   ```
3. Start the full-stack dev server (Express API + Vite middleware on port 3000):
   ```bash
   npm run dev
   ```
4. Run type checks, unit tests, and production build:
   ```bash
   npm run lint
   npx tsx --test src/lib/*.test.ts
   npm run build
   ```

---

## GitHub Setup

1. Push this project to a GitHub repository (via the GitHub sync panel or CLI):
   ```bash
   git init
   git add .
   git commit -m "Initial Vercel-ready portfolio and CMS setup"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. Verify `.env` is **not** committed (`.gitignore` already ignores `.env*` while keeping `.env.example`).
3. Confirm `docs/screenshots/*.png` are pushed so screenshots display on your GitHub repository page.

---

## Vercel Deployment Guide

1. Sign in to [Vercel](https://vercel.com) and click **Add New > Project**.
2. Import your GitHub repository.
3. Keep the detected settings from `vercel.json`:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Open **Environment Variables** in Vercel and add the keys below (apply to `Production` and `Preview`):

| Variable | Required | Source / Format |
| :--- | :---: | :--- |
| `DATABASE_URL` | Yes | Neon PostgreSQL pooled connection string (`sslmode=require`) |
| `ADMIN_PANEL_PASSWORD` | Yes | Strong password you choose (10+ characters) for `/console-im-ops` |
| `ADMIN_SESSION_SECRET` | Yes | Random 32+ character string for HMAC session cookie signing |
| `CLOUDINARY_CLOUD_NAME` | Yes | Your Cloudinary cloud name (`Settings > API Keys`) |
| `CLOUDINARY_API_KEY` | Yes | Your Cloudinary API key (`Settings > API Keys`) |
| `CLOUDINARY_API_SECRET` | Yes | Your Cloudinary API secret (`Settings > API Keys`) |
| `APP_URL` | Yes | Final canonical domain, e.g. `https://ishwarmule.in` |

5. Click **Deploy**.

### Database Schema Provisioning

All 8 PostgreSQL tables (`leads`, `portfolio_items`, `case_studies`, `blog_posts`, `page_seo`, `site_settings`, `live_edits`, `indexing_log`) and their indexes are created automatically via idempotent `CREATE TABLE IF NOT EXISTS` statements on first server request. No manual migration or Firebase setup is required.

### Post-Launch Checklist

1. Visit `https://<your-domain>/console-im-ops` and sign in with `ADMIN_PANEL_PASSWORD`.
2. Open **SEO & Indexing** and set **Canonical Site URL** to your final domain (`https://ishwarmule.in`).
3. Verify `https://<your-domain>/robots.txt`, `https://<your-domain>/sitemap.xml`, and `https://<your-domain>/llms.txt`.
4. Submit `https://<your-domain>/sitemap.xml` inside Google Search Console and Bing Webmaster Tools.

---

## Domain Recommendation: `ishwarmule.in` vs `itsmeishwar.in`

**Recommended:** `ishwarmule.in`

- **Search & Entity SEO (AIO/GEO):** Matches your full professional name (`Ishwar B. Mule`) used across your resume, LinkedIn, JSON-LD `Person` schema, and case studies.
- **Enterprise Credibility:** Reads stronger for B2B clients, founders, CTOs, and international teams across India, the US, the UK, and the UAE.
- **Long-Term Flexibility:** Cleanly hosts your resume, SaaS products, agency case studies, and custom email (`hello@ishwarmule.in`).
- **Optional:** Buy `itsmeishwar.in` only as a low-cost redirect pointing to `ishwarmule.in` if you want to protect your personal handle.

---

## Security Notes

- Never commit `.env` or paste `DATABASE_URL`, `CLOUDINARY_API_SECRET`, `ADMIN_PANEL_PASSWORD`, or `ADMIN_SESSION_SECRET` into client code or `VITE_*` variables.
- Passwords are checked server-side with constant-time comparison and stored strictly in environment variables.
- Every database query uses parameterized placeholders (`$1`, `$2`, ...) via `@neondatabase/serverless`.
- Uploads via `/api/media/upload` enforce MIME allowlisting, a 10 MB size limit, folder restrictions, and signed password-session validation.
