# Launching www.stock.pkapparel.com

Everything needed to put the stock website online, set it up and open it, in order. It takes an afternoon. Steps 1–3
need someone comfortable with cPanel, Vercel and DNS; steps 4–6 are done in the stock website's own admin.

Two projects work together. Each has its own README with the details:

- **The API** (`pkapparel-stock-apis`): PHP and MySQL on the cPanel hosting, at `https://stock-api.pkapparel.com`.
- **The website** (`pkapparel-stock`, this repository): Next.js on Vercel, at `https://www.stock.pkapparel.com`. The admin
  is at `/admin` on the same site.

Neither shares anything with pkapparel.com or the retail shop: own database, own buyer and staff accounts.

## 1. The code on GitHub

- [ ] Both repositories exist (`pkapparel-stock` and `pkapparel-stock-apis`). Commit and push the latest changes of
      both folders. Neither contains secrets: `.env` files are never committed.

## 2. The API on cPanel

**PHP and the subdomain**

- [ ] *MultiPHP Manager*: PHP **8.2 or newer** for the subdomain. *Select PHP Version → Extensions*: `pdo_mysql`,
      `mbstring`, `gd`, `exif`, `intl`.
- [ ] *Domains*: create `stock-api.pkapparel.com` with its document root set to the API's **`public`** folder, for
      example `/home/<account>/pkapparel-stock-apis/public`. Never point it at the API folder itself.
- [ ] *SSL/TLS Status*: run AutoSSL, so the subdomain has a certificate.

**The code**

- [ ] On a computer with PHP and Composer, open a terminal in the **`pkapparel-stock-apis`** folder and run
      `composer install --no-dev --optimize-autoloader`. This leaves out the test tools; running `composer install` in
      that folder later brings them back.
- [ ] Upload the API folder to `/home/<account>/pkapparel-stock-apis`, with `vendor/`, but without `.env`, `.git` and
      `tests/`. Include the folders `storage/` (logs and the buyers' payment slips) and `public/uploads/` (listing
      photos) with their `.htaccess` files, but none of the other files in them. (With a terminal on the hosting,
      `git clone` and `composer install --no-dev` there instead.)
- [ ] Make `storage/` and `public/uploads/` writable by PHP (usually already the case).

**The database and the mailbox**

- [ ] *MySQL Databases*: create a **new** database and user for the stock (cPanel adds your account name in front,
      e.g. `account_stock`), and add the user to the database with **all privileges**. Do not reuse the wholesale or
      retail database.
- [ ] *Email Accounts*: create the mailbox **stock@pkapparel.com** if it does not exist yet; the stock's emails are
      sent from it. Its server and port are under *Connect Devices* (Secure SSL/TLS settings).

**`.env`**

- [ ] Copy `.env.example` to `.env` on the hosting (in *File Manager*) and fill it in:
  - `APP_ENV=production`, `APP_DEBUG=false`
  - `WEB_URL=https://www.stock.pkapparel.com`
  - `CLIENT_KEY`: a **new** long random secret (not the wholesale or retail one), e.g. from
    `php -r "echo bin2hex(random_bytes(32));"`. The website gets the same value in step 3. Keep it somewhere safe.
  - `DB_NAME`, `DB_USER`, `DB_PASSWORD`: from the database step, with the account prefix.
  - `MAIL_HOST`, `MAIL_PORT`, `MAIL_ENCRYPTION` from *Connect Devices*, `MAIL_USERNAME=stock@pkapparel.com` and the
    mailbox's password in `MAIL_PASSWORD`.

**Tables, the first staff account, the cron job**

