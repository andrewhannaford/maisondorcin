# Maison Dorcin

## 1. What this is

The website for **Maison Dorcin — Ti-Clémance** (natural hair, beauty and lifestyle; New York and Haiti), live at **https://maisondorcin.com**.

It is a plain static site (HTML, CSS and JavaScript). There is no build step and no database: the files in `site/` are exactly what visitors receive.

```
site/      the website (upload/serve this folder)
tools/     seo_base_url.py - regenerates sitemap.xml and robots.txt
           check.py - checks the site before an upload (see "Before uploading")
deploy/    nginx.conf - web server configuration
```

## 2. How ordering works

Customers browse the shop, choose options (length, color, texture, etc.) and build an order. The order is kept **only in the customer's own browser**. When they are ready, they send it as a WhatsApp message to the location they choose. There are no online payments, and the site stores nothing on a server: payment and delivery are arranged by chat.

In the order drawer the customer **must pick the location closest to them** (there is no default for a first-time visitor; the send button explains this until they do). Their last choice is remembered in their browser. A collapsed "Add your details (optional)" section takes a name, pickup or delivery, and a city/area; whatever is filled in is added to the message (and remembered in the browser, `md_details_v1`). Every order line in the message carries a link to the product page (`siteUrl` in `config.js`), and amounts are written `$297` (English), `297 US$` (French) and `US$297` (Kreyòl); on-page prices always stay `$`. If a long order would make the WhatsApp link longer than about 2000 characters, the per-line product links are left out of that message.

## 3. Editing guide

### Products and prices: `site/assets/data/products.json`

Each entry in `products` has these fields:

| Field | Meaning |
|---|---|
| `id` | Unique short name used in the page address (`product.html?id=...`). Lower-case, dashes, no spaces. |
| `name` | Product title. |
| `category` | `lace-front-wigs`, `bob-wigs`, `pixie-wigs`, `bundles`, `closures` or `beauty` (used by the shop filters; `?category=wigs` in a link means all three wig types). Labels are `cat.<id>` in the language files. Add `"showCategory": true` to show the category (e.g. "Colored Bobs") instead of texture/lace on cards. |
| `texture` | One of `straight`, `body-wave`, `deep-wave`, `curly`, `kinky-curly`, `jerry-curly`, `burmese-curl`, or `none` (labels are `tex.<id>`). A product sold in several textures (closure, frontal) also lists them in `textures` so every texture filter finds it. To add a texture: add it to the list in `site/assets/js/app.js` (`MD.TEXTURES` and `TEX_IMG`) and to `tex` in the three language files. |
| `lace` | `lace-front`, `closure`, `frontal` or `none` (the "Lace type" filter; labels are `lace.<id>`); `laceLabel` is the text shown on the product page (e.g. "Lace Front"). |
| `basePrice` | Starting price in USD. |
| `options` | Choices the customer makes. Each has an `id` (`length`, `color`, `texture`, `bundles`, `size`), a `label`, and `values`. Each value has a `label`, a `value`, and `add` (extra dollars added to the base price). A value may also have `image` (see "Colour / texture photos" below) and `swatch` (a `#rrggbb` colour: shows a colour dot on its button). Bundle sets may also use `multiplier` (multiplies the price) and `plus` (flat amount added after multiplying). |
| `lengths` | List of available lengths, for the shop's length filter. |
| `badge` | Optional label on the product card ("Best Seller", "New"); `bestseller` marks best sellers (the first six appear on the home page). |
| `description`, `details`, `care` | Text shown on the product page (`details` is a list of bullet points). |
| `images` | List of photo paths (see below). `hoverImage` (optional number) picks which one shows when hovering a card (default: the second). `leadImage: true` keeps `images[0]` as the photo on the card and product page until a visitor picks a colour/texture (used by the Closure and Frontal so their piece photo is the main one). |
| `explain` | Optional one-line explainer under the description (Closure / Frontal). Translate it in `i18n.fr.explain` / `i18n.ht.explain`. |
| `art` | Settings for the generated gold-line illustration shown when there is no photo. |
| `placeholder` | `true` while the product is sample content. |

