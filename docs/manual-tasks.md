# Manual Tasks Checklist

Audit-based handoff checklist of actions you must perform outside the codebase (accounts, secrets, Supabase/Vercel dashboards, live testing, real-device PWA checks, and recording).

Legend:
- **[BLOCKER]** — Required for the app to run, deploy, or function correctly.
- **[RECOMMENDED]** — Important for security, verification, mobile polish, or sharing.

---

## 1. Supabase Project Setup

### Migrations (run in exact order)
- [ ] **[BLOCKER]** Create a new project in [Supabase Dashboard](https://supabase.com/dashboard).
  - **Where**: Supabase Dashboard → **New project**.
  - **Verify**: Project status shows **Active / Healthy**.
- [ ] **[BLOCKER]** Run all 6 SQL migration files in exact numeric order (`001` → `002` → `003` → `004` → `005` → `006`):
  1. `supabase/migrations/001_profiles.sql` (`profiles` table, RLS, `handle_new_user()` trigger)
  2. `supabase/migrations/002_products.sql` (`categories`, `products`, indexes, RLS, `product-images` bucket & policies)
  3. `supabase/migrations/003_stock_movements.sql` (`stock_movements`, `prevent_direct_stock_update()`, `record_stock_movement()`, RLS & `REVOKE`/`GRANT` rules, `stock_reconciliation` view)
  4. `supabase/migrations/004_dashboard.sql` (`dashboard_summary`, `dashboard_low_stock`, `dashboard_movements_7d` views)
  5. `supabase/migrations/005_seed_support.sql` (`record_stock_movement_core()`, updated `record_stock_movement()`, `seed_stock_movements_batch()` for `service_role`)
  6. `supabase/migrations/006_grants.sql` (explicit `GRANT`s on `public` tables, views, and functions for `service_role` and `authenticated`)
  - **How (SQL Editor)**: Open Supabase Dashboard → **SQL Editor** → **New query** → paste each file in order and click **Run**.
  - **How (Supabase CLI alternative)**:
    ```bash
    npx supabase login
    npx supabase link --project-ref <your-project-ref>
    npx supabase db push
    ```
  - **Verify**: All 6 executions succeed with no errors, and **Database → Tables** shows `profiles`, `categories`, `products`, and `stock_movements`.

### Auth Settings
- [ ] **[BLOCKER]** Confirm Email/Password authentication is enabled.
  - **Where**: Supabase Dashboard → **Authentication → Providers → Email**.
  - **Value**: **Enable Email provider** = ON.
  - **Verify**: Email provider shows **Enabled**.
- [ ] **[RECOMMENDED]** Disable email confirmation (if manually creating non-seeded users via signup).
  - **Where**: Supabase Dashboard → **Authentication → Providers → Email** → **Confirm email** = OFF (note: `seed/seed.ts` sets `email_confirm: true` via the Admin API, so `admin@demo.com` and `staff@demo.com` work either way).
  - **Verify**: Setting saved without error.
- [ ] **[BLOCKER]** Configure Site URL and Redirect URLs.
  - **Where**: Supabase Dashboard → **Authentication → URL Configuration**.
  - **Values**:
    - **Site URL**: `https://<your-vercel-domain>.vercel.app` (use `http://localhost:5173` while testing locally before deploy)
    - **Redirect URLs**:
      - `http://localhost:5173/**`
      - `https://<your-vercel-domain>.vercel.app/**`
  - **Verify**: Both local and Vercel URLs appear under Redirect URLs.

### Storage Bucket & Policies
- [ ] **[BLOCKER]** Verify the `product-images` storage bucket and its 4 policies exist (created by `002_products.sql`).
  - **Where**: Supabase Dashboard → **Storage → Buckets** and **Storage → Policies**.
  - **Expected settings**:
    - Bucket name: `product-images`
    - Visibility: **Public** (`public = true`)
    - Policies on `storage.objects`:
      1. `Public read access for product images` (`SELECT`, `public`)
      2. `Admins can upload product images` (`INSERT`, `authenticated`, `profiles.role = 'admin'`)
      3. `Admins can update product images` (`UPDATE`, `authenticated`, `profiles.role = 'admin'`)
      4. `Admins can delete product images` (`DELETE`, `authenticated`, `profiles.role = 'admin'`)
  - **Verify**: If `002_products.sql` could not create the bucket in your environment, click **New bucket** → name `product-images` → toggle **Public bucket** ON, then re-run lines `154–198` of `002_products.sql`.

### Row-Level Security (RLS) Audit
- [ ] **[BLOCKER]** Confirm RLS is enabled on **all 4 application tables** (0 tables are left unprotected):
  - `public.profiles` — RLS enabled (`001_profiles.sql`)
  - `public.categories` — RLS enabled (`002_products.sql`)
  - `public.products` — RLS enabled (`002_products.sql`)
  - `public.stock_movements` — RLS enabled (`003_stock_movements.sql`; direct `INSERT`/`UPDATE`/`DELETE` also revoked from `anon` and `authenticated`, plus `products.current_stock` direct `INSERT`/`UPDATE` revoked and guarded by `trg_protect_current_stock`)
  - **Views** (`stock_reconciliation`, `dashboard_summary`, `dashboard_low_stock`, `dashboard_movements_7d`): all created `with (security_invoker = true)`, so queries enforce the caller's RLS.
  - **Where to verify**: Supabase Dashboard → **Database → Tables** (every table shows the **RLS Enabled** badge) or run in **SQL Editor**:
    ```sql
    select tablename, rowsecurity
    from pg_tables
    where schemaname = 'public'
    order by tablename;
    ```
  - **Verify**: All 4 tables return `rowsecurity = true`.

### API Keys
- [ ] **[BLOCKER]** Copy your Supabase URL and keys.
  - **Where**: Supabase Dashboard → **Project Settings → API** (or **Data API** / **API Keys** depending on dashboard layout).
  - **Values to copy**:
    - Project URL → `PUBLIC_SUPABASE_URL`
    - `anon` / `public` key → `PUBLIC_SUPABASE_ANON_KEY`
    - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY`
  - **Verify**: You have all 3 non-placeholder strings ready.

---

## 2. Environment Variables

Variables actually read by `src/lib/supabaseClient.ts`, `src/lib/server/supabase.ts`, and `seed/seed.ts`:

| Variable | Scope | Where to get the value | Where to set it |
|---|---|---|---|
| `PUBLIC_SUPABASE_URL` | Public (browser + server) | Supabase → **Project Settings → API → Project URL** | Local `.env` and Vercel **Production** & **Preview** |
| `PUBLIC_SUPABASE_ANON_KEY` | Public (browser + server) | Supabase → **Project Settings → API → `anon` `public` key** | Local `.env` and Vercel **Production** & **Preview** |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** (never browser) | Supabase → **Project Settings → API → `service_role` key** | Local `.env` and Vercel **Production** & **Preview** |

- [ ] **[BLOCKER]** Create your local `.env` file from `.env.example` and populate all 3 values:
  ```bash
  cp .env.example .env
  ```
  - **Where**: Project root (`/home/celeste/francesca/inventory/.env`).
  - **Verify**: `.env` exists locally and has no placeholder strings.
- [ ] **[BLOCKER]** Security check on `SUPABASE_SERVICE_ROLE_KEY`:
  - **Never** prefix it with `PUBLIC_`, never import it in `src/routes/**/*.svelte` or client modules, and never commit `.env` to Git (`.gitignore` ignores `.env` and `.env.*` while keeping `!.env.example`).
  - **Verify**: `rg "SUPABASE_SERVICE_ROLE_KEY" src` only returns `src/lib/server/supabase.ts`.

---

## 3. Seeding and Demo Accounts

- [ ] **[BLOCKER]** Ensure prerequisites are met before seeding:
  - Migrations `001`–`005` have been applied to Supabase.
  - `.env` contains valid `PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
  - Node.js is v22.6+ (current environment is `v26.13.1`, which runs `.ts` natively via `package.json`).
- [ ] **[BLOCKER]** Run the idempotent seed script:
  ```bash
  npm run seed
  ```
  *(Executes `node --env-file-if-exists=.env seed/seed.ts`, which calls `runDemoSeed` in `src/lib/server/seedDemo.ts`.)*
  - **Expected terminal output**:
    - `categories: 7`
    - `products: 48` (hardware items in INR across 7 categories)
    - `movements: <~260–310>` (60 days of weekend-heavy sales, periodic restocks, and today's activity)
    - `lowStockCount: 6` (`FST-HBM10` at `0`, plus `PLB-CPVC34-M`, `ELC-FR25-M`, `PNT-PRM1L`, `PTL-MCD4`, `ADH-EPX100`)
    - Prints Demo Admin and Demo Staff emails/password.
- [ ] **[BLOCKER]** Verify demo users and roles in Supabase:
  - **Where**: Supabase Dashboard → **Authentication → Users** and **Table Editor → `profiles`**.
  - **Expected rows in `profiles`**:
    - `admin@demo.com` — `role: admin` — `full_name: Aarav Mehta (Owner)`
    - `staff@demo.com` — `role: staff` — `full_name: Priya Nair (Staff)`
    - Demo password for both (defined in `src/lib/server/seedDemo.ts` and shown on `/login`): **`Demo@1234`**
  - **Verify**: Both users show **Confirmed** in Auth and exact roles in `profiles`.
- [ ] **[RECOMMENDED]** Confirm safe reset/re-run behavior:
  - Re-running `npm run seed` or clicking **Reset demo data** in `/settings` (admin-only) wipes `stock_movements`, `products`, and `categories`, preserves/updates the two demo auth users (so an active admin session is not logged out), and rebuilds all 48 products and 60 days of movements atomically via `seed_stock_movements_batch`.

---

## 4. Vercel Deployment

- [ ] **[BLOCKER]** Initialize Git and push to a remote repository (the workspace currently has no `.git` directory):
  ```bash
  git init
  git add .
  git status   # Confirm .env is NOT listed!
  git commit -m "Initial inventory management app"
  git remote add origin <your-github-repo-url>
  git push -u origin main
  ```
  - **Where**: Local terminal & GitHub/GitLab/Bitbucket.
  - **Verify**: Remote repository shows all files and does **not** contain `.env` or `node_modules`.
- [ ] **[BLOCKER]** Import and deploy on Vercel:
  - **Where**: [Vercel Dashboard](https://vercel.com/new) → **Add New… → Project** → import your repository.
  - **Build & Output settings**:
    - **Framework Preset**: `SvelteKit`
    - **Build Command**: `npm run build` (uses `vite.config.ts` with `@sveltejs/adapter-vercel`)
    - **Output Directory**: leave default (handled by `@sveltejs/adapter-vercel`)
    - **Node.js Version**: `22.x` or `24.x` (default active LTS in Vercel)
  - **Environment Variables** (set for **both** `Production` and `Preview`):
    - `PUBLIC_SUPABASE_URL`
    - `PUBLIC_SUPABASE_ANON_KEY`
    - `SUPABASE_SERVICE_ROLE_KEY`
  - **Verify**: Deployment completes with status **Ready** and assigns an `https://<project>.vercel.app` URL.
- [ ] **[BLOCKER]** Update Supabase Auth URLs with the live Vercel URL:
  - **Where**: Supabase Dashboard → **Authentication → URL Configuration** → update **Site URL** and **Redirect URLs** with `https://<project>.vercel.app/**`.
  - **Verify**: Logging in on the live Vercel URL succeeds and redirects to `/dashboard`.
- [ ] **[RECOMMENDED]** Verify HTTPS and optionally attach a custom domain:
  - **Where**: Vercel Project → **Settings → Domains**.
  - **Verify**: Opening `https://<your-domain>` shows a valid TLS padlock, `https://.../manifest.webmanifest` returns HTTP `200`, and `https://.../sw.js` registers cleanly.

---

## 5. Manual Testing on Your Side

### Admin Functional Test Script (sign in as `admin@demo.com` / `Demo@1234`)
- [ ] **[BLOCKER]** **Auth**: Visit `/` → redirects to `/login` → click **Use Admin Demo** → **Sign in** → lands on `/dashboard`; test **Log out** → redirects to `/login` and visiting `/dashboard` redirects back to `/login`.
- [ ] **[BLOCKER]** **Dashboard**: Verify 4 cards (`48` total products, ₹ stock value, `6` low-stock items, today's stock out), 7-day grouped bar chart renders, welcome banner dismisses and stays dismissed on reload, and clicking **Stock In** on a low-stock alert opens `/stock/in?product=<id>` preselected.
- [ ] **[BLOCKER]** **Categories (`/settings/categories`)**: Create a category → rename it → attempt to delete a category in use (blocked with count message) → delete the unused test category.
- [ ] **[BLOCKER]** **Products (`/products`)**:
  - Search by name and by SKU, filter by category, check pagination (`20` per page → 3 pages for 48 items).
  - Add a new product (upload optional image to verify `product-images` bucket) → try duplicate SKU (shows clear unique-SKU error) → edit product (note `current_stock` is read-only).
  - Archive product via confirm dialog → toggle **Show archived** → **Restore** it.
- [ ] **[BLOCKER]** **Stock In & Stock Out**:
  - On `/stock/in`: search product, enter decimal/integer quantity, submit → green success toast appears and stock updates.
  - On `/stock/out`: pick a product with low/known stock, try entering quantity **greater than** available stock → client warning disables submit; also verify server blocks negative stock. Record a valid Stock Out below `low_stock_threshold` → refresh `/dashboard` and confirm the item appears in **Low-stock alerts**.
- [ ] **[BLOCKER]** **History (`/stock/history`)**: Filter by product, type (`in`/`out`), and date range; verify actor name/email displays for each row and pagination works.
- [ ] **[BLOCKER]** **Reports (`/reports`)**:
  - Check **Current Stock** (shows Cost, Stock Value, and Total ₹ at bottom), **Low Stock** (sorted by deficit), and **Movements & Top Items** (30-day default, presets `Today` / `7 days` / `30 days` / `This month`, type/category filters, Top 10 moving items).
  - Click **Export CSV** on each report → confirm downloaded filename includes today's date (`YYYY-MM-DD`) and opens cleanly in Excel/Sheets.
  - Click **Print / Save PDF** → verify print preview hides header/filter bars and formats cleanly.
- [ ] **[BLOCKER]** **Reset Demo Data (`/settings`)**: Click **Reset demo data** → confirm in dialog → wait for toast → verify `/products` returns to `48` items and `/dashboard` returns to `6` low-stock alerts.

### Staff Role & Route Guard Test Script (sign in as `staff@demo.com` / `Demo@1234`)
- [ ] **[BLOCKER]** **Route guards (direct URL checks)**: While signed in as `staff@demo.com`, manually navigate to:
  - `/products/new` → returns `403`
  - `/products/<any-product-id>/edit` → returns `403`
  - `/settings` → returns `403`
  - `/settings/categories` → returns `403`
  - `POST /api/admin/reset-demo` (via browser DevTools `fetch('/api/admin/reset-demo', { method: 'POST' })`) → returns `403` JSON
- [ ] **[BLOCKER]** **Staff UI restrictions**:
  - Header nav hides **Settings**.
  - `/products` hides **+ Add product**, **Edit**, **Archive**, and **Restore**.
  - `/reports` **Current Stock** hides **Cost** and **Stock value** columns (both in the HTML table and inside the exported CSV).
  - Staff **can** perform `/stock/in`, `/stock/out`, `/stock/history`, `/dashboard`, and `/reports`.

### Real Phone & PWA Pass (375px viewport)
- [ ] **[RECOMMENDED]** **Android Chrome PWA install**: Open the live Vercel HTTPS URL in Chrome → tap `⋮` menu → **Install app** (or **Add to Home screen**) → verify home-screen icon, standalone window (no URL bar), and theme color `#171717`.
- [ ] **[RECOMMENDED]** **iOS Safari PWA install**: Open the live Vercel HTTPS URL in Safari → tap **Share** → **Add to Home Screen** → verify icon and launch in standalone mode.
- [ ] **[RECOMMENDED]** **Mobile layout audit at 375px width**: Check `/login`, `/dashboard`, `/products`, `/products/new`, `/stock/in`, `/stock/out`, `/stock/history`, `/reports`, `/settings`, and `/settings/categories`:
  - No horizontal page overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
  - Nav bar scrolls cleanly, buttons/inputs meet `>= 44px` tap targets, numeric decimal keypad opens for quantity fields (`inputmode="decimal"`), sticky bottom submit buttons work on `/stock/in`, `/stock/out`, and product form.
  - Loading skeletons and empty states (try searching an unmatched query like `zzzz`) render cleanly.

### Database Integrity Check
- [ ] **[BLOCKER]** Run the 20-movement automated SQL verification script (`supabase/verify_stock_movements.sql`):
  - **Where**: Supabase Dashboard → **SQL Editor** → paste `supabase/verify_stock_movements.sql` → **Run**.
  - **Expected result**: Notice `PASSED: 20 random movements recorded, negative stock blocked, 0 discrepancies in stock_reconciliation.` and all 3 `__V-*` preview rows show `discrepancy = 0` before `ROLLBACK;`.
- [ ] **[BLOCKER]** Verify live seeded/tested inventory reconciliation in **SQL Editor**:
  ```sql
  select product_id, sku, name, current_stock, calculated_stock, discrepancy
  from public.stock_reconciliation
  where discrepancy <> 0;
  ```
  - **Expected result**: **0 rows returned** (meaning every product's `current_stock` equals the exact sum of its `stock_movements`).

---

## 6. Security and Cleanup Before Sharing

- [ ] **[RECOMMENDED]** Decide on public demo exposure:
  - `src/routes/(auth)/login/+page.svelte` displays `admin@demo.com`, `staff@demo.com`, and `Demo@1234` with one-click fill buttons. Keep this **only** for a public sandbox demo; remove the Demo Credentials card and change passwords before using with real business data.
- [ ] **[RECOMMENDED]** Review Supabase Auth rate limits & CORS:
  - **Where**: Supabase Dashboard → **Authentication → Rate Limits** (verify default email/token rate limits are active) and **Project Settings → API** (no wildcard custom CORS needed; app uses same-origin SvelteKit server routes).
- [ ] **[RECOMMENDED]** Audit console logs & unused files:
  - `rg "console\.(log|warn|error)" src seed` shows `console.log`/`console.error` only in CLI `seed/seed.ts` (note `seed/seed.ts` logs `DEMO_PASSWORD` to your local terminal when run — clear terminal history if recording).
  - Run `npm run check && npm run lint` locally and fix/verify any warnings, then check browser DevTools Console on every route for zero runtime/network errors.
  - Note: `src/routes/+page.svelte` has unused placeholder markup (`Inventory app`) because `src/routes/+page.server.ts` always redirects `/`; harmless, or delete `+page.svelte` if desired.
- [ ] **[BLOCKER]** Verify `.env` was never committed to Git history:
  - Once you run `git init`, verify with:
    ```bash
    git log --all --full-history -- .env
    ```
  - **If `.env` is ever accidentally committed or pushed**:
    1. Immediately rotate `SUPABASE_SERVICE_ROLE_KEY` (and regenerate `anon` key if needed) in Supabase Dashboard → **Project Settings → API**.
    2. Update `.env` locally and Vercel **Environment Variables**, then trigger a redeploy.
    3. Scrub `.env` from Git history (`git filter-repo --invert-paths --path .env`) and force-push.

---

## 7. Demo Recording and Sharing

### 60-Second Demo Video (`docs/demo-script.md`)
- [ ] **[RECOMMENDED]** Record a 60-second walkthrough (tools: **OBS Studio**, **Loom**, **Screenity** Chrome extension, macOS **QuickTime**, or **CleanShot X**) at 1080p or mobile 375px + desktop side-by-side:
  - **0:00–0:12 — Login & Dashboard**: Open `/login`, click **Use Admin Demo** → **Sign in**, show the 4 KPI cards (`₹` value, `6` low-stock items), 7-day chart, and red **Low-stock alerts**.
  - **0:12–0:26 — Add Product**: Click **Products → + Add product**, create `Brass Padlock 50mm` (`HTL-PAD50`, `Hand Tools`, `pcs`, cost `180`, selling `260`, threshold `5`) → **Create product** → show `0 pcs` + red **Low stock** badge.
  - **0:26–0:42 — Stock In, Stock Out & Guard**: Open **Stock In**, add `10 pcs` to `Brass Padlock 50mm` (toast shows `10 pcs`). Switch to **Stock Out**, type `15` first to briefly show the negative-stock block, then enter `7` (`Sale`) → **Record Stock Out** (`3 pcs` left).
  - **0:42–0:52 — Live Alert**: Open **Dashboard** → show `Brass Padlock 50mm` in **Low-stock alerts** (`3 pcs / min 5 pcs`).
  - **0:52–1:00 — Reports & Reset**: Open **Reports**, switch to **Movements & Top Items**, click **Export CSV** (show file downloaded) and optionally mention **Print / Save PDF** + **Settings → Reset demo data**.

### README Final Pass & Screenshots
- [ ] **[RECOMMENDED]** Capture 4 clean screenshots (desktop + 375px mobile) and save them under `docs/screenshots/` (e.g., `dashboard.png`, `products-mobile.png`, `stock-out.png`, `reports.png`), then embed them and add live Vercel URL + demo login instructions to `README.md`.

### Publishing & Portfolio
- [ ] **[RECOMMENDED]** Publish on GitHub & Portfolio:
  - **GitHub description**: *"Mobile-first hardware inventory management system built with SvelteKit, Tailwind CSS, Supabase (Postgres RLS + atomic RPCs), Chart.js, and PWA support."*
  - **GitHub topics**: `sveltekit`, `typescript`, `tailwindcss`, `supabase`, `postgresql`, `inventory-management`, `pwa`, `chartjs`, `vercel`
  - **Case-study outline**:
    1. **Problem**: Small hardware shops overwrite stock counts directly, losing audit history and allowing negative stock race conditions.
    2. **Architecture**: Append-only `stock_movements` ledger + Postgres `record_stock_movement` (`FOR UPDATE` row lock, `REVOKE` direct stock updates, `security_invoker` views).
    3. **Role-Based Access & Reporting**: Server hooks + Supabase RLS separating `admin` and `staff`, hiding cost/valuation from staff, and streaming RFC 4180 CSV exports.
    4. **Demo Polish**: Deterministic 48-SKU / 60-day hardware seed in INR, one-click admin demo reset, 375px mobile UX, and installable PWA.

---

## 8. Known Gaps & Assumptions to Confirm

- **[Gap]** `npm run check` (`svelte-check`) failed earlier in Phase 0 with missing type declarations for `$env/dynamic/public` and `$env/dynamic/private` under `@sveltejs/kit` `^3.2.0` (`"extends": "$app/tsconfig"`), and neither `npm run check` nor `npm run lint` was re-run after Phase 6 edits (`npm run build` passed).
- **[Gap]** No live Supabase instance, Vercel deployment, `npm run seed`, SQL verification script, or mobile device PWA install was run by the agent; all runtime database, auth, storage, CSV download, and print checks remain unverified until you run them.
- **[Minor Copy Mismatch]** `src/lib/server/seedDemo.ts` seeds **48** hardware products across 7 categories, while the description text in `src/routes/(app)/settings/+page.svelte` and `docs/demo-script.md` refers to a *"50-item"* dataset.
- **[Assumption — UTC vs. Local Time]** `004_dashboard.sql` (`dashboard_summary`, `dashboard_movements_7d`), `src/routes/(app)/stock/history/+page.server.ts`, and `src/lib/server/reports.ts` compute day boundaries in **UTC**, whereas demo prices are in INR (`IST` is UTC+5:30). Movements near midnight IST may fall on the previous UTC day.
- **[Assumption — Staff Cost Visibility]** On `/reports`, `cost_price` and `stock_value` are strictly omitted for `staff` on the server and in CSV exports. However, on `/products` (`src/routes/(app)/products/+page.svelte`), `cost_price` is still displayed in the product table/card for all authenticated users.
- **[Minor Behavior — Storage Cleanup]** Uploading a replacement image or checking *Remove current image* in `ProductForm` updates/clears `products.image_url`, but does not delete the orphaned file from the `product-images` Storage bucket.
- **[Minor Setup Note]** SvelteKit + `@sveltejs/adapter-vercel` is configured inside `vite.config.ts` (there is no `svelte.config.js` or `vercel.json`), and `src/routes/+page.svelte` contains unused placeholder text superseded by `src/routes/+page.server.ts` redirects.
