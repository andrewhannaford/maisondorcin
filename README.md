# Maison Dorcin

## 1. What this is

The website for **Maison Dorcin — Ti-Clémance** (natural hair, beauty and lifestyle; New York and Haiti), live at **https://maisondorcin.com**.

It is a plain static site (HTML, CSS and JavaScript). There is no build step and no database: the files in `site/` are exactly what visitors receive.

```
site/      the website (upload/serve this folder)
tools/     seo_base_url.py - regenerates sitemap.xml and robots.txt
deploy/    nginx.conf - web server configuration
```

## 2. How ordering works

Customers browse the shop, choose options (length, color, texture, etc.) and build an order. The order is kept **only in the customer's own browser**. When they are ready, they send it as a WhatsApp message to the location they choose. There are no online payments, and the site stores nothing on a server: payment and delivery are arranged by chat.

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
| `images` | List of photo paths (see below). `hoverImage` (optional number) picks which one shows when hovering a card (default: the second). |
| `art` | Settings for the generated gold-line illustration shown when there is no photo. |
| `placeholder` | `true` while the product is sample content. |

Price shown = (`basePrice` + the `add` of each chosen value) x `multiplier` (if any) + `plus` (if any).

**Product photos.** The product lines (Lace Front, Colored Bob, Pixie, Bundles, Closure 5x5 / Frontal 13x4) come from the owner's flyers, and their photos were cropped from those flyers into `site/assets/img/products/` (4:5 portrait WebP, roughly 250-550 px wide because that is all the flyers contain; swatch, bundle and piece photos are sand-coloured 4:5 images). To use original, higher-resolution photos, either save the new photo under the **same file name** (same 4:5 proportions, ideally 800 x 1000 px or more) or put it in that folder and change the path in the product's `images`, e.g. `"images": ["assets/img/products/jerry-curly-1.webp", "assets/img/products/jerry-curly-2.webp"]`. The first image is the main one and the card photo; the second shows on card hover; with two or more, a thumbnail gallery appears. Products without `images` (the beauty items) show the generated gold-line art. Keep photos reasonably small (WebP ~80 quality).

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

`model.webp` and `emblem.webp` (home page), `salon.webp`, `showroom.webp`, `bag.webp`, `og.jpg` (the preview picture shown when the link is shared), plus the favicons and `apple-touch-icon.png`. Replace a file with one of the same name and size/proportions to swap it.

### Catalogue page: `site/catalogue.html`

Shows the five flyers (owner's own marketing, French text) with **View** (opens a full-size lightbox), **Download** (a JPG) and **Shop this collection**. The grid is plain HTML in `catalogue.html`; the lightbox is `assets/js/catalogue.js`. Files live in `site/assets/img/catalogue/`: `<slug>.webp` (1199 px, viewer), `<slug>-600.webp` (grid thumbnail) and `MaisonDorcin-<Name>.jpg` (the download).

- **Replace a flyer:** overwrite the three files of that flyer with the same names (WebP 1199 px wide ~80 quality, 600 px wide WebP, JPG ~85 quality). The lightbox and download pick them up; no code change.
- **Add a flyer:** copy one `<article class="flyer">` block in `catalogue.html`, change the slug / file names / `data-i18n` keys / shop link, and add its `cat.<id>` and `catalogue.alt_<id>` text to the three language files. Add the page title/description in the language files only if you change them (`meta.catalogue.*`).
- The page is linked from the header, mobile menu and footer (`nav.catalogue`) and is in the sitemap (`tools/seo_base_url.py` knows about it).

### After changing products

```
python3 tools/seo_base_url.py
```

This rewrites `site/sitemap.xml` and `site/robots.txt` from the product list and keeps the web address in the page metadata consistent (it is safe to run repeatedly). Optionally pass a different site folder: `python3 tools/seo_base_url.py path/to/site`.

### Cache-busting

Browsers keep old copies of CSS and JavaScript. When you change anything in `site/assets/css/` or `site/assets/js/`, increase the version number on the `?v=` links in the HTML files (`index.html`, `shop.html`, `product.html`, `catalogue.html`, `contact.html`, `404.html`). It is currently `v=5` (for example `assets/css/site.css?v=5`); change every occurrence to `v=6`, and so on. (Also `catalogue.html` and the fetches of the language files and `products.json` in `assets/js/i18n.js` and `assets/js/app.js`.) The language files and `products.json` are fetched by the scripts with the same number (`assets/js/i18n.js` and `assets/js/app.js`), so bump those too.

### Languages (English / Français / Kreyòl ayisyen)

- **Where:** `site/assets/i18n/en.json`, `fr.json`, `ht.json` (loaded by `site/assets/js/i18n.js`). English is the source: every key exists in `en.json`, and any key missing from `fr.json` / `ht.json` falls back to the English text.
- **Edit a translation:** open the language file, change the value (keep `{name}`, `{n}`, `{total}` style placeholders and the `<br>` / `<span>` in `home.hero_h1`), save, then bump the `?v=` number. Keys ending `_one` / `_other` are the singular / plural forms. `announce.items` is the list of rotating top-bar messages.
- **Static page text** keeps its English text in the HTML (so search engines see English) and carries `data-i18n="key"` (or `data-i18n-html`, or `data-i18n-attr="aria-label:key;placeholder:key"`). Text built by JavaScript uses `MD.t("key", {vars})`.
- **Products:** each product in `products.json` may have `"i18n": {"fr": {...}, "ht": {...}}` with `name`, `laceLabel`, `badge`, `description`, `details` (list) and `care`. Shared option names and values (Length, Color, Texture, Bundle set, Size ...) are in the top-level `i18n.options` (keyed by option id, then by option value). Anything missing falls back to the English field, so a new product works untranslated.
- **Which language shows:** `?lang=fr|ht|en` in the address (also saved) > the visitor's saved choice (`md_lang_v1` in the browser) > browser language (`fr*` -> French, `ht*` -> Kreyòl) > English. The switch is in the header (EN · FR · KR on desktop, a small "EN" menu on phones, and the full choice in the mobile menu). Switching changes the page in place and keeps the order.
- WhatsApp messages (orders, wholesale, questions, updates, contact form) are written in the selected language. Phone numbers are not translated.
- **The French and Kreyòl texts are machine-drafted and need review by native speakers** (`"_meta": {"reviewed": false}` in both files). Brand phrases (Maison Dorcin, Ti-Clémance, "Cheve Natirèl ak Pwodwi Bote", "An Gwo & An Detay") stay as they are.

## 4. Preview locally

```
cd site && python3 -m http.server 8000
```

Then open http://localhost:8000.

## 5. Hosting

Any static web host works: just serve the `site/` folder. `deploy/nginx.conf` is the nginx configuration used in production. It sets caching and security headers, including a **Content-Security-Policy (CSP)** that only allows the site's own files plus one specific inline script, identified by a hash. If you edit that inline script (the small `<script>` in the HTML `<head>` of each page), the browser will block it until you update the `sha256-...` value in `deploy/nginx.conf` (it appears in each of the four header blocks). The browser's developer console shows the correct hash in the error message. TLS/HTTPS must be provided by whatever sits in front of the server.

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
