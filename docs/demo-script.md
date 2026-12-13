# 60-Second Demo Script — Kerala Kitchen Stock

Goal: Show a restaurant owner or cook how the app works on a phone in under 60 seconds.

## 0:00 – 0:12 | Owner Login & Dashboard
1. Open `/login`.
2. Tap **Owner Demo** (`admin@demo.com` / `Demo@1234`) and tap **Sign in**.
3. Land on `/dashboard` — show the 4 cards (Total items, Stock value in ₹, Low-stock items, Used today), the 7-day chart, and the **Low-stock alerts** list (such as *Jeerakasala Biryani Rice*, *Pure Coconut Oil*, *Fresh Curry Leaves*).

## 0:12 – 0:26 | Add a Kitchen Item
1. Tap **Items** in the menu, then **+ Add item**.
2. Enter: Name `Kappa (Tapioca)`, Category `Vegetables and Greens`, Unit `kg`, Price paid per unit `38`, Low-stock alert at `10`.
3. Tap **Add item** — it appears immediately at `0 kg` with an **Out of stock** badge (no SKU or selling price needed).

## 0:26 – 0:42 | Stock In & Kitchen Usage
1. Open **Stock In**, tap `Kappa (Tapioca)`, enter `25`, keep **Purchase**, and tap **Save Stock In** (toast confirms `25 kg` in store).
2. Switch to **Stock Out**, pick `Kappa (Tapioca)`, enter `18`, tap **Used in kitchen**, and tap **Save Stock Out** (`7 kg` left, below the `10 kg` alert level).
3. Note that entering `20` when only `7 kg` remain blocks negative stock automatically.

## 0:42 – 0:52 | Low-Stock Alert Shortcut
1. Tap **Dashboard** — `Kappa (Tapioca)` appears in **Low-stock alerts** (`7 kg / min 10 kg`) with a one-tap **Stock In** button.

## 0:52 – 1:00 | Reports & Reset
1. Tap **Reports**, check **Current Stock** (with ₹ value) or **Usage & Top Items** (Top 10 most used items).
2. Tap **Export CSV** or **Print / Save PDF**.
3. *(Optional)* In **Settings → Reset demo data**, reset back to the 54-item Kerala restaurant dataset anytime.