Price shown = (`basePrice` + the `add` of each chosen value) x `multiplier` (if any) + `plus` (if any).

**Product photos.** The product lines (Lace Front, Colored Bob, Pixie, Bundles, Closure 5x5 / Frontal 13x4) come from the owner's flyers, and their photos were cropped from those flyers into `site/assets/img/products/` (4:5 portrait WebP, roughly 250-550 px wide because that is all the flyers contain; swatch, bundle and piece photos are sand-coloured 4:5 images). To use original, higher-resolution photos, put the new photo (same 4:5 proportions, ideally 800 x 1000 px or more) in that folder under a **new file name** and change the path in the product's `images`, e.g. `"images": ["assets/img/products/jerry-curly-1.webp", "assets/img/products/jerry-curly-2.webp"]`. The first image is the main one and the card photo; the second shows on card hover; with two or more, a thumbnail gallery appears. Products without `images` (the beauty items) show the generated gold-line art. Keep photos reasonably small (WebP ~80 quality).

**Replacing a photo: use a NEW file name.** Images are cached by browsers for 30 days under their file name, so overwriting a file with the same name will not show for returning visitors. Put the new photo in the folder under a new name (e.g. `bob-black-2.webp`) and change the path in `products.json` (or in the HTML / `app.js` for site images). On desktop product pages the main photo is never shown larger than about 1.3x its own pixel width, so low-resolution photos stay sharp (higher-resolution ones fill the column).

**Colour / texture photos.** An option value can switch the main product photo when chosen: give the value `"image": <number>`, the position (starting at 0) of the photo in the product's `images` list (or the exact path as written in `images`). The Colored Bob does this for each colour (`color` option) and the Closure / Frontal for each texture (`texture` option); the photo also appears on the card hover, in the quick-add window and in the order list. Make the first option value's photo `images[0]` so cards match the default choice.

**The prices are SAMPLES.** The hair lines, names, options and photos are real (from the flyers), but every price, and the "Best Seller" / "New" badges, are still placeholder values (`"placeholder": true`); the three beauty products are still fully placeholder. Replace them with real data before relying on them.

After changing products, regenerate the sitemap (see "After changing products" below).

### Contact info, locations, WhatsApp, socials, announcements: `site/assets/js/config.js`

- `locations`: name, phone and WhatsApp number (`wa`, digits only with country code) for each location. Orders go to the WhatsApp number of the location the customer picks.
- `address` and `mapsUrl`: the address and map link on the contact page.
- `socials`: Facebook, Instagram and TikTok. **The Facebook and Instagram links are placeholders that point at a search for "Maison Dorcin"** until the real page URLs are added.
- Announcement-bar messages and all other wording are in `site/assets/i18n/*.json` (see "Languages" below), not in `config.js`.
- Reviews/testimonials are **switched off** (`showReviews: false`, empty `testimonials`). Only turn them on with real customer reviews.

### Images: `site/assets/img/`

`model.webp` and `emblem.webp` (home page), `salon.webp`, `showroom.webp`, `bag.webp`, `og.jpg` (the preview picture shown when the link is shared), plus the favicons and `apple-touch-icon.png`. To swap one, add the new picture under a **new file name** (browsers cache images for 30 days) and update the path where it is used (the HTML page, or `app.js` / `home.js` for the hero and tile pictures), keeping similar size/proportions.

### Catalogue page: `site/catalogue.html`

