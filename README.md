# Inventory App

Mobile-first inventory management web app built with SvelteKit, Tailwind CSS, shadcn-svelte, and Supabase, configured for Vercel deployment.

## LOCAL SETUP

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create your environment file:
   ```bash
   cp .env.example .env
   ```
   Fill in `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` from your Supabase project settings. Never expose `SUPABASE_SERVICE_ROLE_KEY` to the client.

3. Start the dev server:
   ```bash
   npm run dev
   ```

4. Type-check and build:
   ```bash
   npm run check
   npm run build
   ```

## Deploy to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [Vercel](https://vercel.com) (framework preset: SvelteKit).
3. Add `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in **Project Settings → Environment Variables**.
4. Deploy. The app uses `@sveltejs/adapter-vercel`.
# Inventory-Management-System
