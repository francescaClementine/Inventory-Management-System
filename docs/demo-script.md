# 60-Second Demo Script — Hardware Inventory App

Goal: Show a stranger how the app works end-to-end in under 60 seconds.

## 0:00 – 0:12 | Login & Dashboard Overview
1. Open the app URL (`/login`).
2. Click **Use Admin Demo** (`admin@demo.com` / `Demo@1234`) and tap **Sign in**.
3. Land on `/dashboard` — point out the 4 live KPI cards (Total products, Total stock value in ₹, Low-stock items, Today's stock out), the 7-day Stock In vs Stock Out chart, and the red **Low-stock alerts** panel.

## 0:12 – 0:26 | Add a Product
1. Tap **Products** in the navigation bar, then **+ Add product**.
2. Fill in a sample item: e.g. Name `Brass Padlock 50mm`, SKU `HTL-PAD50`, Category `Hand Tools`, Unit `pcs`, Cost `180`, Selling `260`, Low-stock threshold `5`.
3. Tap **Create product** and show it appears in the searchable catalog with `0 pcs` and a red **Low stock** badge.

## 0:26 – 0:42 | Stock In & Stock Out -> Trigger Alert
1. Open **Stock In**, pick `Brass Padlock 50mm`, enter quantity `10`, and tap **Record Stock In** (toast confirms `10 pcs` in stock).
2. Switch to **Stock Out**, pick `Brass Padlock 50mm`, enter quantity `7`, select reason **Sale**, and tap **Record Stock Out** (now `3 pcs` left, below threshold `5`).
3. Note that attempting to stock out `10` when only `3` remain is blocked immediately to prevent negative stock.

## 0:42 – 0:52 | See the Low-Stock Alert
1. Tap **Dashboard** — `Brass Padlock 50mm` now appears in **Low-stock alerts** with `3 pcs / min 5 pcs` and a one-tap **Stock In** shortcut.

## 0:52 – 1:00 | Open & Export a Report
1. Tap **Reports**, view **Current Stock** (with ₹ valuation) or **Movements & Top Items** (last 30 days + Top 10 moving items).
2. Click **Export CSV** to download a dated CSV or **Print / Save PDF** for a clean print-ready sheet.
3. *(Optional)* Mention **Settings → Reset demo data** restores the 50-item hardware dataset anytime.
