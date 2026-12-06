/* Maison Dorcin: language support (English / Français / Kreyòl ayisyen).
   - Dictionaries live in assets/i18n/{en,fr,ht}.json (English is the source; missing keys fall back to English).
   - Static HTML keeps its English text (for crawlers) and carries data-i18n* attributes; this file swaps them in place.
   - JS-rendered strings use MD.t(key, vars).
   URLs: English lives at the root (/shop.html, /p/<id>.html), French under /fr/ and Kreyòl under /ht/ (same file names; tools/build.py writes them).
   On a /fr/ or /ht/ page the URL decides the language. On an English (root) page the old choice order picks a language and, if it is
   fr/ht, the visitor is sent to the equivalent localized URL (location.replace): ?lang=xx (then saved) > saved choice (localStorage md_lang_v1)
   > device time zone is Haiti (America/Port-au-Prince; Kreyòl, never saved) > browser language > English. A saved "en" is never redirected. */
(function () {
  "use strict";
  var MD = (window.MD = window.MD || {});
  var LANGS = ["en", "fr", "ht"], KEY = "md_lang_v1";
  var ROOT = (document.body && document.body.dataset.root) || "/";
  var dicts = {}, cur = "en", enFallback = false, redirecting = false;
  MD.LANGS = LANGS;

  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  function norm(c) { var m = /^(en|fr|ht)(?:[-_]|$)/i.exec(String(c || "").trim()); return m ? m[1].toLowerCase() : null; }

  /* nested dictionary -> flat "a.b.c" keys; arrays are kept whole (announcements) */
  function flatten(o, pre, out) {
    Object.keys(o).forEach(function (k) {
      if (k === "_meta") return;
      var v = o[k], key = pre ? pre + "." + k : k;
      if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out); else out[key] = v;
    });
    return out;
  }

  /* ---------- where am I? /fr/p/x.html -> language "fr", page "p/x" ---------- */
  var pm = /^\/(fr|ht)(\/.*)?$/.exec(location.pathname);
  var PATHLANG = pm ? pm[1] : null, REST = pm ? (pm[2] || "/") : location.pathname;
  var PAGE = null, PID = null, m2;
  if (REST === "/" || REST === "/index.html") PAGE = "index";
  else if ((m2 = /^\/(shop|catalogue|contact)\.html$/.exec(REST))) PAGE = m2[1];
  else if ((m2 = /^\/p\/([a-z0-9-]+)\.html$/.exec(REST))) { PAGE = "p/" + m2[1]; PID = m2[1]; }
  else if (REST === "/product.html") PAGE = "product";   /* legacy product.html?id=x: forwarded by product.js */
  /* null = the 404 page (served under any address) */
  MD.PATHLANG = PATHLANG; MD.page = PAGE; MD.pageId = PID;

  /* MD.url("shop", {texture: "curly"}, "fr") -> "/fr/shop.html?texture=curly". page: "index" | "shop" | "catalogue" | "contact" | "p/<id>",
     optionally followed by #hash. Always a root-absolute URL with an explicit file name (or "/", "/fr/" for the home page). */
  MD.url = function (page, params, lang) {
    lang = lang || MD.lang || "en";
    var pre = lang === "en" ? "" : "/" + lang, hash = "", i = page.indexOf("#");
    if (i > -1) { hash = page.slice(i); page = page.slice(0, i); }
    var path = page === "index" ? pre + "/" : pre + "/" + page + ".html";
    var qs = typeof params === "string" ? params.replace(/^\?/, "") : params ? Object.keys(params).map(function (k) { return k + "=" + encodeURIComponent(params[k]); }).join("&") : "";
    return path + (qs ? "?" + qs : "") + hash;
  };
  function search() { try { var u = new URLSearchParams(location.search); u.delete("lang"); var s = u.toString(); return s; } catch (e) { return ""; } }
  function save(code) { try { localStorage.setItem(KEY, code); } catch (e) { /* ignore */ } }
  function go(code) { redirecting = true; location.replace(MD.url(PAGE, search(), code) + location.hash); }
  /* strip a redundant ?lang= from the address bar without reloading */
  function tidy() { try { if (history.replaceState) { var s = search(); history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + location.hash); } } catch (e) { /* ignore */ } }

  function detect() {
    var q = null, saved = null, i, qs = location.search;
    try { q = norm(new URLSearchParams(qs).get("lang")); } catch (e) { /* ignore */ }
    var localizable = !!PAGE && PAGE !== "product";   /* pages that have a /fr/ and /ht/ twin (not the 404 page or legacy product.html) */
    if (PATHLANG) {   /* the address decides */
      if (q && q !== PATHLANG && localizable) { save(q); go(q); }
      else if (q) tidy();
      return PATHLANG;
    }
    if (q) { save(q); tidy(); }
    var want = q;
    if (!want) { try { want = norm(localStorage.getItem(KEY)); } catch (e) { /* ignore */ } }
    if (!want) {
      /* A device set to Haiti's time zone defaults to Kreyòl, whatever the browser language. Not persisted: it stays a default, not a choice. */
      try { if (Intl.DateTimeFormat().resolvedOptions().timeZone === "America/Port-au-Prince") want = "ht"; } catch (e) { /* ignore */ }
    }
    if (!want) {
      var prefs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
      for (i = 0; i < prefs.length; i++) { var n = norm(prefs[i]); if (n) { want = n; break; } }
    }
    want = want || "en";
    if (localizable) { if (want !== "en") go(want); return "en"; }   /* English page: fr/ht visitors are sent to their language's twin */
    return want;   /* 404 and legacy product.html have no twin: the chosen language is applied in place */
  }

  /* English chrome strings used only when assets/i18n/en.json cannot be fetched (stalled or failed network), so the header, navigation,
     footer and order drawer always render. Kept in step with en.json by `python3 tools/check.py` (regenerate: `python3 tools/check.py --update-fallback`). */
  /*FALLBACK-EN-START*/
  var FALLBACK_EN = {"a11y":{"skip":"Skip to content"},"common":{"loading":"Loading…","quantity":"Quantity","qty_dec":"Decrease quantity","qty_inc":"Increase quantity","close":"Close"},"err":{"load_title":"Could not load products","load_text":"Could not load products. Check your connection and try again.","load_toast":"Could not load products. Please try again.","connection":"Check your connection and try again.","retry":"Retry"},"announce":{"region":"Announcements","prev":"Previous announcement","next":"Next announcement","items":["Natural Hair • Beauty • Lifestyle","Retail & wholesale. Order on WhatsApp","Serving New York and Haiti",{"t":"Cheve Natirèl ak Pwodwi Bote","lang":"ht"}]},"hdr":{"menu_open":"Open menu","menu_close":"Close menu","home_aria":"Maison Dorcin, Ti-Clémance, home","search":"Search","bag_open":"Open your order","bag_count_one":"Open your order, {n} item","bag_count_other":"Open your order, {n} items"},"lang":{"label":"Language","current":"Language: {name}"},"nav":{"shop":"Shop","wigs":"Wigs","bundles":"Bundles","closures":"Closures & Frontals","beauty":"Beauty","wholesale":"Wholesale","contact":"Visit & Contact","shop_all":"Shop all","by_texture":"Shop by texture","by_type":"Shop by type","main_aria":"Main","mobile_aria":"Mobile","shop_menu_aria":"Shop menu","menu":"Menu","chat":"Chat on WhatsApp","catalogue":"Catalogue"},"mega":{"feat_text":"Soft, full waves with natural movement."},"tex":{"straight":"Straight","body-wave":"Body Wave","deep-wave":"Deep Wave","kinky-curly":"Kinky Curly","curly":"Curly","jerry-curly":"Jerry Curly","burmese-curl":"Burmese Curl"},"lace":{"lace-front":"Lace Front","closure":"Closure 5×5","frontal":"Frontal 13×4"},"cat":{"wigs":"Wigs","bundles":"Bundles","closures":"Closures & Frontals","beauty":"Beauty Products","lace-front-wigs":"Lace Front Wigs","bob-wigs":"Colored Bobs","pixie-wigs":"Pixie Wigs"},"art":{"suffix":"(illustration)"},"card":{"quick":"Quick add","quick_aria":"Quick add {name}","from":"From","view_details":"View full details","type":{"wig":"Wig","bundles":"Bundles","closure":"Closure","frontal":"Frontal","beauty":"Beauty"}},"stars":{"aria":"Rated {r} out of 5"},"bag":{"title":"Your order","close":"Close your order","steps_aria":"How ordering works","step1":"Add items","step2":"Send on WhatsApp","step3":"We confirm & you pay","subtotal":"Subtotal","nopay":"No online payment. We confirm availability and the final total first.","order_from":"Order from","send":"Send order on WhatsApp","wholesale":"Wholesale inquiry","empty_title":"Your order is empty","empty_text":"Choose your texture, length and lace, add it to your order, then send it on WhatsApp.","shop":"Shop all hair","qty_for":"Quantity for {name}","remove":"Remove","loc_ask":"Which location is closest to you?","loc_need":"Choose a location to send your order.","details":"Add your details (optional)","f_name":"Your name","f_mode":"Pickup or delivery","mode_pickup":"Pickup","mode_delivery":"Delivery","f_city":"City or area"},"wa":{"hello":"Hello Maison Dorcin!","order":{"intro":"Hello Maison Dorcin! I would like to place an order:","line":"{n}. {name} — {opts} × {qty} — {price}","subtotal":"Subtotal: {total}","location":"Preferred location: {loc}","outro":"Please confirm availability, the final total and how to pay. Thank you!","line_noopt":"{n}. {name} × {qty} — {price}","d_name":"Name: {v}","d_mode":"Pickup or delivery: {v}","d_city":"City / area: {v}"},"wholesale":"Hello Maison Dorcin! I'm interested in wholesale (An Gwo). Could you share wholesale pricing, minimum orders and availability? Thank you!","updates":"Hello Maison Dorcin! Please add me to your new arrivals updates.","ask":"Hello Maison Dorcin! I have a question about: {name} ({opts}).","contact_name":"My name is {name}."},"loc":{"call":"Call","note_default":"Message us on WhatsApp to arrange a visit or pickup.","address":"22 Charlemagne Peralte, Hinche, Haiti","note":{"new-york":"Main line","hinche":"22 Charlemagne Peralte, Hinche, Haiti","delmas":"Port-au-Prince","st-raphael":"Message us on WhatsApp to arrange a visit or pickup."}},"foot":{"eyebrow":"Stay in touch","title":"Get new arrivals on WhatsApp","text":"New arrivals and wholesale updates — on WhatsApp.","cta":"Get updates on WhatsApp","about":"{tagline}. Retail and wholesale hair, wigs and beauty products from New York and Haiti.","shop":"Shop","maison":"Maison","contact":"Contact"},"search":{"label":"Search products","dialog":"Search","placeholder":"Search wigs, bundles, textures…","close":"Close search","beauty":"Beauty","from":"from","none":"No matches yet. Try \"body wave\" or \"closure\"."},"brand":{"tagline":"Natural Hair • Beauty • Lifestyle"},"pdp":{"crumbs_aria":"Breadcrumb","crumb_home":"Home","crumb_shop":"Shop","nf_title":"Product not found","nf_text":"We could not find that item.","nf_doc":"Product not found | Maison Dorcin","nf_crumb":"Not found","err_title":"Could not load this product","beauty_suffix":"Beauty","images":"Product images","show_image":"Show image {n}","add":"Add to order","add_total":"Add to order · {total}","order_note":"Order on WhatsApp · we confirm availability, then you pay — no online payment","ask":"Ask about this on WhatsApp","perk_ship":"Ships to the US and Haiti, confirmed on WhatsApp","perk_whole":"Wholesale available (An Gwo)","details":"Details","care":"Care","shipping":"Shipping & pickup","shipping_text":"We ship within the US and to Haiti, and you can arrange pickup at any of our four locations. Timing and shipping costs are confirmed with you on WhatsApp before you pay.","reviews":"Reviews ({n})","rating":"{r} ({n} reviews)","related_eyebrow":"You may also love","related_title":"Complete the look"},"shop":{"eyebrow":"The collection","title_all":"Shop All","search":"Search","sub":"Wigs, bundles, closures, frontals and beauty products.","filters":"Filters","close_filters":"Close filters","products_aria":"Products","active_aria":"Active filters","g_category":"Product type","g_texture":"Texture","g_length":"Length","g_lace":"Lace type","sort":"Sort","sort_aria":"Sort products","sort_featured":"Featured","sort_best":"Best selling","sort_asc":"Price: low to high","sort_desc":"Price: high to low","sort_new":"Newest","of":"of {total}","unit_one":"product","unit_other":"products","show_one":"Show {n} result","show_other":"Show {n} results","remove_filter":"Remove filter {name}","clear_search":"Clear search","clear_all":"Clear all","clear_filters":"Clear all filters","empty_title":"No matches","empty_text":"Try removing a filter or two."}};
  /*FALLBACK-EN-END*/

  /* fetch + parse JSON with a timeout: `ms` to receive the response headers, then up to 12 s more for the body */
  MD.fetchJSON = function (url, ms) {
    var ac = typeof AbortController === "function" ? new AbortController() : null, t;
    var arm = function (n) { clearTimeout(t); if (ac) t = setTimeout(function () { ac.abort(); }, n); };
    arm(ms || 4000);
    return fetch(url, ac ? { signal: ac.signal } : undefined).then(function (r) {
      if (!r.ok) throw new Error(url + " " + r.status);
      arm(12000);
      return r.json();
    }).then(function (d) { clearTimeout(t); return d; }, function (e) { clearTimeout(t); throw e; });
  };

  function load(code) {
    if (dicts[code] && !(code === "en" && enFallback)) return Promise.resolve(dicts[code]);
    return MD.fetchJSON(ROOT + "assets/i18n/" + code + ".json", 4000)
      .then(function (d) { dicts[code] = flatten(d, "", {}); if (code === "en") enFallback = false; return dicts[code]; })
      .catch(function (e) {
        if (window.console) console.warn(e);
        if (code === "en") { enFallback = true; dicts.en = dicts.en || flatten(FALLBACK_EN, "", {}); }
        else dicts[code] = dicts[code] || {};
        return dicts[code];
      });
  }

  function raw(key) {
    var d = dicts[cur];
    if (d && has(d, key)) return d[key];
    d = dicts.en;
    if (d && has(d, key)) return d[key];
    return undefined;
  }
  /* MD.t("key", {n: 2, name: "x"}): {name} placeholders; with a numeric `n`, key_one / key_other are preferred */
  MD.t = function (key, vars) {
    var v;
    if (vars && typeof vars.n === "number") {
      var one = cur === "fr" ? (vars.n >= 0 && vars.n < 2) : vars.n === 1;
      v = raw(key + (one ? "_one" : "_other"));
    }
    if (v === undefined) v = raw(key);
    if (v === undefined || typeof v !== "string") return v === undefined ? key : String(v);
    return vars ? v.replace(/\{(\w+)\}/g, function (m, k) { return has(vars, k) ? vars[k] : m; }) : v;
  };
  /* like t() but returns null when the key does not exist in any language */
  MD.tx = function (key, vars) { return raw(key) === undefined && raw(key + "_other") === undefined ? null : MD.t(key, vars); };
  MD.tl = function (key) { var v = raw(key); return Array.isArray(v) ? v : []; };
  /* html-escaped t() for building markup strings */
  MD.th = function (key, vars) { return MD.esc ? MD.esc(MD.t(key, vars)) : MD.t(key, vars); };

  /* swap every data-i18n* element under root */
  MD.applyStatic = function (root) {
    root = root || document;
    var all = root.querySelectorAll("[data-i18n],[data-i18n-html],[data-i18n-attr]");
    Array.prototype.forEach.call(all, function (el) {
      var k = el.getAttribute("data-i18n"), h = el.getAttribute("data-i18n-html"), a = el.getAttribute("data-i18n-attr");
      if (k) el.textContent = MD.t(k);
      if (h) el.innerHTML = MD.t(h);   /* first-party dictionary markup only (e.g. <br>, <span class="gold-text">) */
      var u = el.getAttribute("data-url"); if (u) el.setAttribute("href", MD.url(u));   /* 404 page links follow the language */
      if (a) a.split(";").forEach(function (pair) { var i = pair.indexOf(":"); if (i > 0) el.setAttribute(pair.slice(0, i).trim(), MD.t(pair.slice(i + 1).trim())); });
    });
  };

  var HTMLLANG = document.documentElement.lang;
  MD.lang = cur = detect();
  MD.prerendered = !redirecting && HTMLLANG === cur;   /* tools/build.py already wrote this page's text in the active language */
  document.documentElement.lang = cur;
  /* resolves once English (source) and the active language are loaded; never rejects. Never resolves while a redirect is under way. */
  MD.i18nReady = redirecting ? new Promise(function () {}) : Promise.all([load("en"), cur === "en" ? null : load(cur)]).then(function (r) {
    if (cur !== "en" && !Object.keys(dicts[cur] || {}).length && !PATHLANG) { MD.lang = cur = "en"; document.documentElement.lang = "en"; }   /* fr/ht file failed: show English (a /fr/ page keeps its own language; missing chrome text falls back to English) */
    return r;
  });

  /* header language buttons: pages with a localized twin navigate to it (query string and #hash kept, choice saved); the 404 page and legacy product.html switch in place */
  MD.switchLang = function (code) {
    code = norm(code);
    if (!code) return Promise.resolve(false);
    if (PAGE && PAGE !== "product") {
      save(code);
      if (code !== cur) { redirecting = true; location.assign(MD.url(PAGE, search(), code) + location.hash); return new Promise(function () {}); }
      return Promise.resolve(true);
    }
    return MD.setLang(code);
  };
  /* change language in place: no reload, bag + scroll untouched */
  MD.setLang = function (code, opts) {
    code = norm(code);
    if (!code) return Promise.resolve(false);
    return load(code).then(function () {
      if (code !== "en" && !Object.keys(dicts[code]).length) return false;   /* dictionary failed to load: keep the current language */
      var changed = code !== cur;
      if (!changed && !(opts && opts.force)) return true;
      var y = window.scrollY;
      MD.lang = cur = code;
      document.documentElement.lang = code;
      if (!opts || opts.save !== false) { try { localStorage.setItem(KEY, code); } catch (e) { /* ignore */ } }
      MD.applyStatic(document);
      document.dispatchEvent(new CustomEvent("md:lang", { detail: { lang: code } }));
      if (window.scrollY !== y) window.scrollTo(0, y);
      return true;
    });
  };
  /* another tab switched language */
  window.addEventListener("storage", function (e) { if (PAGE && PAGE !== "product") return; if (e.key === KEY && norm(e.newValue) && norm(e.newValue) !== cur) MD.setLang(e.newValue, { save: false }); });
})();
