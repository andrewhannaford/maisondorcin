#!/usr/bin/env python3
"""Build step for the Maison Dorcin site (python3 standard library + Pillow).

    python3 tools/build.py            regenerate every generated file in site/
    python3 tools/build.py --check    exit 1 if any generated file is missing or stale (used by tools/check.py)

The root English pages (index/shop/catalogue/contact.html) and product.html are the SOURCES. From them (and from
assets/i18n/*.json + assets/data/products.json) this script writes, using the same data-i18n / data-i18n-html /
data-i18n-attr substitutions that assets/js/i18n.js applies in the browser:

  site/{fr,ht}/{index,shop,catalogue,contact}.html   the French / Kreyol copies of the static pages
  site/p/<id>.html, site/{fr,ht}/p/<id>.html          one page per product and language (name, photo, description pre-rendered)
  site/assets/img/share/<id>.jpg                     1200x630 link-preview image per product (tools/share-manifest.json = what they were made from)
  site/sitemap.xml, site/robots.txt                  every URL in every language, with hreflang alternates

and it rewrites, in the root pages themselves, the generated <!--seo--> block (canonical, hreflang, Open Graph, Twitter, JSON-LD),
the <html lang>, the substituted texts, and the siteUrl in assets/js/config.js. BASE_URL below is the one place the public address lives.
"""
import argparse, hashlib, html, json, pathlib, re, sys

BASE_URL = "https://maisondorcin.com"

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
LANGS = ["en", "fr", "ht"]
LOCALE = {"en": "en_US", "fr": "fr_FR", "ht": "ht_HT"}
STATIC_PAGES = ["index", "shop", "catalogue", "contact"]       # root sources, one copy per language
SHARE_DIR = SITE / "assets" / "img" / "share"
MANIFEST = ROOT / "tools" / "share-manifest.json"
SHARE_VERSION = "4"                                            # bump when the share-image design changes
DEFAULT_OG = "/assets/img/og.jpg"

# LocalBusiness JSON-LD of the home page (the description follows the page language)
BUSINESS = {
    "name": "Maison Dorcin",
    "alternateName": "Maison Dorcin Ti-Clémance",
    "telephone": ["+1 862 704 0412", "+509 40 79 7914", "+509 47 40 3416", "+509 32 91 4031"],
    "address": {"@type": "PostalAddress", "streetAddress": "22 Charlemagne Peralte", "addressLocality": "Hinche", "addressCountry": "HT"},
    "areaServed": ["New York", "Haiti"],
    "sameAs": ["https://www.tiktok.com/@maisondorcinhair"],
}


# ---------------------------------------------------------------- helpers
def flat(o, pre=""):
    """Same flattening as i18n.js: nested objects -> 'a.b.c', arrays kept whole, '_meta' skipped."""
    out = {}
    for k, v in o.items():
        if k == "_meta":
            continue
        key = pre + "." + k if pre else k
        if isinstance(v, dict):
            out.update(flat(v, key))
        else:
            out[key] = v
    return out


DICT = {c: flat(json.loads((SITE / ("assets/i18n/%s.json" % c)).read_text(encoding="utf-8"))) for c in LANGS}
DATA = json.loads((SITE / "assets/data/products.json").read_text(encoding="utf-8"))
PRODUCTS = DATA["products"]


def tr(lang, key):
    """MD.t(key) without variables: the language's text, else English."""
    d = DICT[lang]
    v = d[key] if key in d else DICT["en"].get(key, key)
    return v if isinstance(v, str) else str(v)


def esc_text(s):
    return html.escape(s, quote=False)


def esc_attr(s):
    return html.escape(s, quote=True)


def lang_prefix(lang):
    return "" if lang == "en" else "/" + lang


def page_url(page, lang):
    """Root-absolute path of a page: 'index' | 'shop' | 'catalogue' | 'contact' | 'p/<id>'."""
    pre = lang_prefix(lang)
    if page == "index":
        return pre + "/"
    return "%s/%s.html" % (pre, page)


def abs_url(path):
    return BASE_URL + path


def path_to_file(path):
    """/fr/ -> site/fr/index.html ; /fr/shop.html -> site/fr/shop.html"""
    rel = path.lstrip("/")
    if rel == "" or rel.endswith("/"):
        rel += "index.html"
    return rel


def pf(p, lang, field):
    """MD.pf: product text in a language, falling back to the English field."""
    v = ((p.get("i18n") or {}).get(lang) or {}).get(field)
    return v if v not in (None, "", []) else p.get(field)


