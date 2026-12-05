#!/usr/bin/env python3
"""Pre-upload sanity checks for the Maison Dorcin site (python3 standard library only).

    python3 tools/check.py                    run every check; exit code 1 if any fails
    python3 tools/check.py --update-fallback  regenerate the built-in English fallback in assets/js/i18n.js from en.json, then check

Checks: all JSON parses; products.json schema (unique ids, required fields, every image file exists, option values
have labels, fr/ht text per product); en/fr/ht key parity; the CSP sha256 in deploy/nginx.conf matches the inline
script of every page; sitemap.xml matches the pages + product ids; every internal href/src/srcset in the HTML
resolves to a file; no leftover ?v= cache-busters; the English fallback inside i18n.js matches en.json.
"""
import hashlib, base64, json, pathlib, re, sys
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
errors, warns = [], []
def err(msg): errors.append(msg)
def ok(name, n0):
    print(("FAIL " if len(errors) > n0 else "ok   ") + name)

def flat(o, pre=""):
    out = {}
    for k, v in o.items():
        if k == "_meta": continue
        key = pre + "." + k if pre else k
        if isinstance(v, dict): out.update(flat(v, key))
        else: out[key] = v
    return out

# ---------- 1. JSON parses ----------
n0 = len(errors)
J = {}
for p in sorted(SITE.rglob("*.json")):
    try: J[p.relative_to(SITE).as_posix()] = json.loads(p.read_text(encoding="utf-8"))
    except Exception as e: err("JSON %s: %s" % (p.relative_to(ROOT), e))
for p in sorted(SITE.glob("*.html")):   # JSON-LD blocks
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', p.read_text(encoding="utf-8"), re.S):
        try: json.loads(m.group(1))
        except Exception as e: err("JSON-LD in %s: %s" % (p.name, e))
ok("JSON files parse (%d files)" % len(J), n0)

# ---------- 2. products.json ----------
n0 = len(errors)
data = J.get("assets/data/products.json", {})
prods = data.get("products", [])
ids, REQ = set(), ["id", "name", "category", "texture", "lace", "laceLabel", "basePrice", "options", "description", "details", "care"]
CATS = {"lace-front-wigs", "bob-wigs", "pixie-wigs", "bundles", "closures", "beauty"}
LACES = {"lace-front", "closure", "frontal", "none"}
shared = (data.get("i18n") or {}).get("options", {})
for p in prods:
    pid = p.get("id", "?")
    for f in REQ:
        if f not in p: err("product %s: missing field %s" % (pid, f))
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", str(pid)): err("product %s: id must be lower-case words with dashes" % pid)
    if pid in ids: err("duplicate product id %s" % pid)
    ids.add(pid)
    if p.get("category") not in CATS: err("product %s: unknown category %s" % (pid, p.get("category")))
    if p.get("lace") not in LACES: err("product %s: unknown lace %s" % (pid, p.get("lace")))
    if not isinstance(p.get("basePrice"), (int, float)): err("product %s: basePrice must be a number" % pid)
    imgs = p.get("images") or []
    for im in imgs:
        if not (SITE / im).is_file(): err("product %s: image file missing: %s" % (pid, im))
    if "hoverImage" in p and not (isinstance(p["hoverImage"], int) and 0 <= p["hoverImage"] < len(imgs)): err("product %s: hoverImage out of range" % pid)
    for o in p.get("options", []):
        if not o.get("id") or not o.get("label"): err("product %s: option without id/label" % pid)
        if not o.get("values"): err("product %s: option %s has no values" % (pid, o.get("id")))
        sl = shared.get(o.get("id"), {}).get("label", {})
        for lg in ("fr", "ht"):
            if not sl.get(lg): err("products.json i18n.options.%s.label.%s missing" % (o.get("id"), lg))
        seen = set()
        for v in o.get("values", []):
            if not str(v.get("label", "")).strip(): err("product %s option %s: value without label: %r" % (pid, o.get("id"), v))
            if "value" not in v or "add" not in v: err("product %s option %s: value needs value+add: %r" % (pid, o.get("id"), v))
            if str(v.get("value")) in seen: err("product %s option %s: duplicate value %r" % (pid, o.get("id"), v.get("value")))
            seen.add(str(v.get("value")))
            if "image" in v:
                i = v["image"]
                if not ((isinstance(i, int) and 0 <= i < len(imgs)) or i in imgs): err("product %s option %s: image %r not in images" % (pid, o.get("id"), i))
            if v.get("swatch") and not re.fullmatch(r"#[0-9a-fA-F]{3,8}", v["swatch"]): err("product %s: bad swatch %r" % (pid, v["swatch"]))
    tr = p.get("i18n") or {}
    for lg in ("fr", "ht"):
        t = tr.get(lg)
        if not t: err("product %s: i18n.%s missing" % (pid, lg)); continue
        for f in ("name", "description", "details", "care"):
            if not t.get(f): err("product %s: i18n.%s.%s missing" % (pid, lg, f))
        if p.get("explain") and not t.get("explain"): err("product %s: i18n.%s.explain missing" % (pid, lg))
        if len(t.get("details", [])) != len(p.get("details", [])): err("product %s: i18n.%s.details has %d items, English has %d" % (pid, lg, len(t.get("details", [])), len(p.get("details", []))))
ok("products.json schema (%d products)" % len(prods), n0)

# ---------- 3. key parity ----------
n0 = len(errors)
L = {c: flat(J.get("assets/i18n/%s.json" % c, {})) for c in ("en", "fr", "ht")}
for c in ("fr", "ht"):
    miss = sorted(set(L["en"]) - set(L[c])); extra = sorted(set(L[c]) - set(L["en"]))
    for k in miss: err("%s.json missing key: %s" % (c, k))
    for k in extra: err("%s.json extra key (not in en.json): %s" % (c, k))
