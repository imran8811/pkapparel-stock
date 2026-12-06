# PK Apparel stock website

www.stock.pkapparel.com: ready men's and boys' jeans from stock on hand, sold by set to shops and wholesalers, with their
accounts and orders, and the staff admin panel. It is built with Next.js 16.4 (App Router, TypeScript, Tailwind CSS v4,
shadcn/ui) with Cache Components.

It is a project of its own. **All data comes from the stock API** (the `pkapparel-stock-apis` repository). It shares
nothing with the wholesale website (pkapparel.com) or the retail shop (www.retail.pkapparel.com) and their APIs.
This app calls the API only from its server, through `lib/api.ts`, sending the shared client key, so the API address and
key never reach browsers.

The plan and the owner's decisions are in [PLAN.md](PLAN.md). Deploying and launching: [LAUNCH.md](LAUNCH.md).

## Requirements

- **Node.js 20.9+**
- **The stock API,** running and reachable at `API_URL`.

## Set up locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. Start the API, then run `npm run dev`.
4. Open http://localhost:3000.
   - The admin panel is at `/admin`. The first staff account is made in the API repository with
     `php bin/create-staff.php`; staff add the others under *Staff accounts*.

**Change `.env.local` rather than overriding variables on the command line** (e.g. `API_URL=… npm run dev`). A mismatch
puts the browser into an endless reload loop.

## Commands

| Task | Command |
|---|---|
| Development server | `npm run dev` |
| Type-check | `npx tsc --noEmit` (after adding routes, run `npx next typegen` first) |
| Lint | `npm run lint` |
| Production build | `npm run build` |
| Run the production build | `npm start` |

**About the production build:** the build prerenders pages, so **the API must be reachable while building**. The
`/uploads` proxy target is fixed at build time, so rebuild after changing `API_URL`.

## Configuration (`.env.local`)

`.env.local` holds secrets, so it is never committed. The template is `.env.example`.

| Variable | Meaning |
|---|---|
| `API_URL` | Where the stock API runs: `https://stock-api.pkapparel.com`, or `http://127.0.0.1:8090` locally. Also where `/uploads/*` (photos) is passed on to, fixed at build time. |
| `API_CLIENT_KEY` | Must equal `CLIENT_KEY` in the API's `.env` |
| `NEXT_PUBLIC_SITE_URL` | The public address of the site, used for canonical URLs, the sitemap and Open Graph |
| `SITE_INDEXABLE` | `true` only on the live site after launch. Otherwise every page is `noindex` and `robots.txt` blocks crawlers. |
| `NEXT_PUBLIC_GTM_ID` | Optional: a Google Tag Manager container (`GTM-…`); GA4 is set up inside it. Empty: no analytics. Rebuild after changing it. |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | Optional: the codes from Google Search Console and Bing Webmaster Tools ("HTML tag" verification, the `content` value only) |

## How it works

- **Open to everyone:** no country is blocked or redirected (owner decision 2026-12-04). Prices are in rupees and
  orders are delivered within Pakistan only.
- **Brand:** the PK Apparel logo (`components/brand/logo.tsx`) and the design tokens in `app/globals.css` are the same
  as pkapparel.com's.
- **Security headers** (`next.config.ts`): a Content-Security-Policy without per-request nonces, so pages stay static.
  Everything loads from this domain, except Google Tag Manager when `NEXT_PUBLIC_GTM_ID` is set (its addresses are then
  added); adding another third-party script, font or frame means adding it to the policy. On an `https://` site URL,
  also HSTS (one year, this subdomain only) and `upgrade-insecure-requests`.
- **The shop (`app/(shop)`)**, with its header and footer in `components/stock/`:
  - Pages: the men's listings on the home page (`/`; `/men` redirects there with its filters), the other departments at
    `/{department}` (e.g. `/boys`), a listing at `/{department}/{listing}`, and `/how-to-order`, `/contact`, `/terms`
    and `/privacy` (the API's `terms` and `privacy` pages, edited under *Terms & privacy*).
  - **One set per listing:** the waist sizes with the pieces of each, priced per piece in rupees. A set costs its pieces
    times the piece price (12 × Rs 980 = Rs 11,760), shown next to it on cards, listing pages, the cart and orders.
    Stock is counted in sets. Each color is a listing of its own; a listing's title is "{name} in {color}".
  - **Listings** (`components/stock/stock-listing.tsx`): the filters in a sidebar (department, category, size, fit, fabric; every
    option a link), which opens from a *Filters* button on phones and tablets. The sort order: *Newest* by default (in
    stock first, the newest first), *Featured*, or by price.
  - **Caching:** public data is cached with `"use cache"`, `cacheLife("max")` and cache tags: the stock in
    `lib/stock-catalog.ts` (`stock`, and `stock:<slug>` for a listing), the company and contact details in
    `lib/site.ts` (`site`), the terms and privacy in `lib/pages.ts` (`pages`, `page:<slug>`). API calls themselves are
    never kept in Next.js's fetch cache (`cache: "no-store"` in `lib/api.ts`). The admin's server actions refresh the
    tags they change with `updateTag`, including confirming a payment or cancelling a paid order, which moves stock.
  - **Old addresses:** `findRedirect()` (`lib/redirects.ts`) follows the API's listing redirects (a listing whose web
    address changed) before a listing page shows "not found".
  - **Photos** are served on this domain at `/uploads/...`: a `beforeFiles` rewrite in `next.config.ts` passes them on
    to the API, so the `[segment]` page never answers these addresses.
  - **For search engines:** `/sitemap.xml` (`app/sitemap.ts`: the pages, the departments with listings and the
    listings) and `robots.txt` (`app/robots.ts`; everything is blocked until `SITE_INDEXABLE=true`, then the admin,
    accounts, cart and checkout stay out). Listing pages have product structured data.