# ---------------------------------------------------------------- data-i18n substitution (mirrors i18n.js applyStatic)
TAG = re.compile(r"<(?P<tag>[a-zA-Z][\w-]*)(?P<attrs>[^<>]*)>")


def set_attr(attrs, name, value):
    pat = re.compile(r'(\s%s=")[^"]*(")' % re.escape(name))
    if pat.search(attrs):
        return pat.sub(lambda m: m.group(1) + value + m.group(2), attrs, count=1)
    return attrs.rstrip().rstrip("/").rstrip() + ' %s="%s"' % (name, value)


def apply_i18n(src, lang):
    out, pos = [], 0
    for m in TAG.finditer(src):
        if m.start() < pos:
            continue
        attrs = m.group("attrs")
        if "data-i18n" not in attrs:
            continue
        tag, new_attrs = m.group("tag"), attrs
        am = re.search(r'\sdata-i18n-attr="([^"]*)"', attrs)
        if am:
            for pair in am.group(1).split(";"):
                i = pair.find(":")
                if i > 0:
                    new_attrs = set_attr(new_attrs, pair[:i].strip(), esc_attr(tr(lang, pair[i + 1:].strip())))
        km = re.search(r'\sdata-i18n="([^"]*)"', attrs)
        hm = re.search(r'\sdata-i18n-html="([^"]*)"', attrs)
        out.append(src[pos:m.start()])
        out.append("<%s%s>" % (tag, new_attrs))
        pos = m.end()
        if km or hm:
            close = src.find("</%s>" % tag, pos)
            inner = src[pos:close]
            assert close > 0 and ("<" + tag) not in inner and "data-i18n" not in inner, "unsupported nesting near: " + src[m.start():m.start() + 80]
            new_inner = esc_text(tr(lang, km.group(1))) if km else inner
            if hm:
                new_inner = tr(lang, hm.group(1))      # first-party dictionary markup
            out.append(new_inner)
            pos = close
    out.append(src[pos:])
    return "".join(out)


LINK = re.compile(r'\b(href|action)="/(?:(index|shop|catalogue|contact)\.html)?([?#][^"]*)?"')


def localize_links(src, lang):
    """/shop.html?x -> /fr/shop.html?x, / -> /fr/ (internal page links only; assets are shared)."""
    if lang == "en":
        return src
    return LINK.sub(lambda m: '%s="%s%s"' % (m.group(1), page_url(m.group(2) or "index", lang), m.group(3) or ""), src)


def add_lang_preload(src, lang):
    if lang == "en":
        return src
    tag = '<link rel="preload" as="fetch" href="/assets/i18n/en.json" crossorigin>'
    assert tag in src
    return src.replace(tag, tag + '\n<link rel="preload" as="fetch" href="/assets/i18n/%s.json" crossorigin>' % lang, 1)


def get_title(s):
    return html.unescape(re.search(r"<title[^>]*>(.*?)</title>", s, re.S).group(1))


def get_desc(s):
    return html.unescape(re.search(r'<meta name="description" content="([^"]*)"', s).group(1))


SEO_RE = re.compile(r"<!--seo-->.*?<!--/seo-->", re.S)


def seo_block(lang, page, title, desc, image_path, og_type="website", extra=""):
    """canonical + hreflang + Open Graph + Twitter (+ JSON-LD). `page` is 'index'|'shop'|..|'p/<id>'."""
    url = abs_url(page_url(page, lang))
    L = ["<!--seo-->", '<link rel="canonical" href="%s">' % url]
    for c in LANGS:
        L.append('<link rel="alternate" hreflang="%s" href="%s">' % (c, abs_url(page_url(page, c))))
    L.append('<link rel="alternate" hreflang="x-default" href="%s">' % abs_url(page_url(page, "en")))
    L += [
        '<meta property="og:type" content="%s">' % og_type,
        '<meta property="og:site_name" content="Maison Dorcin">',
        '<meta property="og:title" content="%s">' % esc_attr(title),
        '<meta property="og:description" content="%s">' % esc_attr(desc),
        '<meta property="og:image" content="%s">' % abs_url(image_path),
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta property="og:url" content="%s">' % url,
        '<meta property="og:locale" content="%s">' % LOCALE[lang],
    ]
    for c in LANGS:
        if c != lang:
            L.append('<meta property="og:locale:alternate" content="%s">' % LOCALE[c])
    L.append('<meta name="twitter:card" content="summary_large_image">')
    if extra:
        L.append(extra)
    L.append("<!--/seo-->")
    return "\n".join(L)


