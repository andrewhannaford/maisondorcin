# Maison Dorcin

## 1. What this is

The website for **Maison Dorcin — Ti-Clémance** (natural hair, beauty and lifestyle; New York and Haiti), live at **https://maisondorcin.com**.

It is a static site (HTML, CSS and JavaScript) with no database. A small build script (`python3 tools/build.py`) writes the French and Kreyòl copies of every page and one page per product; the generated files are **committed**, and the files in `site/` are exactly what visitors receive.

```
site/      the website (upload/serve this folder)
tools/     build.py - generates the /fr/, /ht/ and /p/ pages, share images, sitemap.xml, robots.txt (see "URLs and the build")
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
| `id` | Unique short name used in the page address (`/p/<id>.html`). Lower-case, dashes, no spaces. |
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
- The page is linked from the header, mobile menu and footer (`nav.catalogue`) and is in the sitemap (`tools/build.py` writes it).

### After changing products, translations or pages

```
python3 tools/build.py
```

Run it after editing `products.json`, `assets/i18n/*.json` or any of `index.html`, `shop.html`, `catalogue.html`, `contact.html`, `product.html`. The public address lives in one place, `BASE_URL` in `tools/build.py` (it also keeps `siteUrl` in `config.js` equal to it).

### URLs and the build

| Page | English (root) | Français | Kreyòl |
|---|---|---|---|
| Home | `/` | `/fr/` | `/ht/` |
| Shop, Catalogue, Contact | `/shop.html` ... | `/fr/shop.html` ... | `/ht/shop.html` ... |
| Product | `/p/<id>.html` | `/fr/p/<id>.html` | `/ht/p/<id>.html` |

Every page carries its own language in the HTML (title, description, text, canonical, `hreflang` en/fr/ht/x-default, Open Graph incl. `og:locale`), so Google can index French and Kreyòl and WhatsApp/Facebook/Instagram (which do not run JavaScript) show a proper preview. Product pages also have the name, main photo and description in the HTML and a 1200 x 630 share picture (`assets/img/share/<id>.jpg`: the product photo in an arch on ivory with the crown emblem, no text). There is no Product/Offer structured data (prices are samples); product pages only add a BreadcrumbList.

- **Sources** are the English root pages and `product.html` (the template for product pages). Never edit the generated files (`fr/`, `ht/`, `p/`, `assets/img/share/`, `sitemap.xml`, the `<!--seo-->` block of each root page, `siteUrl`): the next build overwrites them.
- `python3 tools/build.py` regenerates everything (it applies the same `data-i18n` / `data-i18n-html` / `data-i18n-attr` substitutions as `i18n.js`). `python3 tools/build.py --check` exits non-zero if anything is stale; `tools/check.py` runs it. Share images are rebuilt only when their photo or the design changed (`tools/share-manifest.json`); `--force-images` rebuilds all.
- **Commit the generated files and upload the whole `site/` folder** (the server has no build step). The server only serves files, so link to `/fr/` (home) or explicit `.html` names, never a bare `/fr`.
- All links and assets are root-absolute (`/assets/...`), because pages live at three depths. JavaScript builds every internal link with `MD.url(page, params, lang)`.
- `product.html?id=<id>` (old links) stays, is `noindex`, is not in the sitemap and forwards to `/<lang>/p/<id>.html`. `?lang=fr|ht` on old links also keeps working.

**How the language is chosen.** On a `/fr/` or `/ht/` page the address decides. On an English (root) page, `i18n.js` picks the visitor's language in this order: `?lang=` (also saved) > saved choice (`md_lang_v1`) > device time zone Haiti (Kreyòl, not saved) > browser language, and if that is French or Kreyòl it does `location.replace` to the same page in that language (query string and `#hash` kept, `lang` removed). A visitor who chose English (saved `en`) is never redirected. The header language buttons go to the same page in the other language and save the choice. The 404 page is single (English file) and switches language in place. Search engines are not special-cased: Googlebot has no saved choice, an English browser language and a US time zone, so it stays on the English pages and finds French/Kreyòl through the `hreflang` links and the sitemap.

### Caching (no version numbers to bump)

The web server sends `Cache-Control: no-cache` for HTML, CSS, JavaScript and JSON (`deploy/nginx.conf`), so browsers re-check them on every visit and pick up changes by themselves: there are **no `?v=` numbers** on the links any more. Just upload the changed files. Images and fonts are cached for 30 days, which is why a replaced photo needs a new file name (see "Product photos").

### Before uploading

```
python3 tools/check.py
```

Run this before every upload (Python 3, nothing to install; it exits with an error if anything fails). It checks that every JSON file parses; `products.json` (unique ids, required fields, every image file exists, option values have labels, French/Kreyòl text for each product); that `en.json`, `fr.json` and `ht.json` have the same keys; that the CSP hash in `deploy/nginx.conf` matches the inline script in every page; that the generated pages are up to date (hreflang, canonical, share images) and `sitemap.xml` lists every page in every language; that every link/image/script in the HTML points to a real file; and that the built-in English fallback matches `en.json` (see "Languages"). After editing `en.json` or `fr.json`/`ht.json` run `python3 tools/build.py`; after editing `en.json` also run `python3 tools/check.py --update-fallback` once to refresh that fallback.

### Languages (English / Français / Kreyòl ayisyen)

- **Where:** `site/assets/i18n/en.json`, `fr.json`, `ht.json` (loaded by `site/assets/js/i18n.js`). English is the source: every key exists in `en.json`, and any key missing from `fr.json` / `ht.json` falls back to the English text.
- **Edit a translation:** open the language file, change the value (keep `{name}`, `{n}`, `{total}` style placeholders and the `<br>` / `<span>` in `home.hero_h1`), save (no cache numbers to bump), then run `python3 tools/check.py --update-fallback`. Keys ending `_one` / `_other` are the singular / plural forms. `announce.items` is the list of rotating top-bar messages.
- **Static page text** keeps its English text in the HTML (so search engines see English) and carries `data-i18n="key"` (or `data-i18n-html`, or `data-i18n-attr="aria-label:key;placeholder:key"`). Text built by JavaScript uses `MD.t("key", {vars})`.
- **Products:** each product in `products.json` may have `"i18n": {"fr": {...}, "ht": {...}}` with `name`, `laceLabel`, `badge`, `description`, `details` (list) and `care`. Shared option names and values (Length, Color, Texture, Bundle set, Size ...) are in the top-level `i18n.options` (keyed by option id, then by option value). Anything missing falls back to the English field, so a new product works untranslated.
- **Which language shows:** on `/fr/` and `/ht/` pages the address; on English pages (see "URLs and the build") `?lang=fr|ht|en` in the address (also saved) > the visitor's saved choice (`md_lang_v1` in the browser) > a device whose time zone is Haiti (`America/Port-au-Prince`) gets Kreyòl (this default is **not** saved, so it never overrides a later choice) > browser language (`fr*` -> French, `ht*` -> Kreyòl) > English. Each page asks for `en.json` and the active language file with a 4 second timeout; if `en.json` does not arrive, a small built-in English copy of the header/menu/footer/order wording (`FALLBACK_EN` in `assets/js/i18n.js`, kept in step by `tools/check.py`) is used so the page is never left without navigation, and if the French/Kreyòl file fails the page shows English. The switch is in the header (EN · FR · KR on desktop, a small "EN" menu on phones, and the full choice in the mobile menu). Switching opens the same page in the other language and keeps the order.
- WhatsApp messages (orders, wholesale, questions, updates, contact form) are written in the selected language. Phone numbers are not translated.
- **The French and Kreyòl texts are machine-drafted and need review by native speakers** (`"_meta": {"reviewed": false}` in both files). Brand phrases (Maison Dorcin, Ti-Clémance, "Cheve Natirèl ak Pwodwi Bote", "An Gwo & An Detay") stay as they are.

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