- **Buyer accounts** (`/signup`, `/login`, `/forgot-password`, `/reset-password`, `/account`, `/account/profile`):
  - Shops and wholesalers sign up with the shop name, their name, business type (shopkeeper or wholesaler), city and
    phone. The sign-up form refuses forms sent within 3 seconds of the first keystroke.
  - **The email confirmation link** (`/verify-email?token=…`) is a route handler that confirms the address and
    redirects. An account must confirm its email before it can place an order (the API checks).
  - **Cookies** (all for this address only, without a Domain attribute, so the same names on pkapparel.com and the retail
    shop never meet them): `pk_session` is the buyer's login token (HttpOnly, 30 days); `pk_cart` identifies a guest's
    cart (HttpOnly), which the API merges into the account at sign-up and login; `pk_ui` is display-only (logged in, sets
    in the cart): the static header reads it in the browser, and it holds nothing secret.
  - **Data access:** `lib/account/session.ts` is the only way account, cart and checkout pages reach the API. A
    rejected login goes through `/account/session-ended`, which clears the cookies.
  - **Login required:** `proxy.ts` sends visitors without `pk_session` from `/account` and `/checkout` to the login
    page (with `?next=`).
  - **Forms** use `<ActionForm>` (`components/forms/action-form.tsx`, the public counterpart of the admin's
    `<AdminForm>`); server actions live in `lib/account/actions`.
- **Cart, checkout and orders:**
  - A listing page adds sets to the cart (`/cart`); `/checkout` sends the order by cargo to a saved or new address (we
    book it, the buyer pays the cargo company on arrival) or for collection, above the smallest order in sets (a
    setting).
  - **Payment in full before dispatch,** by bank transfer, JazzCash or Easypaisa, to the accounts in the settings. The
    order page (`/account/orders/{orderNo}`) shows them, with the last day to pay (`pay_by`); the buyer reports the
    payment with its transaction ID and a slip on `/account/orders/{orderNo}/confirm-payment`. Sets leave stock only
    when staff confirm the payment, so an unpaid order holds nothing.
  - **Unpaid orders** (the API's daily job): one reminder after 2 days; an order with no payment reported by the last
    day is cancelled the next day. Buyers can cancel an unpaid order themselves.
  - **Receipts:** `/account/orders/{orderNo}/receipts/{receiptNo}` downloads a confirmed payment's PDF receipt through a
    route handler, with the login token, so the token never reaches the browser.
- **Admin panel (`app/admin`):**
  - Staff log in with their API account. The token is kept in the HttpOnly cookie `pk_admin` (path `/admin`), and
    `proxy.ts` sends visitors without it to the login page. There are no roles: every account can use everything.
  - `lib/admin/session.ts` is the only way admin pages reach the API, which checks the token on every request. Forms post
    to server actions in `lib/admin/actions`.
  - **Dashboard:** payments to check, orders to send (and late ones), unpaid and sent orders, buyers, and the stock's
    listings, sets and value.
  - **Orders** (`app/admin/(panel)/orders`): the list with filters and search; an order's page offers the next step for
    its status (`components/admin/order-manager.tsx`): confirm or reject a reported payment, record a payment the buyer
    did not report, *Mark as sent by cargo* (cargo company, bilty number), *Mark as collected*, *Mark as delivered*,
    cancel (a paid order's sets go back into stock), and notes for the team. Confirming fails when a color is short.
  - **Payments:** the queue of reported payments to check, with the slip (opens in the browser) and receipt.
  - **Buyers:** the accounts, with their orders and addresses; block or unblock, notes for the team.
  - **Stock** (`app/admin/(panel)/stock`): listings grouped by department and category, as rows or cards. A listing has
    its color, photos, set, piece price and specifications (those of its category's kind of product, from
    `GET /v1/admin/stock/product-types`, then the label). Every stock change is logged with its reason (*Stock
    history*). *Export CSV* downloads the stock list; *Import counts* and *Import listings* read CSV files edited in
    Excel, show every change first, and apply them only when every line is right. *Stock report* shows the stock, its
    value and the sets sold, received and returned. *Departments & categories* manages both.
  - **Settings:** contact and company details (public), the order rules (smallest order, days to send, days to pay,
    where and when buyers collect) and the payment accounts (private). *Terms & privacy* edits the two pages.
  - **Downloads** go through route handlers that fetch the file with the staff token: `/admin/payments/{id}/slip` and
    `/receipt`, `/admin/stock/export`, `/admin/stock/import-listings/template`.
- **Error pages:** `app/(shop)/error.tsx`, `app/admin/(panel)/error.tsx`, and `app/global-error.tsx` when the root
  layout fails.
- **Next.js 16 differs from older versions:** `proxy.ts` instead of middleware, Cache Components, `updateTag` in server
  actions. Read the bundled docs in `node_modules/next/dist/docs/` before changing framework-level code (see
  `AGENTS.md`).

| Folder | What it contains |
|---|---|
| `app/(shop)/` | the shop, cart, checkout, buyer accounts and information pages |
| `app/admin/` | the admin panel (`(panel)/` is everything behind the login) |
| `components/stock/` | the shop's header, footer, listings, cart and checkout |
| `components/account/` | buyer account forms and order parts |
| `components/admin/` | admin forms and screens |
| `lib/` | API client, sessions, cached data, types and helpers |
