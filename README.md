# Ahmad Ilawa — Personal Portfolio & Admin Dashboard

A minimal, full-viewport portfolio website and authenticated admin dashboard built with **Next.js (App Router)**, **TypeScript (strict)**, **Tailwind CSS**, **zod**, **jose**, **bcryptjs**, **Upstash Redis**, and **Vercel Blob**.

## Architecture Overview

- `src/app/` — Public portfolio (`/`), `sitemap.xml`, `robots.txt`, and server-rendered theme tokens.
- `src/app/admin/` — Protected admin dashboard (`/admin`), login (`/admin/login`), and theme manager (`/admin/theme`).
- `src/app/api/admin/` — Route Handlers for auth (`login`, `logout`), content drafts/publishing (`content`), theme persistence (`themes`), and image uploads (`upload`).
- `src/proxy.ts` — Next.js 16 request proxy guarding `/admin/*` and `/api/admin/*` routes.
- `src/lib/auth/` — JWT signing/verification (`jose`), constant-time email + `bcrypt` password verification, cookie helpers, and origin checks.
- `src/lib/storage/` — Storage interface with automatic selection between Upstash Redis + Vercel Blob (production) and `.data/store.json` + `public/uploads` (local development fallback).
- `src/lib/theme/` — Built-in themes (`Warm Paper` and `Ink`), CSS variable generation, and WCAG AA contrast checker.
- `src/lib/validation/` — Versioned `zod` schemas for content, themes, settings, and auth inputs.

---

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

3. Generate a bcrypt password hash for your admin account:

   ```bash
   npx tsx scripts/hash-password.ts
   ```

   The script prints two lines:
   - Use the **escaped** line (`ADMIN_PASSWORD_HASH=\$2b\$12\$...`) in `.env.local` because Next.js expands `$` variables inside `.env*` files.
   - Use the **raw** hash (`$2b$12$...`) in Vercel Project Settings.

4. Generate a random 32+ character `AUTH_SECRET`:

   ```bash
   openssl rand -base64 32
   ```

5. Fill `.env.local` with your `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `AUTH_SECRET`. Leave the Redis and Vercel Blob variables empty locally to automatically use the local JSON adapter (`.data/store.json` and `public/uploads/`). The app accepts either `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (checked first) or `KV_REST_API_URL` + `KV_REST_API_TOKEN` for Redis.

6. Start the development server:

   ```bash
   npm run dev
   ```

   To preview on your phone over the same Wi-Fi, run:

   ```bash
   npm run dev:mobile
   ```

   Then open `http://<your-local-ip>:3000` on your phone.

7. On first run in development, `.data/store.json` is automatically seeded with Ahmad Ilawa's portfolio content and default themes so the site renders real data immediately with no manual setup. Visit `http://localhost:3000` for the public site and `http://localhost:3000/admin` for the dashboard.

---

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `ADMIN_EMAIL` | Yes (for `/admin`) | Email address allowed to sign in to the admin dashboard. |
| `ADMIN_PASSWORD_HASH` | Yes (for `/admin`) | Bcrypt hash generated via `npx tsx scripts/hash-password.ts`. |
| `AUTH_SECRET` | Yes (for `/admin`) | Random string (at least 32 characters) used to sign HS256 session JWTs. |
| `UPSTASH_REDIS_REST_URL` | Production (option A) | Upstash Redis REST endpoint. Set together with `UPSTASH_REDIS_REST_TOKEN`. Takes priority over the KV pair below. |
| `UPSTASH_REDIS_REST_TOKEN` | Production (option A) | Upstash Redis REST token. Must be a **read-write** token. |
| `KV_REST_API_URL` | Production (option B) | Vercel KV (Upstash-compatible) REST endpoint. Used when the `UPSTASH_REDIS_REST_*` pair is absent. |
| `KV_REST_API_TOKEN` | Production (option B) | Vercel KV REST token. Must be the **read-write** token — do **not** use `KV_REST_API_READ_ONLY_TOKEN`. |
| `BLOB_READ_WRITE_TOKEN` | Production | Vercel Blob **read-write** token for uploading hero and project images. |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical origin (e.g. `https://ahmadilawa.dev`) for Open Graph, `sitemap.xml`, and `robots.txt`. |

### Changing the Admin Password

Passwords are never stored in the database or source code. To change your admin password:

1. Run `npx tsx scripts/hash-password.ts` and enter the new password.
2. Update `ADMIN_PASSWORD_HASH` in `.env.local` (locally) or in **Vercel Project Settings -> Environment Variables** (production).
3. Redeploy on Vercel for the updated environment variable to take effect.

---

## Creating Upstash Redis & Vercel Blob on Vercel