def ld(obj):
    return '<script type="application/ld+json">\n%s\n</script>' % json.dumps(obj, ensure_ascii=False, indent=2).replace("</", "<\\/")


# ---------------------------------------------------------------- static pages
def build_static(page, lang, source):
    s = SEO_RE.sub("<!--seo-->\n<!--/seo-->", source)           # source may already hold its generated block
    s = apply_i18n(s, lang)
    s = localize_links(s, lang)
    s = add_lang_preload(s, lang)
    s = re.sub(r'<html lang="[^"]*">', '<html lang="%s">' % lang, s, count=1)
    title, desc = get_title(s), get_desc(s)
    extra = ""
    if page == "index":
        obj = {"@context": "https://schema.org", "@type": "LocalBusiness"}
        obj["name"] = BUSINESS["name"]; obj["alternateName"] = BUSINESS["alternateName"]
        obj["description"] = desc; obj["url"] = abs_url(page_url("index", lang)); obj["image"] = abs_url(DEFAULT_OG)
        for k in ("telephone", "address", "areaServed", "sameAs"):
            obj[k] = BUSINESS[k]
        extra = ld(obj)
    block = seo_block(lang, page, title, desc, DEFAULT_OG, "website", extra)
    return SEO_RE.sub(lambda m: block, s, count=1)


# ---------------------------------------------------------------- product pages
def default_sel(p):
    return {o["id"]: o["values"][0]["value"] for o in p["options"]}


def start_index(p):
    """The photo shown first (mirrors product.js: leadImage keeps images[0]; otherwise the default option's photo)."""
    imgs = [x for x in (p.get("images") or []) if isinstance(x, str) and x]
    if not imgs:
        return None, imgs
    if p.get("leadImage"):
        return 0, imgs
    sel, out = default_sel(p), -1
    for o in p["options"]:
        v = next((x for x in o["values"] if str(x["value"]) == str(sel[o["id"]])), o["values"][0])
        im = v.get("image")
        i = imgs.index(im) if isinstance(im, str) and im in imgs else im
        if isinstance(i, int) and not isinstance(i, bool) and 0 <= i < len(imgs):
            out = i
    i = max(0, out)
    return (i if i < len(imgs) else 0), imgs


def label(prefix, key, lang):
    k = "%s.%s" % (prefix, key)
    return tr(lang, k) if k in DICT["en"] else key


def eyebrow_html(p, lang):
    if p["category"] != "beauty":
        parts = []
        if not p.get("showCategory"):
            if p["texture"] != "none" and not (isinstance(p.get("textures"), list) and len(p["textures"]) > 1):
                parts.append(label("tex", p["texture"], lang))
        parts.append(pf(p, lang, "laceLabel"))
        return esc_attr(" · ".join(parts))
    beauty = tr(lang, "pdp.beauty_suffix")
    return '<span lang="ht">Pwodwi Bote</span>' + (" · " + esc_attr(beauty) if beauty else "")


def pdp_html(p, lang):
    """The top of the product page as product.js renders it (gallery, eyebrow, name, price slot, description), so hydrating does not move anything."""
    nm = pf(p, lang, "name")
    start, imgs = start_index(p)
    multi = len(imgs) >= 2
    if imgs:
        def src(path, i):
            return ('src="/%s"' if i == start else 'data-src="/%s"') % esc_attr(path)
        main = "".join('<div class="%s" data-v="%d"><img %s alt="%s" width="320" height="400"%s></div>' % ("is-on" if i == start else "", i, src(s, i), esc_attr(nm), ' fetchpriority="high"' if i == start else "") for i, s in enumerate(imgs))
        thumbs = ""
        if multi:
            thumbs = '<div class="gallery__thumbs" role="group" aria-label="%s">' % esc_attr(tr(lang, "pdp.images")) + "".join(
                '<button type="button" aria-label="%s" aria-pressed="%s" data-t="%d"><img %s alt="" width="68" height="85"></button>' % (
                    esc_attr(tr(lang, "pdp.show_image").replace("{n}", str(i + 1))), "true" if i == start else "false", i, src(s, i))
                for i, s in enumerate(imgs)) + "</div>"
    else:
        main, thumbs = '<div class="is-on" data-v="0"></div>', ""      # generated gold-line art: drawn by JS
    explain = pf(p, lang, "explain")
    return ('<div class="pdp"><div class="gallery%s"><div class="gallery__main">%s</div>%s</div>'
            '<div class="pdp__info"><p class="eyebrow" style="margin:0">%s</p><h1>%s</h1><p class="price-big" id="price">&nbsp;</p>'
            '<p class="pdp__desc">%s</p>%s</div></div>') % (
        "" if multi else " gallery--single", main, thumbs, eyebrow_html(p, lang), esc_attr(nm),
        esc_attr(pf(p, lang, "description")), ('<p class="pdp__explain">%s</p>' % esc_attr(explain)) if explain else "")


