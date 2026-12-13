# Kerala Kitchen Stock

Mobile-first kitchen inventory, FEFO perishables, and closing-count tracker for small Kerala restaurants. **[Live Demo](https://simplyims.vercel.app/)** · **[Demo Video]([DEMO_VIDEO_URL])**

![SvelteKit](https://img.shields.io/badge/SvelteKit-FF3E00?style=flat-square&logo=svelte&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

![Kerala Kitchen Stock dashboard](docs/screenshots/hero.png)

## The problem

Small Kerala restaurants often track kitchen supplies on paper slips or from memory, leading to surprise stockouts mid-service and unnoticed spoilage. Kerala Kitchen Stock gives owners and kitchen staff an installable mobile web app to log deliveries, monitor use-before dates, run physical closing counts, and spot missing stock or wastage.

## Features

- Prevent stockouts with a mobile dashboard showing low-stock alerts, a 7-day movement chart, and items expiring in 2 days.
- Keep an exact audit trail by recording purchases, kitchen use, wastage, staff meals, and returns through one append-only ledger.
- Rotate perishables first with optional use-before dates and automatic oldest-expiry-first (`stock_batches`) deduction.
- Catch unrecorded waste or shrinkage using category-grouped Closing Counts that produce daily and per-item variance reports.
- Track items with practical units (`kg`, `g`, `litre`, `ml`, `pcs`, `dozen`, `packet`, `bunch`) and optional photos without manual SKUs.
- Export streaming CSV or print-ready PDF reports for stock, restock lists, wastage, top-used items, and variance, hiding cost prices from Staff.

## How it works

```mermaid
flowchart LR
  UI["SvelteKit PWA (Owner / Staff)"] --> Hooks["hooks.server.ts (Auth & Role Guards)"]
  Hooks --> Loaders["Server Loaders & Form Actions"]
  Hooks --> Export["Streaming CSV (/reports/export)"]
  Loaders -->|"record_stock_movement RPC"| Ledger["Postgres Row Lock + FEFO Batches"]
  Ledger --> DB[("Supabase Postgres + RLS & Storage")]
  Loaders --> DB
  Export --> DB
```

- Direct table writes on `stock_movements` and `stock_batches` are revoked from users, and trigger `trg_protect_current_stock` blocks updates to `products.current_stock` outside `record_stock_movement_core()`, which takes a `FOR UPDATE` row lock, rejects negative stock, and consumes earliest `use_before` batches first.
- Dashboard summaries, expiry alerts, and `stock_reconciliation` checks run inside Postgres views with `security_invoker = true` and load concurrently via `Promise.all` instead of shipping full tables to the browser.
- Report exports stream 500-row batches over a `ReadableStream`, escape spreadsheet formula prefixes in `escapeCsvCell()`, and omit `cost_price` and `stock_value` whenever `profiles.role` is `staff`.

## Quick start

**Prerequisites:** Node.js 20.6+, npm, and a Supabase project (Vercel deploys via `@sveltejs/adapter-vercel` in `vite.config.ts`).

```bash
git clone https://github.com/francescaClementine/Inventory-Management-System.git
cd Inventory-Management-System
npm install
cp .env.example .env
```

| Variable                    | Purpose & Where to Get It                                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------------------------- |
| `PUBLIC_SUPABASE_URL`       | Supabase project URL (**Project Settings → API**)                                                         |
| `PUBLIC_SUPABASE_ANON_KEY`  | Public anon key for auth and RLS queries (**Project Settings → API**)                                     |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only secret key for `npm run seed` and owner demo reset (**Project Settings → API**; keep private) |

Run SQL migrations `001_profiles.sql` through `008_perishables.sql` in `supabase/migrations/` in order in the Supabase SQL Editor, then seed and run locally:

```bash
npm run seed
npm run dev
```

Demo accounts created by `npm run seed` (also in **Quick Demo Login** on `/login`):

- **Owner (`admin`)**: `admin@demo.com` / `Demo@1234`
- **Staff (`staff`)**: `staff@demo.com` / `Demo@1234`

## Roadmap

- [ ] Offline write queue in `static/sw.js` to sync Stock In / Out entries after kitchen connectivity drops.
- [ ] Camera barcode and QR label scanning inside item and movement pickers.
- [ ] Multi-branch store support with branch-level stock isolation and transfers.
- [ ] Purchase order tracking linking low-stock restock lists to supplier deliveries.

## Author

**[YOUR_NAME]** · [GitHub]([GITHUB]) · [LinkedIn]([LINKEDIN])