Shows the five flyers (owner's own marketing, French text) with **View** (opens a full-size lightbox), **Download** (a JPG) and **Shop this collection**. The grid is plain HTML in `catalogue.html`; the lightbox is `assets/js/catalogue.js`. Files live in `site/assets/img/catalogue/`: `<slug>.webp` (1199 px, viewer), `<slug>-900.webp` (900 px, phones) and `<slug>-600.webp` (600 px grid thumbnail) and `MaisonDorcin-<Name>.jpg` (the download).

- **Replace a flyer:** use new file names for the four files of that flyer (WebP 1199 px wide ~80 quality, 900 px and 600 px wide WebPs, JPG ~85 quality) and update the `src` / `srcset` in `catalogue.html`. The lightbox and download pick them up; no code change.
- **Add a flyer:** copy one `<article class="flyer">` block in `catalogue.html`, change the slug / file names / `data-i18n` keys / shop link, and add its `cat.<id>` and `catalogue.alt_<id>` text to the three language files. Add the page title/description in the language files only if you change them (`meta.catalogue.*`).
- The page is linked from the header, mobile menu and footer (`nav.catalogue`) and is in the sitemap (`tools/seo_base_url.py` knows about it).

### After changing products

```
python3 tools/seo_base_url.py
```

This rewrites `site/sitemap.xml` and `site/robots.txt` from the product list and keeps the web address in the page metadata consistent (it is safe to run repeatedly). Optionally pass a different site folder: `python3 tools/seo_base_url.py path/to/site`.

### Caching (no version numbers to bump)

The web server sends `Cache-Control: no-cache` for HTML, CSS, JavaScript and JSON (`deploy/nginx.conf`), so browsers re-check them on every visit and pick up changes by themselves: there are **no `?v=` numbers** on the links any more. Just upload the changed files. Images and fonts are cached for 30 days, which is why a replaced photo needs a new file name (see "Product photos").

### Before uploading

```
python3 tools/check.py
```

Run this before every upload (Python 3, nothing to install; it exits with an error if anything fails). It checks that every JSON file parses; `products.json` (unique ids, required fields, every image file exists, option values have labels, French/Kreyòl text for each product); that `en.json`, `fr.json` and `ht.json` have the same keys; that the CSP hash in `deploy/nginx.conf` matches the inline script in every page; that `sitemap.xml` lists the pages and every product id; that every link/image/script in the HTML points to a real file; and that the built-in English fallback matches `en.json` (see "Languages"). After editing `en.json` run `python3 tools/check.py --update-fallback` once to refresh that fallback.

### Languages (English / Français / Kreyòl ayisyen)

- **Where:** `site/assets/i18n/en.json`, `fr.json`, `ht.json` (loaded by `site/assets/js/i18n.js`). English is the source: every key exists in `en.json`, and any key missing from `fr.json` / `ht.json` falls back to the English text.
- **Edit a translation:** open the language file, change the value (keep `{name}`, `{n}`, `{total}` style placeholders and the `<br>` / `<span>` in `home.hero_h1`), save (no cache numbers to bump), then run `python3 tools/check.py --update-fallback`. Keys ending `_one` / `_other` are the singular / plural forms. `announce.items` is the list of rotating top-bar messages.
- **Static page text** keeps its English text in the HTML (so search engines see English) and carries `data-i18n="key"` (or `data-i18n-html`, or `data-i18n-attr="aria-label:key;placeholder:key"`). Text built by JavaScript uses `MD.t("key", {vars})`.
- **Products:** each product in `products.json` may have `"i18n": {"fr": {...}, "ht": {...}}` with `name`, `laceLabel`, `badge`, `description`, `details` (list) and `care`. Shared option names and values (Length, Color, Texture, Bundle set, Size ...) are in the top-level `i18n.options` (keyed by option id, then by option value). Anything missing falls back to the English field, so a new product works untranslated.
- **Which language shows:** `?lang=fr|ht|en` in the address (also saved) > the visitor's saved choice (`md_lang_v1` in the browser) > a device whose time zone is Haiti (`America/Port-au-Prince`) gets Kreyòl (this default is **not** saved, so it never overrides a later choice) > browser language (`fr*` -> French, `ht*` -> Kreyòl) > English. Each page asks for `en.json` and the active language file with a 4 second timeout; if `en.json` does not arrive, a small built-in English copy of the header/menu/footer/order wording (`FALLBACK_EN` in `assets/js/i18n.js`, kept in step by `tools/check.py`) is used so the page is never left without navigation, and if the French/Kreyòl file fails the page shows English. The switch is in the header (EN · FR · KR on desktop, a small "EN" menu on phones, and the full choice in the mobile menu). Switching changes the page in place and keeps the order.
- WhatsApp messages (orders, wholesale, questions, updates, contact form) are written in the selected language. Phone numbers are not translated.
- **The French and Kreyòl texts are machine-drafted and need review by native speakers** (`"_meta": {"reviewed": false}` in both files). Brand phrases (Maison Dorcin, Ti-Clémance, "Cheve Natirèl ak Pwodwi Bote", "An Gwo & An Detay") stay as they are.

### Analytics (self-hosted GoatCounter, no cookies)

Visits are counted anonymously by our own [GoatCounter](https://www.goatcounter.com) (container `goatcounter` on the docker-svc server, v2.7.0). No cookies, no IP addresses stored, no personal data, no third-party requests: the browser only talks to `https://maisondorcin.com/count`, which the web server forwards to GoatCounter (so the page security policy stays same-origin). The footer says so in all three languages (`foot.privacy`).

- **Dashboard:** `https://stats.lanarchy.net`, reachable only from the home network / VPN (login: see the server's `/opt/docker/services/goatcounter/admin-credentials.txt`). Only the single path `/count` is public.
- **Client:** `site/assets/js/count.js` is GoatCounter's own script (ISC licence, header kept), loaded on every page with `data-goatcounter="https://maisondorcin.com/count"`. One local change: `?nocount` in any address stops counting in that browser (`?nocount=0` turns it back on). Localhost / LAN addresses are never counted.
- **Page views:** each page by its address; product pages count as `/product/<id>`.
- **Events** (shown as events in the dashboard): `wa-order/<location>` (title: language and item count), `wa-hello/<location>` (Order on WhatsApp / chat / location buttons / contact form), `wa-ask/<product-id>`, `wa-wholesale/<location>`, `wa-updates`, `catalogue-download/<slug>`, `catalogue-view/<slug>`, `lang/<code>`. They only record that the click happened; the WhatsApp link opens as usual, and the site works the same if the script is blocked. Helpers: `MD.track()` / `MD.trackView()` in `app.js`.
- **Upgrading:** replace `count.js` with the new version's `public/count.js` and re-apply the small `?nocount` block in `filter()`.

## 4. Preview locally

```
cd site && python3 -m http.server 8000
```

Then open http://localhost:8000.

## 5. Hosting

Any static web host works: just serve the `site/` folder. `deploy/nginx.conf` is the nginx configuration used in production. It sets caching and security headers, including a **Content-Security-Policy (CSP)** that only allows the site's own files plus one specific inline script, identified by a hash. If you edit that inline script (the small `<script>` in the HTML `<head>` of each page), the browser will block it until you update the `sha256-...` value in `deploy/nginx.conf` (it appears in each of the four header blocks; `python3 tools/check.py` verifies it). The browser's developer console shows the correct hash in the error message. TLS/HTTPS must be provided by whatever sits in front of the server.

## 6. Placeholder checklist (still sample content)

- **Prices** in `products.json` (all samples), the beauty products, and the "Best Seller" / "New" badges; the hair lines' names, options and photos come from the flyers (photos are low-resolution crops, replace with originals when available)
- Lengths, colours and bundle-set prices are as listed on the flyers; the `add` amounts and bundle multiplier are sample values
- "Best Seller" / "New" badges
- Facebook and Instagram URLs in `config.js`
- Salon and showroom images are concept renders, not real photos
- Addresses and opening hours for New York, Delmas 19 and St. Raphaël (only the Hinche address is currently listed)

## 7. Credits and licensing

© 2026 Maison Dorcin. All rights reserved. The code, design, logo, images and text may not be reused without permission (see `LICENSE`).

Fonts Cinzel and Jost are under the SIL Open Font License (see `site/assets/fonts/OFL.txt`).
