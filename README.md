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

Customers browse the shop, choose options (length, density, etc.) and build an order. The order is kept **only in the customer's own browser**. When they are ready, they send it as a WhatsApp message to the location they choose. There are no online payments, and the site stores nothing on a server: payment and delivery are arranged by chat.

## 3. Editing guide

### Products and prices: `site/assets/data/products.json`

Each entry in `products` has these fields:

| Field | Meaning |
|---|---|
| `id` | Unique short name used in the page address (`product.html?id=...`). Lower-case, dashes, no spaces. |
| `name` | Product title. |
| `category` | `wigs`, `beauty`, `bundles` or `closures` (used by the shop filters). |
| `texture` | e.g. `body-wave`, `deep-wave`, `straight`, `kinky-curly`, or `none`. |
| `lace` | `lace-front`, `hd-lace`, `glueless` or `none`; `laceLabel` is the text shown (e.g. "13x4 Transparent Lace Front"). |
| `basePrice` | Starting price in USD. |
| `options` | Choices the customer makes. Each has an `id` (`length`, `density`, `part`, `bundles`, `size`), a `label`, and `values`. Each value has a `label`, a `value`, and `add` (extra dollars added to the base price). Bundle sets may also use `multiplier` (multiplies the price) and `plus` (flat amount added after multiplying). |
| `lengths` | List of available lengths, for the shop's length filter. |
| `badge` | Optional label on the product card ("Best Seller", "New", "Glueless"); `bestseller` marks best sellers. |
| `description`, `details`, `care` | Text shown on the product page (`details` is a list of bullet points). |
| `images` | List of photo paths (see below). |
| `art` | Settings for the generated gold-line illustration shown when there is no photo. |
| `placeholder` | `true` while the product is sample content. |

Price shown = (`basePrice` + the `add` of each chosen value) x `multiplier` (if any) + `plus` (if any).

**Adding real photos:** put the image files in `site/assets/img/products/` (create the folder if it does not exist), then list them in the product's `images`, for example `"images": ["assets/img/products/body-wave-1.webp", "assets/img/products/body-wave-2.webp"]`. The first image is the main one; with two or more, a thumbnail gallery appears. WebP or JPG are recommended, kept reasonably small.

**The products are currently SAMPLE placeholders with sample prices**, and the "Best Seller" and "New" badges are placeholders too. Replace them with real data before relying on them.

After changing products, regenerate the sitemap (see "After changing products" below).

### Contact info, locations, WhatsApp, socials, announcements: `site/assets/js/config.js`

- `locations`: name, phone and WhatsApp number (`wa`, digits only with country code) for each location. Orders go to the WhatsApp number of the location the customer picks.
- `address` and `mapsUrl`: the address and map link on the contact page.
- `socials`: Facebook, Instagram and TikTok. **The Facebook and Instagram links are placeholders that point at a search for "Maison Dorcin"** until the real page URLs are added.
- `announcements`: the rotating messages in the bar at the top of every page.
- Reviews/testimonials are **switched off** (`showReviews: false`, empty `testimonials`). Only turn them on with real customer reviews.

### Images: `site/assets/img/`

`model.webp` and `emblem.webp` (home page), `salon.webp`, `showroom.webp`, `bag.webp`, `og.jpg` (the preview picture shown when the link is shared), plus the favicons and `apple-touch-icon.png`. Replace a file with one of the same name and size/proportions to swap it.

### After changing products

```
python3 tools/seo_base_url.py
```

This rewrites `site/sitemap.xml` and `site/robots.txt` from the product list and keeps the web address in the page metadata consistent (it is safe to run repeatedly). Optionally pass a different site folder: `python3 tools/seo_base_url.py path/to/site`.

### Cache-busting

Browsers keep old copies of CSS and JavaScript. When you change anything in `site/assets/css/` or `site/assets/js/`, increase the version number on the `?v=` links in the HTML files (`index.html`, `shop.html`, `product.html`, `contact.html`, `404.html`). It is currently `v=3` (for example `assets/css/site.css?v=3`); change every occurrence to `v=4`, and so on.

## 4. Preview locally

```
cd site && python3 -m http.server 8000
```

Then open http://localhost:8000.

## 5. Hosting

Any static web host works: just serve the `site/` folder. `deploy/nginx.conf` is the nginx configuration used in production. It sets caching and security headers, including a **Content-Security-Policy (CSP)** that only allows the site's own files plus one specific inline script, identified by a hash. If you edit that inline script (the small `<script>` in the HTML `<head>` of each page), the browser will block it until you update the `sha256-...` value in `deploy/nginx.conf` (it appears in each of the four header blocks). The browser's developer console shows the correct hash in the error message. TLS/HTTPS must be provided by whatever sits in front of the server.

## 6. Placeholder checklist (still sample content)

- Products, prices, specifications and photos in `products.json`
- "Best Seller" / "New" badges
- Facebook and Instagram URLs in `config.js`
- Salon and showroom images are concept renders, not real photos
- Addresses and opening hours for New York, Delmas 19 and St. Raphaël (only the Hinche address is currently listed)

## 7. Credits and licensing

© 2026 Maison Dorcin. All rights reserved. The code, design, logo, images and text may not be reused without permission (see `LICENSE`).

Fonts Cinzel and Jost are under the SIL Open Font License (see `site/assets/fonts/OFL.txt`).
