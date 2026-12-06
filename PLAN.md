# PK Apparel stock: plan

Ready jeans from stock on hand, sold by set to shops and wholesalers in Pakistan, at `https://www.stock.pkapparel.com`.
It is the stock module that was part of pkapparel.com until 2026-12-01, brought back as a project of its own: its own
website, API, database, staff and buyer accounts. It shares nothing with the wholesale website (pkapparel.com) or the
retail shop (www.retail.pkapparel.com) apart from the links in decision 12.

Last updated 2026-12-06.

## Decisions

| # | Topic | Decision |
|---|---|---|
| 1 | Address | `https://www.stock.pkapparel.com`, with www like the retail shop (owner, 2026-12-06); `stock.pkapparel.com` redirects to it. The admin at `/admin` in the same website |
| 2 | API address | `stock-api.pkapparel.com` |
| 3 | Projects | Two folders, each its own GitHub repository and deployment, like the retail shop: `pkapparel-stock` (website, Vercel) and `pkapparel-stock-apis` (API, on the same cPanel hosting as the other APIs) |
| 4 | Database | Its own MySQL database. Nothing is read from the wholesale or retail databases. |
| 5 | Who can visit | Everyone: no country is blocked or redirected (not even IN, CN, BD) |
| 6 | Market | Prices in Pakistani rupees, delivery within Pakistan only, as before. Buyers abroad can look but not order. |
| 7 | Buyers | Shops and wholesalers: sign-up asks for the shop name, city, phone and business type (retailer or wholesaler), as before |
| 8 | Selling | By set only, as before: one set per listing (waist sizes with the pieces of each), priced per piece; stock counted in sets |
| 9 | Accounts | Stock's own buyer accounts; no shared login with the wholesale website or the retail shop |
| 10 | Staff | Stock's own staff accounts, "admin only": no roles, every account can use everything |
| 11 | Copy from wholesale | Dropped. Listings are added by hand or from a CSV file. |
| 12 | Links | A "Stock" link in the headers of pkapparel.com and the retail shop. Old `pkapparel.com/stock…` addresses redirect permanently to the same page on www.stock.pkapparel.com. No links back from stock, no footer links. |
| 13 | Email | `stock@pkapparel.com`, the stock's own mailbox (owner, 2026-12-06): the emails are sent from it, and it is the contact email buyers see and the team's notices go to |

## As before (the old module's rules, kept)

- **Listings** are in a department (Men, Women, Boys…) and a category (Jeans, Cotton pants…), which staff manage. One colour per listing. A listing needs a shown colour with a photo before it is shown.
- **Orders** are placed online from the cart: cargo to the buyer's city (we book it, the buyer pays the cargo company on arrival) or collected by the buyer.
- **Payment** in full before dispatch, by bank transfer, JazzCash or Easypaisa. The buyer reports it with the transaction ID and a slip; staff confirm it, which takes the sets out of stock. Stock is not held for an unpaid order.
- **Unpaid orders** get one reminder after 2 days, naming the last day to pay, and are cancelled the day after it (7 days to pay, counting the day the order is placed: a setting). An order with a reported payment, or partly paid, is left for staff.
- **Returns** within 7 days for faults, wrong sizes or colours (terms page).
- **Admin:** listings, colours and photos, stock changes with their history, stock counts from a CSV file, new listings from a CSV file, the stock report, orders and payments, buyers, settings (company, contact, stock rules, payment accounts), the terms and privacy pages, staff accounts.

## My readings (say if any is wrong)

- **Starting data:** departments Men, Women, Boys; categories Jeans and Cotton pants (as the old module's migration 0032).
- **Addresses:** the old pages without `/stock` in front: `/men`, `/men/{listing}`, `/cart`, `/account`…; the men's department is the home page, as `/stock` was.
- **Contact:** the phone and WhatsApp start as pkapparel.com's (+92 3 000-911-000); staff can change them.
- **Analytics:** Google Analytics, switched on by an ID in Vercel (the old privacy text mentions it).
- **Search engines:** the site can be indexed only once `SITE_INDEXABLE=true` is set, as with the retail shop.

## Phases

0. Both projects set up: API health check and migrations, website holding page, staff login and admin layout.
1. Listings and stock: departments, categories, listings, colours and photos, stock changes, CSV tools, report; the shop pages.
2. Buyers and orders: sign-up and login, addresses, cart, checkout, payments and their review, cargo or collection, cancellation, emails, receipts, the daily job; admin orders, buyers and settings; terms, privacy, how to order, contact.
3. Launch: sitemap, robots, structured data, a fresh-database rehearsal, `LAUNCH.md`.
4. Links: the "Stock" link in the wholesale and retail headers, and the `/stock` redirect on pkapparel.com. Left uncommitted, to deploy only once www.stock.pkapparel.com is live.

## Progress

- **API (`pkapparel-stock-apis`), 2026-12-05:** phases 0–2 written and tested: 5 migrations, the stock, buyer accounts, cart, orders, payments with slips and PDF receipts, the order workflow, emails, the daily job, the admin dashboard, buyers and settings. 63 tests pass on a fresh MySQL database. Added since the old module: at most 10 orders and 10 payment reports an hour per account (the site is now open to everyone), and PHPMailer 7.4 (6.x has security advisories).
- **API, 2026-12-06:** the payment reminder names the last day to pay; the business type "retailer" reads "Shopkeeper", as on the website; the tests set their own `WEB_URL`, so they pass on any computer. 63 tests pass.
- **Website (`pkapparel-stock`), 2026-12-06:** phases 0–3 done: the shop, buyer accounts, cart and checkout, orders and payments, and the admin (without staff roles or the copy from wholesale). Sitemap, robots and structured data checked; type check, lint and build clean. Walked through in a browser against a local API: sign-up, a cargo order, the payment slip, confirmation, sending, delivery and the PDF receipt, and a collection order cancelled by the buyer. A fresh database takes the 5 migrations and the first staff account. `LAUNCH.md` has the launch steps.
- **Phase 4, 2026-12-06:** done, left uncommitted. pkapparel-web: the Stock link in the header and the phone menu, and the permanent redirects of `/stock` and `/stock/…`; from 1024 to 1279 px wide the logo's tagline is hidden so the header fits. pkapparel-retail: the Stock link in the header and the phone menu.
- **Open, the owner's choice:** whether the terms keep "an order can also be sent on WhatsApp"; a Google Tag Manager container for the site (step 6 of `LAUNCH.md`).
