# Kerala Kitchen Stock

Mobile-first kitchen and store stock tracker built for small Kerala restaurants with SvelteKit, Tailwind CSS, shadcn-svelte, Chart.js, and Supabase, configured for Vercel deployment.

## Features

- **Simple Owner & Staff logins**: `Owner` (`admin` in DB) manages items, categories, reports with stock values, and demo reset; `Staff` (`staff` in DB) can view items/reports and log Stock In / Stock Out.
- **No-SKU item catalog**: Track items with `kg`, `g`, `litre`, `ml`, `pcs`, `dozen`, `packet`, and `bunch`, optional price paid per unit (₹), low-stock alert levels, optional supplier, and photo upload.
- **Tamper-safe stock ledger**: All changes go through `record_stock_movement` with `FOR UPDATE` locking and negative-stock blocking for purchases, kitchen use, wastage, staff food, supplier returns, and adjustments.
- **Dashboard, Alerts & Reports**: Low-stock restock list, 7-day movement chart, top 10 most used items, CSV download, and print/PDF support.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create your environment file:
   ```bash
   cp .env.example .env
   ```
   Fill in `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` from your Supabase project settings. Never expose `SUPABASE_SERVICE_ROLE_KEY` to the client.

3. Run Supabase migrations `001_profiles.sql` through `007_kerala_restaurant.sql` in `supabase/migrations/` in order.

4. Seed the 54 Kerala restaurant items, 9 categories, 2 months of usage, and demo accounts:
   ```bash
   npm run seed
   ```

5. Start the dev server:
   ```bash
   npm run dev
   ```

6. Build for production:
   ```bash
   npm run build
   ```

## Deploy to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [Vercel](https://vercel.com) (framework preset: SvelteKit).
3. Add `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in **Project Settings → Environment Variables**.
4. Deploy. The app uses `@sveltejs/adapter-vercel`.