ok("en/fr/ht key parity (%d keys)" % len(L["en"]), n0)

# ---------- 4. CSP hash ----------
n0 = len(errors)
nginx = (ROOT / "deploy/nginx.conf").read_text(encoding="utf-8")
hashes = set(re.findall(r"'sha256-([A-Za-z0-9+/=]+)'", nginx))
if not hashes: err("no sha256 in deploy/nginx.conf")
for p in sorted(SITE.glob("*.html")):
    s = p.read_text(encoding="utf-8")
    inl = [m.group(1) for m in re.finditer(r"<script>(.*?)</script>", s, re.S)]
    if len(inl) != 1: err("%s: expected exactly 1 inline <script>, found %d" % (p.name, len(inl))); continue
    h = base64.b64encode(hashlib.sha256(inl[0].encode("utf-8")).digest()).decode()
    if h not in hashes: err("%s: inline script hash sha256-%s is not in deploy/nginx.conf" % (p.name, h))
ok("CSP sha256 matches the inline script of every page", n0)

# the analytics script must be on every page and talk only to the same origin (CSP connect-src 'self')
n0 = len(errors)
for p in sorted(SITE.glob("*.html")):
    s = p.read_text(encoding="utf-8")
    m = re.search(r'<script src="/?assets/js/count\.js" defer data-goatcounter="([^"]+)"', s)
    if not m: err("%s: missing the count.js analytics script" % p.name)
    elif m.group(1) != "https://maisondorcin.com/count": err("%s: data-goatcounter must be https://maisondorcin.com/count (same origin)" % p.name)
ok("count.js analytics tag on every page (same-origin endpoint)", n0)

# ---------- 5. sitemap ----------
n0 = len(errors)
base = re.search(r'BASE_URL = "([^"]+)"', (ROOT / "tools/seo_base_url.py").read_text(encoding="utf-8")).group(1)
want = {base + "/"} | {base + "/" + f for f in ("shop.html", "catalogue.html", "contact.html")} | {base + "/product.html?id=" + i for i in ids}
got = set(re.findall(r"<loc>(.*?)</loc>", (SITE / "sitemap.xml").read_text(encoding="utf-8")))
for u in sorted(want - got): err("sitemap.xml missing %s" % u)
for u in sorted(got - want): err("sitemap.xml has unknown url %s" % u)
for f in ("index.html", "shop.html", "product.html", "catalogue.html", "contact.html", "404.html"):
    if not (SITE / f).is_file(): err("page missing: " + f)
if not re.search(r'siteUrl:\s*"%s"' % re.escape(base), (SITE / "assets/js/config.js").read_text(encoding="utf-8")): err("config.js siteUrl must equal BASE_URL (%s)" % base)
ok("sitemap.xml matches pages + product ids", n0)

# ---------- 6. internal links ----------
n0 = len(errors)
class P(HTMLParser):
    def __init__(s): super().__init__(); s.refs = []
    def handle_starttag(s, tag, attrs):
        for k, v in attrs:
            if not v: continue
            if k in ("href", "src") and not (tag == "a" and k == "href" and False): s.refs.append((k, v))
            elif k == "srcset": s.refs += [("srcset", x.strip().split()[0]) for x in v.split(",") if x.strip()]
nrefs = 0
for p in sorted(SITE.glob("*.html")):
    ps = P(); ps.feed(p.read_text(encoding="utf-8"))
    for k, v in ps.refs:
        if re.match(r"^(https?:|mailto:|tel:|data:|#|//|javascript:)", v): continue
        path = unquote(urlsplit(v).path)
        if not path: continue
        f = (SITE / path.lstrip("/")) if path.startswith("/") else (SITE / path)
        nrefs += 1
        if not f.exists(): err("%s: %s=%r does not resolve to a file" % (p.name, k, v))
        if "?v=" in v: err("%s: leftover cache-buster in %r" % (p.name, v))
for p in sorted((SITE / "assets/js").glob("*.js")):
    if re.search(r"\?v=\d", p.read_text(encoding="utf-8")): err("%s: leftover ?v= cache-buster" % p.name)
ok("internal href/src/srcset resolve (%d refs)" % nrefs, n0)

# ---------- 7. English fallback in i18n.js ----------
n0 = len(errors)
GROUPS = ["a11y", "common", "err", "announce", "hdr", "lang", "nav", "mega", "tex", "lace", "cat", "art", "card", "stars", "bag", "wa", "loc", "foot", "search", "brand", "pdp", "shop"]
en = J.get("assets/i18n/en.json", {})
sub = {g: en[g] for g in GROUPS if g in en}
blob = json.dumps(sub, ensure_ascii=False, separators=(",", ":"))
jsp = SITE / "assets/js/i18n.js"
js = jsp.read_text(encoding="utf-8")
pat = re.compile(r"(/\*FALLBACK-EN-START\*/\n  var FALLBACK_EN = )(.*?)(;\n  /\*FALLBACK-EN-END\*/)", re.S)
m = pat.search(js)
if not m: err("i18n.js: FALLBACK-EN markers not found")
elif "--update-fallback" in sys.argv:
    jsp.write_text(pat.sub(lambda mm: mm.group(1) + blob + mm.group(3), js), encoding="utf-8"); print("updated FALLBACK_EN in i18n.js (%d bytes)" % len(blob))
elif m.group(2) != blob: err("i18n.js FALLBACK_EN is out of date with en.json: run `python3 tools/check.py --update-fallback`")
ok("English fallback in i18n.js matches en.json", n0)

for w in warns: print("warn", w)
if errors:
    print("\n%d problem(s):" % len(errors))
    for e in errors: print(" -", e)
    sys.exit(1)
print("\nAll checks passed.")