def build_product(p, lang, template):
    s = SEO_RE.sub("<!--seo-->\n<!--/seo-->", template)
    s = apply_i18n(s, lang)
    s = localize_links(s, lang)
    s = add_lang_preload(s, lang)
    s = re.sub(r'<html lang="[^"]*">', '<html lang="%s">' % lang, s, count=1)
    nm, desc = pf(p, lang, "name"), pf(p, lang, "description")
    title = "%s | Maison Dorcin" % nm
    s = re.sub(r"<title[^>]*>.*?</title>", lambda m: "<title>%s</title>" % esc_text(title), s, count=1, flags=re.S)
    s = re.sub(r'<meta name="description" [^>]*>', lambda m: '<meta name="description" content="%s">' % esc_attr(desc), s, count=1)
    s = s.replace("<!--crumb--><!--/crumb-->", esc_text(nm))
    s = re.sub(r"<!--pdp-->.*?<!--/pdp-->", lambda m: pdp_html(p, lang), s, count=1, flags=re.S)
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": tr(lang, "pdp.crumb_home"), "item": abs_url(page_url("index", lang))},
        {"@type": "ListItem", "position": 2, "name": tr(lang, "pdp.crumb_shop"), "item": abs_url(page_url("shop", lang))},
        {"@type": "ListItem", "position": 3, "name": nm, "item": abs_url(page_url("p/" + p["id"], lang))}]}
    block = seo_block(lang, "p/" + p["id"], title, desc, "/assets/img/share/%s.jpg" % p["id"], "product", ld(crumbs))
    return SEO_RE.sub(lambda m: block, s, count=1)


def build_legacy_product(template):
    """product.html stays for old links (it forwards to /<lang>/p/<id>.html): noindex, no canonical, not in the sitemap."""
    return SEO_RE.sub('<!--seo-->\n<meta name="robots" content="noindex">\n<!--/seo-->', template)


# ---------------------------------------------------------------- sitemap / robots / config
def sitemap():
    pages = list(STATIC_PAGES) + ["p/" + p["id"] for p in PRODUCTS]
    L = ['<?xml version="1.0" encoding="UTF-8"?>',
         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for pg in pages:
        for lang in LANGS:
            L.append("  <url>")
            L.append("    <loc>%s</loc>" % abs_url(page_url(pg, lang)))
            for c in LANGS:
                L.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (c, abs_url(page_url(pg, c))))
            L.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % abs_url(page_url(pg, "en")))
            L.append("  </url>")
    L.append("</urlset>")
    return "\n".join(L) + "\n"


def robots():
    return "User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n" % BASE_URL


def config_js():
    p = SITE / "assets/js/config.js"
    s = p.read_text(encoding="utf-8")
    return re.sub(r'(siteUrl:\s*")[^"]*(")', lambda m: m.group(1) + BASE_URL + m.group(2), s, count=1)


# ---------------------------------------------------------------- share images
def share_source(p):
    start, imgs = start_index(p)
    return (imgs[start] if start is not None else None)


def share_hash(p):
    h = hashlib.sha256(SHARE_VERSION.encode())
    src = share_source(p)
    if src:
        h.update((SITE / src).read_bytes())
    h.update((SITE / "assets/img/emblem.webp").read_bytes())
    return h.hexdigest()[:16]