- [ ] Create the tables: `php bin/migrate.php` in a terminal. Without a terminal: in *phpMyAdmin*, import the files of
      `database/migrations` in number order (the API's README explains how to record them).
- [ ] The first staff account: `php bin/create-staff.php --name="Your Name" --email=you@example.com`. It prints a
      password, once. Without a terminal, run it once from *Cron Jobs* (the API's README explains how).
- [ ] *Cron Jobs*: every 15 minutes, `php /home/<account>/pkapparel-stock-apis/bin/cron.php`. Use the PHP 8.2
      command of your hosting if plain `php` is an older version (e.g. `/opt/cpanel/ea-php82/root/usr/bin/php`). Once
      a day it reminds buyers of unpaid orders, cancels the ones past their last day to pay, and cleans up.
- [ ] Check: `https://stock-api.pkapparel.com/v1/health` shows `"status":"ok"` and `"database":"ok"`.

## 3. The website on Vercel

Do this once the API answers (the last check of step 2): building the website reads the stock from the API.

- [ ] In the stock's Vercel project (or *Add New → Project*, importing `pkapparel-stock`), open *Settings →
      Environment Variables* and add:

  | Name | Value |
  |---|---|
  | `API_URL` | `https://stock-api.pkapparel.com` |
  | `API_CLIENT_KEY` | the same secret as `CLIENT_KEY` in the API's `.env` |
  | `NEXT_PUBLIC_SITE_URL` | `https://www.stock.pkapparel.com` |
  | `SITE_INDEXABLE` | `false` for now (step 6 changes it) |

  Leave out `NEXT_PUBLIC_GTM_ID` for now (step 6).
- [ ] Deploy (*Deployments → ⋯ → Redeploy* if it already deployed): changed variables only reach new deployments.
- [ ] *Settings → Domains*: add `www.stock.pkapparel.com`, the site's address, and `stock.pkapparel.com` redirecting
      to it. At the DNS host of pkapparel.com (HosterPK's cPanel, *Zone Editor*), point both at Vercel: a `CNAME` named
      `www.stock` and one named `stock`, to `cname.vercel-dns.com`, or `A` records `76.76.21.21`. **Not** Vercel's
      newer address `216.198.79.1` (or `64.29.17.1`), even where Vercel suggests it: networks in Pakistan cut every
      connection to those addresses (seen on 2026-12-07, when all the PK Apparel sites stopped opening in Pakistan).
      Wait until Vercel shows both as valid.
- [ ] Open `https://www.stock.pkapparel.com`: the home page shows (without listings for now). `https://stock.pkapparel.com`
      leads there too.

## 4. Set up the stock (in the admin)

At `https://www.stock.pkapparel.com/admin`, log in with the first staff account.

- [ ] *My account*: change the password you were given.
- [ ] *Settings*:
  - **Contact:** the phone, WhatsApp number and email buyers use. The email is **stock@pkapparel.com**; it also
    receives the team's notices (new orders, reported payments).
  - **Company:** the legal name, address and post code, printed on payment receipts.
  - **Order rules:** the smallest order in sets, the days to send a paid order, the days to pay, and where and when
    buyers collect their orders.
  - **Payment details:** at least one account buyers pay into (bank, JazzCash or Easypaisa). Buyers see them on their
    unpaid orders and in the order email.
- [ ] *Terms & privacy*: read both texts and change what does not fit; have a lawyer review them. The terms come from
      the old stock pages and still say an order can also be sent on WhatsApp: remove that if you only take orders on
      the website.
- [ ] *Staff accounts*: add the team. Everyone can use everything.
- [ ] *Departments & categories*: Men, Women, Boys and Jeans, Cotton pants to start. The men's listings are on the home
      page; a department shows in the menu once it has a listing.
- [ ] *Listings*: add each listing (*New listing*, or many at once with *Import listings*), with its color, photos, set
      and price per piece, and its sets in stock. A listing shows on the website once its color has a photo.

## 5. Test on the live site

The site is live but hidden from Google until step 6. With your own email address and phone number:

- [ ] Sign up as a buyer, confirm your email from the link, add a set to the cart and place an order by cargo. The
      order email arrives in your inbox (not in spam), and the team's notice arrives at the contact email. If emails
      do not arrive, check `MAIL_*` in the API's `.env` and `storage/logs/api-<date>.log` on the hosting.
- [ ] On the order page, *I have paid: confirm payment*: report a payment with a slip photo.
- [ ] In the admin, *Payments*: open the slip, then confirm the payment. The buyer gets the receipt by email, and the
      listing shows one set less.
- [ ] On the order, *Mark as sent by cargo* (cargo company, bilty number), then *Mark as delivered*. The emails arrive.
- [ ] Place a second order for collection and cancel it from its page.
- [ ] Afterwards, cancel any test order that is still open, and put the test set back: on the listing, *Count
      correction* with the sets you really have. Test orders stay in the history and the stock report; that is
      harmless.

## 6. Launch

- [ ] Vercel: set `SITE_INDEXABLE=true`, then *Deployments → Redeploy*. Search engines may now index the site.
- [ ] [Google Search Console](https://search.google.com/search-console): add `https://www.stock.pkapparel.com` and submit
      the sitemap `https://www.stock.pkapparel.com/sitemap.xml`.
- [ ] Optional, Google Analytics: in Google Tag Manager, create a container for `www.stock.pkapparel.com` with a GA4 tag,
      put its ID (`GTM-…`) in Vercel as `NEXT_PUBLIC_GTM_ID`, and redeploy. The privacy text mentions Google Analytics;
      remove that sentence if you do not set it up.
- [ ] Deploy the links from the other sites, which were left uncommitted until now: the *Stock* link in the headers of
      pkapparel.com and the retail shop, and pkapparel.com's permanent redirects from its old `/stock…` addresses to the
      same pages here. Commit and push those changes in `pkapparel-web` and `pkapparel-retail`.
- [ ] Tell your buyers!

## After launch

- **Every day:** the admin's *Dashboard* shows what is waiting: payments to check, paid orders to send or hand over
  (and late ones), and orders sent by cargo to mark delivered once they arrive.
- **Every week:** the *Stock report* for the stock, its value, and the sets sold, received and returned.
- **Backups:** the database, the API's `public/uploads` folder (listing photos) and its `storage/private` folder (the
  buyers' payment slips) are not on GitHub. Make sure the hosting backs them up (cPanel *Backup*, or JetBackup if the
  hosting has it).
- **Updating:** push to GitHub; Vercel deploys the website by itself. For the API, upload the changed files and run any
  new migrations (`php bin/migrate.php`).