1. Open your project in the **Vercel Dashboard**.
2. Go to **Storage -> Create Database / Store**:
   - **Vercel KV** (Upstash Redis under the hood): click **Create → KV** and connect it to your project. Vercel automatically adds `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `KV_REST_API_READ_ONLY_TOKEN`, `KV_URL`, and `REDIS_URL`. The app reads `KV_REST_API_URL` and `KV_REST_API_TOKEN` (the read-write pair). **Do not use `KV_REST_API_READ_ONLY_TOKEN` — it cannot write.**
   - Alternatively, if you provisioned an **Upstash Redis** database directly (e.g. via the Upstash dashboard), confirm `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are added. This pair takes priority over the KV pair.
   - **Vercel Blob**: click **Create → Blob Store** and connect it to your project. Confirm **`BLOB_READ_WRITE_TOKEN`** is added. This must be the **read-write** token (not `BLOB_STORE_ID` or `BLOB_WEBHOOK_PUBLIC_KEY`).
3. Add `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET`, and `NEXT_PUBLIC_SITE_URL` under **Settings -> Environment Variables** for **Production** (and **Preview** if desired).

---

## Deploying to Vercel & Preview Deployments

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository into Vercel (framework preset: **Next.js**).
3. Configure the environment variables listed above (select **Production** and **Preview** scopes in Vercel Project Settings) and connect Upstash Redis + Vercel Blob.
4. Click **Deploy**.
5. **Preview Deployments**: Every push to a non-production branch automatically creates a Vercel Preview Deployment (`https://<branch-hash>.vercel.app`). Because CSRF origin checks validate against the request host (`x-forwarded-host` / `host`), cookies use `Secure` on HTTPS, and `sitemap.xml`/`robots.txt` fall back to `VERCEL_URL`, both the public site and `/admin` work out of the box on Preview Deployments.
6. Once deployed, visit `/admin`, sign in, upload your portrait photo, and publish any content updates (changes take effect immediately via `revalidateTag` / `revalidatePath` without redeploying).

---

## Scripts

- `npm run dev` — Start local Next.js dev server
- `npm run dev:mobile` — Start dev server bound to `0.0.0.0` for local Wi-Fi mobile testing
- `npm run build` — Production build
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run lint` — Run ESLint
- `npm run format:check` — Run Prettier check
- `npm test` — Run Vitest unit tests

---

## Engineering & Product Decisions

1. **Next.js 16 `src/proxy.ts` over deprecated `middleware.ts`**: Next.js 16 deprecated the `middleware.ts` convention in favor of `src/proxy.ts` exporting `proxy()`. The route matcher protects `/admin/*` and `/api/admin/*`, and every admin API route and server action also re-verifies the JWT session server-side.
2. **Next.js 16 Cache Components (`'use cache'`) + instant revalidation**: Public reads go through `getPublicPortfolioState()` tagged with `portfolio`. Publishing content or updating themes calls `revalidateTag("portfolio", { expire: 0 })`, `revalidatePath("/")`, and `revalidatePath("/sitemap.xml")` so updates appear immediately without redeploying.
3. **Hero photo placeholder before upload**: While `site.photoUrl` is empty, the Hero renders a minimal circular monogram (`AI`) with a 1px border instead of stock art or broken image tags.
4. **Project `"ai"` and `"web"` tags**: Projects focus on AI engineering (`"ai"`) and full-stack web engineering (`"web"`), with all project tags editable in the dashboard.
5. **Accessible list reordering**: Projects, experience roles, courses, taglines, links, and section order use explicit Up/Down buttons alongside show/hide and delete controls so reordering works identically on desktop, mobile touchscreens, and keyboards.
6. **Zero-FOUC paired light/dark visitor toggle**: Theme CSS variables are rendered into `<head>` on the server (`#portfolio-theme-vars`). When an active theme specifies `pairedThemeId` (e.g., `Warm Paper` <-> `Ink`), paired CSS variables are emitted under `html[data-visitor-theme="paired"]` and a tiny pre-paint script restores the visitor's choice before first paint. Themes with no `pairedThemeId` hide the toggle.
7. **Image upload validation**: `/api/admin/upload` checks both `File.type` and binary magic bytes (JPEG, PNG, WebP, AVIF) with a 4 MB cap before delegating to Vercel Blob (production) or `public/uploads` (dev).
8. **Production filesystem write guard**: `createLocalStorageAdapter` explicitly throws on writes when `VERCEL=1` or `NODE_ENV=production` and neither a Redis credential pair (`UPSTASH_REDIS_REST_*` or `KV_REST_API_*`) nor the Blob token is configured, ensuring serverless deployments never attempt filesystem writes.