def make_share(p, dest):
    from PIL import Image, ImageDraw, ImageFilter
    S = 2                                                   # draw at 2x, then downsample for smooth edges
    W, H = 1200 * S, 630 * S
    def lerp(a, b, t):
        return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
    top, bot = (246, 241, 231), (233, 222, 201)           # ivory -> sand
    bg = Image.new("RGB", (1, H))
    for y in range(H):
        bg.putpixel((0, y), lerp(top, bot, y / (H - 1)))
    img = bg.resize((W, H))
    glow = Image.new("L", (W, H), 0)                        # soft light behind the photo
    ImageDraw.Draw(glow).ellipse((W // 2 - 520 * S, H // 2 - 330 * S, W // 2 + 520 * S, H // 2 + 330 * S), fill=120)
    img.paste(Image.new("RGB", (W, H), (251, 248, 241)), (0, 0), glow.filter(ImageFilter.GaussianBlur(120 * S)))
    d = ImageDraw.Draw(img)
    gold, gold_l = (184, 137, 59), (214, 178, 100)
    # double hairline frame
    d.rectangle((24 * S, 24 * S, W - 24 * S, H - 24 * S), outline=gold_l, width=S * 3 // 2)
    d.rectangle((34 * S, 34 * S, W - 34 * S, H - 34 * S), outline=gold_l, width=max(1, S // 2))
    # arch-shaped photo
    aw, ah = 372, 465
    ax, ay = (1200 - aw) // 2, (630 - ah) // 2
    src = share_source(p)
    mask = Image.new("L", (aw * S, ah * S), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse((0, 0, aw * S - 1, aw * S - 1), fill=255)
    md.rectangle((0, aw * S // 2, aw * S - 1, ah * S - 1), fill=255)
    if src:
        ph = Image.open(SITE / src).convert("RGB")
        r = max(aw * S / ph.width, ah * S / ph.height)
        ph = ph.resize((round(ph.width * r), round(ph.height * r)), Image.LANCZOS)
        ph = ph.crop(((ph.width - aw * S) // 2, (ph.height - ah * S) // 2, (ph.width - aw * S) // 2 + aw * S, (ph.height - ah * S) // 2 + ah * S))
    else:
        ph = Image.new("RGB", (aw * S, ah * S), (236, 227, 210))
    # soft shadow, photo, gold keyline offset around the arch
    sh = Image.new("L", (W, H), 0)
    sh.paste(mask, (ax * S, ay * S + 14 * S))
    img.paste(Image.new("RGB", (W, H), (120, 92, 40)), (0, 0), sh.filter(ImageFilter.GaussianBlur(22 * S)).point(lambda v: v * 0.35))
    img.paste(ph, (ax * S, ay * S), mask)
    o = 11
    kw, kh, lw = (aw + 2 * o) * S, (ah + 2 * o) * S, S * 3 // 2
    kl = Image.new("L", (kw, kh), 0)
    kd = ImageDraw.Draw(kl)
    kd.arc((0, 0, kw - 1, kw - 1), 180, 360, fill=255, width=lw)
    kd.line((lw // 2, kw // 2, lw // 2, kh - 1), fill=255, width=lw)
    kd.line((kw - 1 - lw // 2, kw // 2, kw - 1 - lw // 2, kh - 1), fill=255, width=lw)
    kd.line((0, kh - 1 - lw // 2, kw - 1, kh - 1 - lw // 2), fill=255, width=lw)
    img.paste(Image.new("RGB", kl.size, gold), ((ax - o) * S, (ay - o) * S), kl)
    # crown emblem + rule in each side gutter (language-neutral, no text)
    em = Image.open(SITE / "assets/img/emblem.webp").convert("RGBA")
    ew = 190
    em = em.resize((ew * S, round(em.height * ew / em.width * S)), Image.LANCZOS)
    d = ImageDraw.Draw(img)
    def rule(x0, x1, y):
        n = (x1 - x0) * S
        for i in range(n):
            t = i / max(1, n - 1)
            c = lerp(gold, (233, 201, 122), 1 - abs(2 * t - 1))
            d.line((x0 * S + i, y * S, x0 * S + i, y * S + S - 1), fill=c)
    gut = (600 - (aw // 2 + o) - 34) // 2 + 17                  # centre of each gutter, between the frame and the arch
    ey = 315 - em.height // S // 2 - 14
    ry = ey + em.height // S + 22
    if not src:        # no photo (beauty products): the crown sits in the arch, the gutters carry only the rule
        big = Image.open(SITE / "assets/img/emblem.webp").convert("RGBA")
        big = big.resize((250 * S, round(big.height * 250 / big.width * S)), Image.LANCZOS)
        img.paste(big, ((1200 // 2) * S - big.width // 2, (315 - 8) * S - big.height // 2), big)
    for cx in (gut, 1200 - gut):
        if src:
            img.paste(em, (cx * S - em.width // 2, ey * S), em)
        rule(cx - 75, cx + 75, ry if src else 315)
        dm = 6 * S
        yy = ry if src else 315
        d.polygon([(cx * S, yy * S - dm), (cx * S + dm, yy * S + S // 2), (cx * S, yy * S + dm), (cx * S - dm, yy * S + S // 2)], fill=gold)
    img = img.resize((1200, 630), Image.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    for q in (82, 78, 74, 70, 66):
        img.save(dest, "JPEG", quality=q, optimize=True, progressive=True)
        if dest.stat().st_size <= 80 * 1024:
            break


def share_state():
    try:
        return json.loads(MANIFEST.read_text(encoding="utf-8"))
    except Exception:
        return {}


# ---------------------------------------------------------------- main
def collect():
    """{relative path under site/: text} for every generated text file."""
    out = {}
    src = {pg: (SITE / (pg + ".html")).read_text(encoding="utf-8") for pg in STATIC_PAGES}
    tpl = (SITE / "product.html").read_text(encoding="utf-8")
    for pg in STATIC_PAGES:
        for lang in LANGS:
            out[path_to_file(page_url(pg, lang))] = build_static(pg, lang, src[pg])
    out["product.html"] = build_legacy_product(tpl)
    for p in PRODUCTS:
        for lang in LANGS:
            out[path_to_file(page_url("p/" + p["id"], lang))] = build_product(p, lang, tpl)
    out["sitemap.xml"] = sitemap()
    out["robots.txt"] = robots()
    out["assets/js/config.js"] = config_js()
    return out


def stale_files(expected):
    """generated files that exist on disk but are no longer produced (e.g. a removed product)"""
    keep, extra = set(expected), []
    for d in ("fr", "ht", "p"):
        for f in sorted((SITE / d).rglob("*.html")) if (SITE / d).exists() else []:
            if f.relative_to(SITE).as_posix() not in keep:
                extra.append(f)
    return extra


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="do not write; exit 1 if generated files are stale")
    ap.add_argument("--force-images", action="store_true", help="regenerate every share image")
    a = ap.parse_args()
    out = collect()
    state, bad, wrote = share_state(), [], 0

    # share images (checked by manifest + size; JPEG bytes can differ between Pillow versions)
    new_state = {}
    for p in PRODUCTS:
        f = SHARE_DIR / (p["id"] + ".jpg")
        h = share_hash(p)
        new_state[p["id"]] = h
        ok = f.is_file() and state.get(p["id"]) == h
        if ok:
            try:
                from PIL import Image
                ok = Image.open(f).size == (1200, 630)
            except Exception:
                ok = False
        if a.check:
            if not ok:
                bad.append("assets/img/share/%s.jpg (missing or stale)" % p["id"])
        elif not ok or a.force_images:
            make_share(p, f); wrote += 1
    for f in sorted(SHARE_DIR.glob("*.jpg")) if SHARE_DIR.exists() else []:
        if f.stem not in new_state:
            if a.check:
                bad.append("assets/img/share/%s (no such product)" % f.name)
            else:
                f.unlink()
    if a.check:
        if state != new_state:
            bad.append("tools/share-manifest.json")
    else:
        MANIFEST.write_text(json.dumps(new_state, indent=1, sort_keys=True) + "\n", encoding="utf-8")

    for rel, text in sorted(out.items()):
        f = SITE / rel
        cur = f.read_text(encoding="utf-8") if f.is_file() else None
        if cur != text:
            if a.check:
                bad.append(rel)
            else:
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_text(text, encoding="utf-8"); wrote += 1
    for f in stale_files(out):
        if a.check:
            bad.append(f.relative_to(SITE).as_posix() + " (no longer generated)")
        else:
            f.unlink(); wrote += 1
    if not a.check:
        for d in ("fr/p", "ht/p", "p", "fr", "ht"):      # drop empty folders
            q = SITE / d
            if q.is_dir() and not any(q.iterdir()):
                q.rmdir()

    if a.check:
        if bad:
            print("build.py --check: %d generated file(s) are stale. Run `python3 tools/build.py` and commit the result:" % len(bad))
            for b in bad[:30]:
                print("  -", b)
            if len(bad) > 30:
                print("  ... and %d more" % (len(bad) - 30))
            sys.exit(1)
        print("build.py --check: %d generated files + %d share images are up to date" % (len(out), len(PRODUCTS)))
    else:
        print("build.py: %d generated files checked, %d written (base %s)" % (len(out) + len(PRODUCTS), wrote, BASE_URL))


if __name__ == "__main__":
    main()
