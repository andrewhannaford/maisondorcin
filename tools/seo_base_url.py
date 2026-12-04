#!/usr/bin/env python3
"""Single place for the site's public base URL.

Edit BASE_URL below if the domain ever changes, then run:
    python3 tools/seo_base_url.py [site_dir]
It (re)writes robots.txt + sitemap.xml (from assets/data/products.json) and rewrites every
absolute URL of the old base in the HTML files (canonical, og:url, og:image, JSON-LD).
"""
import json, re, sys, pathlib

BASE_URL = "https://maisondorcin.com"

site = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / "site"

def fix_html(p):
    s = p.read_text()
    t = s
    # replace only the scheme+host part of the known absolute URLs
    t = re.sub(r'https?://[A-Za-z0-9.-]+/(?=assets/img/og\.jpg)', BASE_URL + "/", t)
    t = re.sub(r'(rel="canonical" href=")https?://[A-Za-z0-9.-]+/', r"\g<1>" + BASE_URL + "/", t)
    t = re.sub(r'(property="og:url" content=")https?://[A-Za-z0-9.-]+/', r"\g<1>" + BASE_URL + "/", t)
    t = re.sub(r'("url": ")https?://[A-Za-z0-9.-]+/', r"\g<1>" + BASE_URL + "/", t)
    if t != s:
        p.write_text(t); print("updated", p.name)

for f in ("index.html", "shop.html", "catalogue.html", "contact.html"):
    fix_html(site / f)

d = json.load(open(site / "assets/data/products.json"))
urls = ["/", "/shop.html", "/catalogue.html", "/contact.html"] + ["/product.html?id=" + p["id"] for p in d["products"]]
xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
      "".join("  <url><loc>%s%s</loc></url>\n" % (BASE_URL, u) for u in urls) + "</urlset>\n"
(site / "sitemap.xml").write_text(xml)
(site / "robots.txt").write_text("User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n" % BASE_URL)
print("wrote robots.txt + sitemap.xml (%d urls) for %s" % (len(urls), BASE_URL))
