/* Maison Dorcin: core (shared header/footer, drawers, bag, search, helpers) */
(function () {
  "use strict";
  var MD = (window.MD = window.MD || {});
  var C = window.MD_CONFIG;
  var ROOT = document.body.dataset.root || "";
  MD.ROOT = ROOT;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  MD.$ = $; MD.$$ = $$;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  MD.esc = esc;
  var fmtr = new Intl.NumberFormat("en-US", { style: "currency", currency: C.currency || "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 });
  MD.money = function (n) { return fmtr.format(n); };

  /* labels come from the dictionaries (tex.*, lace.*, cat.*) so they follow the selected language */
  var mkList = function (prefix, keys) { return keys.map(function (k) { return { key: k, get label() { return MD.t(prefix + "." + k); } }; }); };
  MD.TEXTURES = mkList("tex", ["straight", "body-wave", "deep-wave", "curly", "kinky-curly", "jerry-curly", "burmese-curl"]);
  MD.LACES = mkList("lace", ["lace-front", "closure", "frontal"]);
  MD.WIGCATS = ["lace-front-wigs", "bob-wigs", "pixie-wigs"];   /* ?category=wigs is a shortcut for all three */
  MD.CATS = mkList("cat", MD.WIGCATS.concat(["bundles", "closures", "beauty"]));
  /* photo used for each texture on the home tiles (bundle photos, or the lace-front model photo where the flyers have no bundle shot) */
  var TEX_IMG = { "straight": "bundle-straight-bundles", "body-wave": "bundle-body-wave-bundles", "deep-wave": "bundle-deep-wave-bundles", "curly": "bundle-curly-bundles", "kinky-curly": "bundle-kinky-curly-bundles", "jerry-curly": "lace-jerry-curly", "burmese-curl": "lace-burmese-curl" };
  MD.TEXTURES.forEach(function (t) { t.img = "assets/img/products/" + TEX_IMG[t.key] + ".webp"; });
  MD.isWigCat = function (k) { return MD.WIGCATS.indexOf(k) > -1; };
  MD.label = function (list, key) { for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i].label; return key; };

  /* ---------- icons ---------- */
  var IC = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    chev: '<path d="m6 9 6 6 6-6"/>',
    left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    phone: '<path d="M6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.7 6.7l1.3-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4 5.5a2 2 0 0 1 2-2z"/>',
    wa: '<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1z"/><path d="M9.3 8.3c-.4.4-.6 1-.4 1.7.8 2.3 2.7 4 5 4.8.6.2 1.3 0 1.7-.5l.4-.6-1.8-1-.9.7c-1.1-.4-2-1.3-2.5-2.4l.7-.9-.9-1.8z" stroke-width="1.2"/>',
    facebook: '<path d="M14.2 8H16V5h-2.4C11 5 10 6.600 10 8.600V10H8v3h2v6h3v-6h2.300l.5-3H13V8.800c0-.5.3-.8 1.200-.8z"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="4.500"/><circle cx="12" cy="12" r="3.600"/><circle cx="16.800" cy="7.200" r=".6" fill="currentColor"/>',
    tiktok: '<path d="M14 4v10.500a3.500 3.500 0 1 1-3.500-3.500M14 4c.4 2.400 1.900 4 4.300 4.200"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    gem: '<path d="m6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l-2 5 5 11 5-11-2-5"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>',
    store: '<path d="M4 10v10h16V10M3 10l1.500-5h15L21 10M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 20v-5h4v5"/>',
    box: '<path d="m12 3 8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10"/>',
    leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c2-4 5-7 9-9"/>',
    star: '<path d="m12 3 2.700 5.600 6.100.8-4.500 4.200 1.100 6-5.400-3-5.400 3 1.100-6L3.200 9.400l6.100-.8z"/>',
    sparkle: '<path d="M12 3c.6 4.500 2.500 6.400 7 7-4.500.6-6.400 2.500-7 7-.6-4.500-2.500-6.400-7-7 4.500-.6 6.400-2.500 7-7z"/>'
  };
  var ico = function (n, cls) { return '<svg class="ico ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + IC[n] + "</svg>"; };
  MD.ico = ico;

  /* ---------- data ---------- */
  var dataP;
  MD.loadFailed = false;
  MD.load = function () {
    if (!dataP) {
      dataP = MD.fetchJSON(ROOT + "assets/data/products.json", 4000).then(function (d) {
        if (!d || !Array.isArray(d.products)) throw new Error("products: bad data");
        var by = Object.create(null);
        d.products.forEach(function (p) { by[p.id] = p; });
        MD.products = d.products; MD.byId = by; MD.loadFailed = false; MD.i18nOpts = (d.i18n && d.i18n.options) || {};
        return d.products;
      }).catch(function (e) { dataP = null; MD.loadFailed = true; throw e; });  /* reset so the next call retries */
    }
    return dataP;
  };
  /* clamp any quantity-ish value to an integer 1..99 */
  MD.clampQty = function (v) { var n = Math.floor(Number(v)); return n !== n ? 1 : Math.max(1, Math.min(99, n)); };
  /* Per-language product text: p.i18n[lang] overrides name/description/details/care/laceLabel/badge; shared option
     labels live in products.json -> i18n.options. Anything missing falls back to the English value. */
  MD.pf = function (p, f) {
    var tr = p.i18n && p.i18n[MD.lang], v = tr && tr[f];
    return v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length) ? v : p[f];
  };
  var optTr = function (id) { return (MD.i18nOpts && MD.i18nOpts[id]) || null; };
  MD.optLabel = function (o) { var t = optTr(o.id), l = t && t.label && t.label[MD.lang]; return l || o.label; };
  MD.valLabel = function (o, v) { var t = optTr(o.id), x = t && t.values && t.values[String(v.value)], l = x && x[MD.lang]; return l || v.label; };
  function pick(p, sel) {
    var out = [];
    p.options.forEach(function (o) {
      var v = null, i;
      for (i = 0; i < o.values.length; i++) if (String(o.values[i].value) === String(sel[o.id])) v = o.values[i];
      out.push({ opt: o, val: v || o.values[0] });
    });
    return out;
  }
  MD.defaults = function (p) { var s = {}; p.options.forEach(function (o) { s[o.id] = o.values[0].value; }); return s; };
  MD.price = function (p, sel) {
    var unit = p.basePrice, mult = 1, plus = 0;
    pick(p, sel).forEach(function (x) { unit += x.val.add || 0; if (x.val.multiplier) mult = x.val.multiplier; if (x.val.plus) plus += x.val.plus; });
    return unit * mult + plus;
  };
  MD.fromPrice = function (p) { return MD.price(p, MD.defaults(p)); };
  MD.optText = function (p, sel) { return pick(p, sel).map(function (x) { return MD.valLabel(x.opt, x.val); }).join(" · "); };
  /* WhatsApp text for products with no options: "Name ()" becomes "Name" */
  MD.noEmptyOpts = function (s) { return s.replace(/ \(\)/g, ""); };
  /* Photo index of the chosen option value (a value may carry "image": index into p.images, or an exact path from it); -1 when none does */
  MD.imgIndex = function (p, sel) {
    var imgs = Array.isArray(p.images) ? p.images : [], out = -1;
    if (!imgs.length) return -1;
    pick(p, sel).forEach(function (x) {
      var im = x.val.image, i = typeof im === "string" ? imgs.indexOf(im) : im;
      if (typeof i === "number" && i >= 0 && i < imgs.length) out = i;
    });
    return out;
  };
  /* "Jerry Curly · Lace Front" style line shown on cards and above the product title (texture is skipped when a product comes in several) */
  MD.metaParts = function (p) {
    var parts = [];
    if (p.showCategory) parts.push(MD.label(MD.CATS, p.category));
    else {
      if (p.texture !== "none" && !(Array.isArray(p.textures) && p.textures.length > 1)) parts.push(MD.label(MD.TEXTURES, p.texture));
      if (p.lace !== "none") parts.push(MD.label(MD.LACES, p.lace));
    }
    return parts;
  };
  /* "wig" | "bundles" | "closure" | "frontal" | "beauty": the product-type pill on cards */
  MD.typeKey = function (p) { return p.category === "bundles" ? "bundles" : p.category === "beauty" ? "beauty" : p.category === "closures" ? (p.lace === "frontal" ? "frontal" : "closure") : "wig"; };
  MD.metaHTML = function (p) {
    var parts = MD.metaParts(p);
    if (parts.length) return esc(parts.join(" · "));
    return p.category === "beauty" ? '<span lang="ht">Pwodwi Bote</span>' : esc(MD.label(MD.CATS, p.category));
  };

  /* Reviews stay dormant: MD.reviewsOn() is only true when config.showReviews is set AND data exists. */
  MD.reviewsOn = function (p) { return !!(C.showReviews && p && Array.isArray(p.reviews) && p.reviews.length); };
  MD.stars = function (r) { return '<span class="stars" role="img" aria-label="' + MD.th("stars.aria", { r: +r || 0 }) + '"><span aria-hidden="true">★★★★★</span><i aria-hidden="true" style="width:' + ((+r || 0) / 5 * 100).toFixed(0) + '%">★★★★★</i></span>'; };

  /* hover photos are only downloaded on devices that can hover; on touch screens they never load (saves one image per card) */
  var HOVER = !!(window.matchMedia && window.matchMedia("(hover:hover)").matches);
  MD.card = function (p) {
    var href = esc(ROOT + "product.html?id=" + encodeURIComponent(p.id));
    var meta = MD.metaHTML(p);
    var badge = p.badge ? '<span class="card__badge' + (p.badge === "New" ? " card__badge--new" : "") + '">' + esc(MD.pf(p, "badge")) + "</span>" : "";
    var nm = MD.pf(p, "name");
    return '<article class="card"><div class="card__img">' + badge +
      '<a class="card__media" href="' + href + '" tabindex="-1" aria-hidden="true"><div class="card__main">' + MD.productMedia(p, "light") + '</div><div class="card__hov">' + MD.productMedia(p, "sand", "", undefined, !HOVER) + "</div></a><span class=\"card__type\">" + MD.th("card.type." + MD.typeKey(p)) + "</span>" +
      '<button class="card__quick" type="button" data-quick="' + esc(p.id) + '" aria-label="' + MD.th("card.quick_aria", { name: nm }) + '">' + MD.th("card.quick") + ico("plus") + "</button></div>" +
      '<div class="card__body"><p class="card__meta">' + meta + '</p><h3 class="card__title"><a href="' + href + '">' + esc(nm) + "</a></h3>" +
      (MD.reviewsOn(p) && p.rating ? '<div class="rating">' + MD.stars(p.rating) + "<span>(" + p.reviews.length + ")</span></div>" : "") +
      '<p class="price"><small>' + MD.th("card.from") + "</small>" + MD.money(MD.fromPrice(p)) + "</p></div></article>";
  };

  /* ---------- toast ---------- */
  var toastEl, toastT;
  MD.toast = function (msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2600);
  };

  /* ---------- drawers ---------- */
  var overlay, openEl = null, lastFocus = null;
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
  function ensureOverlay() { if (!overlay) { overlay = document.createElement("div"); overlay.className = "overlay"; overlay.addEventListener("click", function () { MD.closeAll(); }); document.body.appendChild(overlay); } }
  MD.open = function (el, focusSel) {
    ensureOverlay();
    if (openEl && openEl !== el) closeEl(openEl, true);
    lastFocus = document.activeElement;
    el.classList.add("is-open"); el.removeAttribute("aria-hidden"); el.removeAttribute("inert");
    overlay.classList.add("is-on"); document.body.classList.add("no-scroll"); openEl = el;
    setTimeout(function () { var f = (focusSel && $(focusSel, el)) || $(FOCUSABLE, el); if (f) f.focus({ preventScroll: true }); }, 60);
  };
  function closeEl(el, keepOverlay) {
    el.classList.remove("is-open"); el.setAttribute("aria-hidden", "true"); el.setAttribute("inert", "");
    if (!keepOverlay) { overlay.classList.remove("is-on"); document.body.classList.remove("no-scroll"); }
    if (openEl === el) openEl = null;
    $$('[aria-expanded="true"][data-drawer]').forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
  }
  MD.closeAll = function () {
    if (openEl) { var e = openEl; closeEl(e); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); closeSearch(true); }
    else closeSearch();   /* search only: restore focus to what opened it */
  };
  MD.isOpen = function (el) { return openEl === el; };
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (searchEl && searchEl.classList.contains("is-open")) { closeSearch(); return; } if (openEl) { MD.closeAll(); } closeMega(); }
    var trap = openEl || (searchEl && searchEl.classList.contains("is-open") ? searchEl : null);
    if (e.key === "Tab" && trap) {
      var f = $$(FOCUSABLE, trap).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var first = f[0], last = f[f.length - 1];
      if (!trap.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  MD.makeDrawer = function (el) { el.setAttribute("aria-hidden", "true"); el.setAttribute("inert", ""); };

  /* ---------- bag (the "order": items collected here are sent as one WhatsApp message) ---------- */
  var KEY = "md_bag_v1", LOCKEY = "md_loc_v1";
  var bag = [];
  var SAFE_KEY = /^[A-Za-z0-9_-]{1,40}$/;
  var itemKey = function (id, sel) { return id + "|" + Object.keys(sel).sort().map(function (k) { return k + "=" + sel[k]; }).join(","); };
  /* Accept only well-formed lines; anything else in storage is dropped. */
  function sanitize(arr) {
    var out = [], idx = {};
    if (!Array.isArray(arr)) return out;
    arr.forEach(function (i) {
      if (!i || typeof i !== "object" || Array.isArray(i) || typeof i.id !== "string" || !i.id || i.id.length > 80) return;
      var sel = {};
      if (i.sel && typeof i.sel === "object" && !Array.isArray(i.sel)) {
        Object.keys(i.sel).forEach(function (k) {
          var v = i.sel[k];
          if (SAFE_KEY.test(k) && k !== "__proto__" && (typeof v === "string" || typeof v === "number") && String(v).length <= 40) sel[k] = String(v);
        });
      }
      var q = MD.clampQty(i.qty), key = itemKey(i.id, sel);
      if (idx[key]) { idx[key].qty = Math.min(99, idx[key].qty + q); return; }
      idx[key] = { key: key, id: i.id, sel: sel, qty: q }; out.push(idx[key]);
    });
    return out;
  }
  /* Once the catalogue is known: drop products that no longer exist and snap options to valid values. */
  function prune(arr) {
    if (!MD.byId) return arr;
    var out = [], idx = {};
    arr.forEach(function (i) {
      var p = MD.byId[i.id]; if (!p) return;
      var sel = {};
      p.options.forEach(function (o) {
        var ok = o.values.filter(function (v) { return String(v.value) === String(i.sel[o.id]); })[0];
        sel[o.id] = String((ok || o.values[0]).value);
      });
      var key = itemKey(i.id, sel);
      if (idx[key]) { idx[key].qty = Math.min(99, idx[key].qty + i.qty); return; }
      idx[key] = { key: key, id: i.id, sel: sel, qty: i.qty }; out.push(idx[key]);
    });
    return out;
  }
  function readStore() { try { return prune(sanitize(JSON.parse(localStorage.getItem(KEY) || "[]"))); } catch (e) { return []; } }
  /* Re-read before every mutation so a second tab's changes are never overwritten. */
  function reload() { bag = readStore(); }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(bag.map(function (i) { return { id: i.id, sel: i.sel, qty: i.qty }; }))); } catch (e) { /* ignore */ } };
  reload();
  var locByKey = function (k) { for (var i = 0; i < C.locations.length; i++) if (C.locations[i].key === k) return C.locations[i]; return C.locations[0]; };
  /* the location the visitor chose before, or null for a first-time visitor (no default: they must pick one before sending an order) */
  var savedLoc = function () {
    try { var k = localStorage.getItem(LOCKEY); for (var i = 0; i < C.locations.length; i++) if (C.locations[i].key === k) return k; } catch (e) { /* ignore */ }
    return null;
  };
  MD.locByKey = locByKey;
  /* for the single-product "ask a question" link, which has no picker: the saved choice, else New York */
  MD.currentLoc = function () { return locByKey(savedLoc() || C.locations[0].key); };

  /* optional details the visitor can add to an order (name, pickup/delivery, city); kept in this browser only */
  var DKEY = "md_details_v1", MODES = ["pickup", "delivery"];
  var getDetails = function () {
    var o = { name: "", mode: "", city: "" };
    try {
      var d = JSON.parse(localStorage.getItem(DKEY) || "null");
      if (d && typeof d === "object" && !Array.isArray(d)) {
        if (typeof d.name === "string") o.name = d.name.slice(0, 60);
        if (typeof d.city === "string") o.city = d.city.slice(0, 80);
        if (MODES.indexOf(d.mode) > -1) o.mode = d.mode;
      }
    } catch (e) { /* ignore */ }
    return o;
  };
  var setDetails = function (o) { try { localStorage.setItem(DKEY, JSON.stringify(o)); } catch (e) { /* ignore */ } };
  function lines() {
    return bag.map(function (i) { var p = MD.byId && MD.byId[i.id]; return p ? { i: i, p: p, unit: MD.price(p, i.sel) } : null; }).filter(Boolean);
  }
  var count = function () { return MD.byId ? lines().reduce(function (n, l) { return n + l.i.qty; }, 0) : bag.reduce(function (n, i) { return n + i.qty; }, 0); };
  function subtotal() { return lines().reduce(function (s, l) { return s + l.unit * l.i.qty; }, 0); }
  MD.bag = {
    add: function (p, sel, qty) {
      reload();
      var s2 = {}; Object.keys(sel).forEach(function (k) { s2[k] = String(sel[k]); });
      var k = itemKey(p.id, s2), f = null, n = MD.clampQty(qty);
      bag.forEach(function (i) { if (i.key === k) f = i; });
      if (f) f.qty = Math.min(99, f.qty + n); else bag.push({ key: k, id: p.id, sel: s2, qty: Math.min(99, n) });
      save(); renderBag();
    },
    count: count
  };
  /* ":" and "/" are legal inside a query string, so they are left readable: it keeps long orders (with a link per line) under the ~2000 character limit */
  MD.waLink = function (loc, text) { return "https://wa.me/" + loc.wa + "?text=" + encodeURIComponent(text).replace(/%3A/g, ":").replace(/%2F/g, "/"); };
  /* amounts inside WhatsApp messages: "$297" in English, "297 US$" (non-breaking space) in French, "US$297" in Kreyòl; on-page prices stay "$297" */
  var NB = "\u00a0";
  MD.moneyWA = function (n) {
    var v = Math.round(n * 100) / 100;
    if (MD.lang === "fr") return String(v).replace(".", ",") + NB + "US$";
    if (MD.lang === "ht") return "US$" + v;
    return MD.money(v);
  };
  /* options for a message line: `18" (45 cm)` becomes `18" / 45 cm` so a line never has nested parentheses */
  MD.optTextWA = function (p, sel) { return MD.optText(p, sel).replace(/\s*\(([^()]*)\)/g, " / $1"); };
  /* Anonymous, cookie-less analytics (self-hosted GoatCounter, loaded from assets/js/count.js). Everything here is optional: when count.js is
     blocked or missing nothing happens, and nothing ever delays or cancels a click (the wa.me link opens exactly as before). */
  MD.track = function (path, title) {   /* a custom event, e.g. "wa-order/hinche" */
    try { var g = window.goatcounter; if (g && g.count) g.count({ path: path, title: title || "", event: true }); } catch (e) { /* ignore */ }
  };
  MD.trackView = function (path) {   /* a page view under a clean path (used by the product page: /product/<id>) */
    var go = function () { try { var g = window.goatcounter; if (g && g.count) g.count({ path: path, title: document.title }); } catch (e) { /* ignore */ } };
    if (window.goatcounter && window.goatcounter.count) go(); else window.addEventListener("load", go, { once: true });
  };
  document.addEventListener("click", function (e) {   /* every WhatsApp link: what was it for, and which location (by phone number) */
    try {
      var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
      if (!a) return;
      var num = (/^https:\/\/wa\.me\/(\d+)/.exec(a.getAttribute("href")) || [])[1], key = "other", i;
      for (i = 0; i < C.locations.length; i++) if (C.locations[i].wa === num) key = C.locations[i].key;
      var ask = a.closest("[data-ask]");
      if (a.closest("[data-order]")) MD.track("wa-order/" + key, MD.lang + " · " + count() + " items");
      else if (a.closest("[data-wholesale]")) MD.track("wa-wholesale/" + key);
      else if (a.closest("[data-updates]")) MD.track("wa-updates");
      else if (ask) MD.track("wa-ask/" + ask.getAttribute("data-ask"));
      else MD.track("wa-hello/" + key);
    } catch (x) { /* ignore */ }
  });
  MD.productUrl = function (p) { return String(C.siteUrl || "https://maisondorcin.com").replace(/\/+$/, "") + "/product.html?id=" + encodeURIComponent(p.id); };
  /* the order message; `withLinks` adds the product-page link on its own line under every order line (dropped by orderLink() when the wa.me URL would get too long) */
  MD.orderText = function (locKey, withLinks) {
    var loc = locByKey(locKey), ls = lines(), d = getDetails();
    if (withLinks === undefined) withLinks = true;
    var t = MD.t("wa.order.intro") + "\n\n";
    ls.forEach(function (l, n) {
      var opts = MD.optTextWA(l.p, l.i.sel), vars = { n: n + 1, name: MD.pf(l.p, "name"), opts: opts, qty: l.i.qty, price: MD.moneyWA(l.unit * l.i.qty) };
      t += MD.t(opts ? "wa.order.line" : "wa.order.line_noopt", vars) + "\n";
      if (withLinks) t += MD.productUrl(l.p) + "\n";
    });
    t += "\n" + MD.t("wa.order.subtotal", { total: MD.moneyWA(subtotal()) }) + "\n" + MD.t("wa.order.location", { loc: loc.name });
    var name = d.name.trim(), city = d.city.trim();
    if (name) t += "\n" + MD.t("wa.order.d_name", { v: name });
    if (d.mode) t += "\n" + MD.t("wa.order.d_mode", { v: MD.t("bag.mode_" + d.mode) });
    if (city) t += "\n" + MD.t("wa.order.d_city", { v: city });
    return t + "\n\n" + MD.t("wa.order.outro");
  };
  var MAX_URL = 1990;
  /* wa.me link for the order; if the link-per-line version would pass ~2000 characters, the links are left out so the URL stays usable */
  MD.orderLink = function (locKey) {
    var loc = locByKey(locKey), u = MD.waLink(loc, MD.orderText(locKey, true));
    return u.length <= MAX_URL ? u : MD.waLink(loc, MD.orderText(locKey, false));
  };
  MD.wholesaleText = function () { return MD.t("wa.wholesale"); };
  MD.wholesaleLink = function (key) { return MD.waLink(locByKey(key || C.locations[0].key), MD.wholesaleText()); };
  MD.locNote = function (L) { return MD.tx("loc.note." + L.key) || L.address || L.note || MD.t("loc.note_default"); };

  var bagEl;
  function renderBag() {
    var n = count();
    $$(".bag-count").forEach(function (b) { b.textContent = n; b.hidden = n === 0; });
    $$("[data-bag-label]").forEach(function (b) { b.setAttribute("aria-label", MD.t("hdr.bag_count", { n: n })); });
    if (!bagEl) return;
    var ls = lines(), body = $(".drawer__body", bagEl), foot = $(".drawer__foot", bagEl);
    $(".drawer__title", bagEl).textContent = MD.t("bag.title") + (n ? " (" + n + ")" : "");
    if (!MD.byId) {
      body.innerHTML = MD.loadFailed
        ? '<div class="bag__empty"><h3 class="h-md" style="margin-bottom:10px">' + MD.th("err.load_title") + '</h3><p class="note">' + MD.th("err.connection") + '</p><button class="btn btn--dark" type="button" data-retry>' + MD.th("err.retry") + '</button></div>'
        : '<p class="bag__empty">' + MD.th("common.loading") + '</p>';
      foot.hidden = true; return;
    }
    if (!ls.length) {
      body.innerHTML = '<div class="bag__empty"><div class="arch"><img src="' + ROOT + 'assets/img/emblem.webp" alt="" width="128" height="135" style="padding:22px;object-fit:contain"></div><h3 class="h-md" style="margin-bottom:10px">' + MD.th("bag.empty_title") + '</h3><p class="note">' + MD.th("bag.empty_text") + '</p><a class="btn btn--dark" href="' + ROOT + 'shop.html">' + MD.th("bag.shop") + '</a></div>';
      foot.hidden = true; return;
    }
    foot.hidden = false;
    body.innerHTML = '<ul class="bag__list">' + ls.map(function (l) {
      var nm = MD.pf(l.p, "name");
      return '<li class="bag-item" data-key="' + esc(l.i.key) + '"><div class="arch">' + MD.productMedia(l.p, "light", "", MD.imgIndex(l.p, l.i.sel)) + '</div><div><h4><a href="' + esc(ROOT + 'product.html?id=' + encodeURIComponent(l.p.id)) + '">' + esc(nm) + '</a></h4><p class="bag-item__opts">' + esc(MD.optText(l.p, l.i.sel)) + '</p>' +
        '<div class="bag-item__row"><div class="qty" role="group" aria-label="' + MD.th("common.quantity") + '"><button type="button" data-q="-1" aria-label="' + MD.th("common.qty_dec") + '">−</button><input type="number" min="1" max="99" value="' + l.i.qty + '" aria-label="' + MD.th("bag.qty_for", { name: nm }) + '"><button type="button" data-q="1" aria-label="' + MD.th("common.qty_inc") + '">+</button></div><button class="link-btn" type="button" data-rm>' + MD.th("bag.remove") + '</button></div></div>' +
        '<div class="bag-item__price">' + MD.money(l.unit * l.i.qty) + "</div></li>";
    }).join("") + "</ul>";
    var cur = savedLoc();
    $(".subtotal strong", foot).textContent = MD.money(subtotal());
    $(".locpick__grid", foot).innerHTML = C.locations.map(function (L) {
      return '<label><input type="radio" name="bagloc" value="' + esc(L.key) + '"' + (L.key === cur ? " checked" : "") + "><span>" + esc(L.name) + "</span></label>";
    }).join("");
    updateOrderLink();
  }
  function updateOrderLink() {
    if (!bagEl) return;
    var k = ($('input[name="bagloc"]:checked', bagEl) || {}).value || savedLoc();
    var a = $("[data-order]", bagEl), loc = locByKey(k || C.locations[0].key), need = !k;
    a.setAttribute("aria-disabled", need ? "true" : "false"); a.classList.toggle("is-disabled", need);
    a.href = need ? "#" : MD.orderLink(loc.key);
    var nd = $("[data-locneed]", bagEl); if (nd) nd.hidden = !need;
    var lg = $("[data-locq]", bagEl); if (lg) lg.textContent = MD.t(need ? "bag.loc_ask" : "bag.order_from");
    var ph = $("[data-locphone]", bagEl); if (ph) ph.textContent = need ? "" : loc.phone;
    var w = $("[data-wholesale]", bagEl); w.href = MD.wholesaleLink(loc.key);
  }
  function detailsHTML() {
    var d = getDetails(), any = !!(d.name || d.mode || d.city);
    return '<details class="bagdet"' + (any ? " open" : "") + '><summary>' + MD.th("bag.details") + '</summary><div class="bagdet__body">' +
      '<label class="bagdet__f"><span>' + MD.th("bag.f_name") + '</span><input type="text" name="d_name" maxlength="60" autocomplete="name" value="' + esc(d.name) + '"></label>' +
      '<div class="bagdet__f" role="group" aria-label="' + MD.th("bag.f_mode") + '"><span>' + MD.th("bag.f_mode") + '</span><div class="bagdet__modes">' + MODES.map(function (m) {
        return '<button type="button" class="chip-btn" data-mode="' + m + '" aria-pressed="' + (d.mode === m) + '">' + MD.th("bag.mode_" + m) + "</button>";
      }).join("") + '</div></div>' +
      '<label class="bagdet__f"><span>' + MD.th("bag.f_city") + '</span><input type="text" name="d_city" maxlength="80" autocomplete="address-level2" value="' + esc(d.city) + '"></label></div></details>';
  }
  function bagShell() {
    return '<div class="drawer__head"><h2 class="drawer__title h-md">' + MD.th("bag.title") + '</h2><button class="icon-btn on-ivory" type="button" data-close aria-label="' + MD.th("bag.close") + '" style="color:var(--text)">' + ico("close") + '</button></div><div class="drawer__body"></div>' +
      '<div class="drawer__foot" hidden><ol class="steps" aria-label="' + MD.th("bag.steps_aria") + '"><li><b>1</b> ' + MD.th("bag.step1") + '</li><li><b>2</b> ' + MD.th("bag.step2") + '</li><li><b>3</b> ' + MD.th("bag.step3") + '</li></ol>' +
      '<div class="subtotal"><span>' + MD.th("bag.subtotal") + '</span><strong>$0</strong></div><p class="note note--tight">' + MD.th("bag.nopay") + '</p>' +
      '<fieldset class="locpick"><legend><span data-locq>' + MD.th("bag.order_from") + '</span> <span data-locphone></span></legend><div class="locpick__grid"></div></fieldset>' + detailsHTML() +
      '<a class="btn btn--wa btn--block" data-order target="_blank" rel="noopener" href="#">' + ico("wa") + '<span>' + MD.th("bag.send") + '</span></a>' +
      '<p class="note locneed" data-locneed role="status" hidden>' + MD.th("bag.loc_need") + '</p>' +
      '<div class="foot-links"><a class="link-btn" data-wholesale target="_blank" rel="noopener" href="#">' + MD.th("bag.wholesale") + '</a></div></div>';
  }
  function buildBag() {
    bagEl = document.createElement("aside");
    bagEl.className = "drawer"; bagEl.id = "bag"; bagEl.setAttribute("role", "dialog"); bagEl.setAttribute("aria-modal", "true"); bagEl.setAttribute("aria-label", MD.t("bag.title"));
    bagEl.innerHTML = bagShell();
    document.body.appendChild(bagEl); MD.makeDrawer(bagEl);
    var findIt = function (li) { return li ? bag.filter(function (x) { return x.key === li.dataset.key; })[0] : null; };
    bagEl.addEventListener("click", function (e) {
      var t = e.target, li = t.closest(".bag-item");
      if (t.closest("[data-close]")) return MD.closeAll();
      var od = t.closest("[data-order]");
      if (od && od.getAttribute("aria-disabled") === "true") {   /* no location chosen yet: explain instead of sending */
        e.preventDefault();
        var nd = $("[data-locneed]", bagEl); if (nd) nd.hidden = false;
        var f1 = $('input[name="bagloc"]', bagEl); if (f1) f1.focus();
        return;
      }
      var mb = t.closest("[data-mode]");
      if (mb) {   /* pickup / delivery chips: tapping the selected one again clears it */
        var dd = getDetails(), was = mb.getAttribute("aria-pressed") === "true";
        dd.mode = was ? "" : mb.dataset.mode; setDetails(dd);
        $$("[data-mode]", bagEl).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.mode === dd.mode)); });
        updateOrderLink(); return;
      }
      if (t.closest("[data-retry]")) { MD.loadFailed = false; renderBag(); MD.load().then(function () { reload(); renderBag(); }, renderBag); return; }
      if (!li) return;
      reload();
      var it = findIt(li); if (!it) { renderBag(); return; }
      var q = t.closest("[data-q]");
      if (q) { it.qty = Math.max(1, Math.min(99, it.qty + parseInt(q.dataset.q, 10))); save(); renderBag(); var f = $('.bag-item[data-key="' + CSS.escape(it.key) + '"] [data-q="' + q.dataset.q + '"]', bagEl); if (f) f.focus(); }
      if (t.closest("[data-rm]")) { bag = bag.filter(function (x) { return x !== it; }); save(); renderBag(); }
    });
    bagEl.addEventListener("input", function (e) {
      var t = e.target;
      if (t.name !== "d_name" && t.name !== "d_city") return;
      var dd = getDetails(); dd[t.name === "d_name" ? "name" : "city"] = t.value; setDetails(dd); updateOrderLink();
    });
    bagEl.addEventListener("change", function (e) {
      var t = e.target;
      if (t.name === "d_name" || t.name === "d_city") { /* handled on input */ }
      else if (t.name === "bagloc") { try { localStorage.setItem(LOCKEY, t.value); } catch (x) { /* ignore */ } updateOrderLink(); document.dispatchEvent(new Event("md:loc")); }
      else if (t.type === "number") {
        var li = t.closest(".bag-item"); reload(); var it = findIt(li);
        if (it) { it.qty = MD.clampQty(t.value); save(); }
        setTimeout(renderBag, 0);   /* next tick: re-rendering inside the change/blur event removes the focused node mid-dispatch */
      }
    });
  }
  MD.openBag = function () {
    var show = function () { reload(); renderBag(); MD.open(bagEl, ".drawer__body .qty button, .drawer__body [data-retry], .drawer__body a, [data-close]"); $$('[data-drawer="bag"]').forEach(function (b) { b.setAttribute("aria-expanded", "true"); }); };
    MD.load().then(show, show);   /* the drawer still opens (with an error state + Retry) if products.json failed */
  };
  /* another tab changed the order or the chosen location */
  window.addEventListener("storage", function (e) {
    if (e.key === KEY || e.key === null) { reload(); renderBag(); }
    else if (e.key === LOCKEY) { renderBag(); }
  });

  /* ---------- option selectors (product page + quick add) ---------- */
  MD.optionsUI = function (p, host, sel, onChange) {
    host.innerHTML = p.options.map(function (o) {
      var cur = o.values.filter(function (v) { return String(v.value) === String(sel[o.id]); })[0] || o.values[0];
      return '<fieldset class="opt" data-opt="' + esc(o.id) + '"><legend><span>' + esc(MD.optLabel(o)) + '</span><b>' + esc(MD.valLabel(o, cur)) + '</b></legend><div class="chips">' +
        o.values.map(function (v) {
          var chk = String(v.value) === String(sel[o.id]);
          return '<label class="chip' + (o.id === "length" ? " chip--sq" : "") + '"><input type="radio" name="o_' + esc(p.id) + '_' + esc(o.id) + '" value="' + esc(v.value) + '"' + (chk ? " checked" : "") + "><span>" + (/^#[0-9a-f]{3,8}$/i.test(v.swatch || "") ? '<i class="chip__dot" style="background:' + v.swatch + '"></i>' : "") + esc(MD.valLabel(o, v)) + "</span></label>";
        }).join("") + "</div></fieldset>";
    }).join("");
    if (host._mdChange) host.removeEventListener("change", host._mdChange);
    host._mdChange = function (e) {
      var fs = e.target.closest(".opt"); if (!fs) return;
      var o = p.options.filter(function (x) { return x.id === fs.dataset.opt; })[0]; if (!o) return;
      var v = o.values.filter(function (x) { return String(x.value) === e.target.value; })[0]; if (!v) return;
      sel[o.id] = e.target.value;
      $("legend b", fs).textContent = MD.valLabel(o, v);
      onChange && onChange();
    };
    host.addEventListener("change", host._mdChange);
  };

  /* quick add sheet */
  var sheet;
  MD.quick = function (id) {
    MD.load().then(function () {
      var p = MD.byId[id]; if (!p) return;
      if (!sheet) { sheet = document.createElement("div"); sheet.className = "sheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); document.body.appendChild(sheet); MD.makeDrawer(sheet); }
      var sel = MD.defaults(p), nm = MD.pf(p, "name");
      sheet.setAttribute("aria-label", MD.t("card.quick_aria", { name: nm }));
      sheet.innerHTML = '<button class="icon-btn sheet__close" type="button" data-close aria-label="' + MD.th("common.close") + '" style="color:var(--text)">' + ico("close") + '</button><div class="sheet__media"><div class="arch">' + MD.productMedia(p, "light") + '</div></div><div class="sheet__body"><p class="eyebrow">' + (p.laceLabel !== "n/a" ? esc(MD.pf(p, "laceLabel")) : '<span lang="ht">Pwodwi Bote</span>') + '</p><h2 class="h-md" style="margin-bottom:8px">' + esc(nm) + '</h2><p class="price-big" data-price></p><div data-opts style="margin-top:18px"></div>' +
        '<div class="buyrow"><div class="qty"><button type="button" data-q="-1" aria-label="' + MD.th("common.qty_dec") + '">−</button><input type="number" min="1" max="99" value="1" aria-label="' + MD.th("common.quantity") + '"><button type="button" data-q="1" aria-label="' + MD.th("common.qty_inc") + '">+</button></div><button class="btn btn--dark" type="button" data-add>' + MD.th("pdp.add") + '</button></div><a class="link-btn" href="' + esc(ROOT + 'product.html?id=' + encodeURIComponent(p.id)) + '">' + MD.th("card.view_details") + '</a></div>';
      var priceEl = $("[data-price]", sheet), qtyIn = $("input", sheet);
      var media = $(".sheet__media .arch", sheet), shown = 0, touched = false;
      var upd = function () {
        priceEl.textContent = MD.money(MD.price(p, sel));
        var ix = p.leadImage && !touched ? 0 : Math.max(0, MD.imgIndex(p, sel));   /* colour / texture choices carry their own photo (a product with leadImage keeps its lead photo until a choice is made) */
        if (ix !== shown && p.images && p.images.length) { shown = ix; media.innerHTML = MD.productMedia(p, "light", "", ix); }
      };
      MD.optionsUI(p, $("[data-opts]", sheet), sel, function () { touched = true; upd(); }); upd();
      sheet.onclick = function (e) {
        if (e.target.closest("[data-close]")) return MD.closeAll();
        var q = e.target.closest("[data-q]"); if (q) qtyIn.value = MD.clampQty(MD.clampQty(qtyIn.value) + parseInt(q.dataset.q, 10));
        if (e.target.closest("[data-add]")) { MD.bag.add(p, sel, MD.clampQty(qtyIn.value)); MD.closeAll(); MD.openBag(); }
      };
      qtyIn.addEventListener("change", function () { qtyIn.value = MD.clampQty(qtyIn.value); });
      qtyIn.addEventListener("blur", function () { qtyIn.value = MD.clampQty(qtyIn.value); });
      MD.open(sheet, ".chip input:checked");
    }).catch(function () { MD.toast(MD.t("err.load_toast")); });
  };
  document.addEventListener("click", function (e) {
    var q = e.target.closest("[data-quick]"); if (q) { e.preventDefault(); MD.quick(q.dataset.quick); }
  });

  /* ---------- header / footer ---------- */
  var q = function (o) { var s = []; for (var k in o) s.push(k + "=" + encodeURIComponent(o[k])); return ROOT + "shop.html?" + s.join("&"); };
  var curFile = (location.pathname.split("/").pop() || "index.html");
  var curCat = new URLSearchParams(location.search).get("category");
  var th = function (k, v) { return MD.th(k, v); };
  function navLink(href, label, active) { return '<li><a href="' + href + '"' + (active ? ' aria-current="page"' : "") + ">" + label + "</a></li>"; }

  /* language controls: native names, so they read the same whatever language is active */
  var LN = { en: { s: "EN", n: "English" }, fr: { s: "FR", n: "Français" }, ht: { s: "KR", n: "Kreyòl" } };
  function langSeg() {   /* desktop: EN · FR · KR */
    return '<div class="lang lang--seg" role="group" aria-label="' + th("lang.label") + '">' + MD.LANGS.map(function (c, i) {
      return (i ? '<span class="lang__sep" aria-hidden="true">·</span>' : "") + '<button class="lang__btn" type="button" data-lang="' + c + '" lang="' + c + '" aria-label="' + LN[c].n + '" aria-pressed="' + (c === MD.lang) + '">' + LN[c].s + "</button>";
    }).join("") + "</div>";
  }
  function langMenu() {   /* phones: small "EN" button opening a 3-option menu */
    return '<div class="lang lang--m"><button class="lang__tog" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="lang-menu" aria-label="' + th("lang.current", { name: LN[MD.lang].n }) + '"><span aria-hidden="true">' + LN[MD.lang].s + "</span>" + ico("chev", "chev") + "</button>" +
      '<ul class="lang__menu" id="lang-menu" role="group" aria-label="' + th("lang.label") + '" hidden>' + MD.LANGS.map(function (c) {
        return '<li><button type="button" data-lang="' + c + '" lang="' + c + '"' + (c === MD.lang ? ' aria-current="true"' : "") + ">" + LN[c].n + (c === MD.lang ? ico("check") : "") + "</button></li>";
      }).join("") + "</ul></div>";
  }
  function langRow() {   /* mobile menu drawer: the full choice */
    return '<div class="mnav__lang" role="group" aria-label="' + th("lang.label") + '"><span class="mnav__lang-t" aria-hidden="true">' + th("lang.label") + '</span><div class="mnav__lang-row">' + MD.LANGS.map(function (c) {
      return '<button type="button" data-lang="' + c + '" lang="' + c + '" aria-pressed="' + (c === MD.lang) + '">' + LN[c].n + "</button>";
    }).join("") + "</div></div>";
  }
  var closeLang = function (refocus) {
    var m = $(".lang__menu"), t = $(".lang__tog");
    if (m && !m.hidden) { m.hidden = true; if (t) { t.setAttribute("aria-expanded", "false"); if (refocus) t.focus(); } }
  };

  function skipHTML() { return '<a class="skip" id="md-skip" href="#main">' + th("a11y.skip") + "</a>"; }
  function announceHTML() {
    var items = MD.tl("announce.items");
    return '<div class="announce" id="md-announce" role="region" aria-label="' + th("announce.region") + '"><button class="announce__btn announce__btn--prev" type="button" aria-label="' + th("announce.prev") + '">' + ico("left") + "</button>" +
      items.map(function (a, i) { var o = typeof a === "string" ? { t: a } : a; return '<p class="announce__msg' + (i === 0 ? " is-on" : "") + '"' + (o.lang ? ' lang="' + esc(o.lang) + '"' : "") + ">" + esc(o.t) + "</p>"; }).join("") +
      '<button class="announce__btn announce__btn--next" type="button" aria-label="' + th("announce.next") + '">' + ico("right") + "</button></div>";
  }
  function headerHTML() {
    var shopActive = curFile === "shop.html" && !curCat;
    var texLinks = MD.TEXTURES.map(function (t) { return '<li><a href="' + q({ texture: t.key }) + '">' + esc(t.label) + "</a></li>"; }).join("");
    var typeLinks = MD.CATS.map(function (c) { return '<li><a href="' + q({ category: c.key }) + '">' + esc(c.label) + "</a></li>"; }).join("");
    var mega = '<div class="mega" id="mega-shop" role="region" aria-label="' + th("nav.shop_menu_aria") + '"><div class="mega__in"><div><h4>' + th("nav.by_texture") + '</h4><ul>' + texLinks + '</ul></div><div><h4>' + th("nav.by_type") + '</h4><ul>' + typeLinks + '<li><a href="' + ROOT + 'shop.html">' + th("nav.shop_all") + '</a></li></ul></div>' +
      '<a class="mega__feat" href="' + q({ texture: "body-wave" }) + '"><div class="arch arch--sm"><img src="' + ROOT + 'assets/img/products/lace-body-wave.webp" alt="" width="320" height="400" loading="lazy" style="object-position:50% 14%"></div><div><strong>' + esc(MD.label(MD.TEXTURES, "body-wave")) + '</strong><span>' + th("mega.feat_text") + '</span></div></a></div></div>';
    var desktop = '<nav class="hdr__nav" aria-label="' + th("nav.main_aria") + '"><div class="wrap" style="position:relative"><ul class="nav">' +
      '<li><button type="button" aria-expanded="false" aria-controls="mega-shop" data-mega>' + th("nav.shop") + " " + ico("chev", "chev") + "</button></li>" +
      navLink(q({ category: "wigs" }), th("nav.wigs"), curCat === "wigs" || MD.isWigCat(curCat)) + navLink(q({ category: "bundles" }), th("nav.bundles"), curCat === "bundles") +
      navLink(q({ category: "closures" }), th("nav.closures"), curCat === "closures") + navLink(q({ category: "beauty" }), th("nav.beauty"), curCat === "beauty") +
      navLink(ROOT + "index.html#wholesale", th("nav.wholesale"), false) + navLink(ROOT + "catalogue.html", th("nav.catalogue"), curFile === "catalogue.html") + navLink(ROOT + "contact.html", th("nav.contact"), curFile === "contact.html") + "</ul></div>" + mega + "</nav>";
    return '<header class="hdr" id="hdr"><div class="wrap hdr__row"><div class="hdr__side"><button class="icon-btn hdr__menu" type="button" data-drawer="mnav" aria-expanded="false" aria-controls="mnav" aria-label="' + th("hdr.menu_open") + '">' + ico("menu") + "</button></div>" +
      '<a class="brand" href="' + ROOT + 'index.html" aria-label="' + th("hdr.home_aria") + '"><img src="' + ROOT + 'assets/img/emblem.webp" alt="" width="40" height="42"><span class="brand__txt"><span class="brand__name">MAISON DORCIN</span><span class="brand__sub">Ti-Clémance</span></span></a>' +
      '<div class="hdr__side hdr__side--r">' + langSeg() + langMenu() + '<button class="icon-btn" type="button" data-search aria-label="' + th("hdr.search") + '">' + ico("search") + '</button><button class="icon-btn" type="button" data-drawer="bag" aria-expanded="false" aria-controls="bag" data-bag-label aria-label="' + th("hdr.bag_open") + '">' + ico("bag") + '<span class="bag-count" hidden>0</span></button></div></div>' + desktop + "</header>";
  }
  function mnavHTML() {
    var tex = MD.TEXTURES.map(function (t) { return '<a href="' + q({ texture: t.key }) + '">' + esc(t.label) + "</a>"; }).join("");
    var typ = MD.CATS.map(function (c) { return '<a href="' + q({ category: c.key }) + '">' + esc(c.label) + "</a>"; }).join("");
    var soc = C.socials;
    return '<div class="drawer__head"><span class="brand"><img src="' + ROOT + 'assets/img/emblem.webp" alt="" width="30" height="32"><span class="brand__txt"><span class="brand__name" style="font-size:15px">MAISON DORCIN</span><span class="brand__sub">Ti-Clémance</span></span></span><button class="icon-btn" type="button" data-close aria-label="' + th("hdr.menu_close") + '">' + ico("close") + "</button></div>" +
      '<div class="drawer__body">' + langRow() + '<nav class="mnav" aria-label="' + th("nav.mobile_aria") + '"><details><summary>' + th("nav.by_texture") + " " + ico("chev", "chev") + '</summary><div class="sub">' + tex + '</div></details>' +
      '<details><summary>' + th("nav.by_type") + " " + ico("chev", "chev") + '</summary><div class="sub">' + typ + '</div></details>' +
      '<a href="' + ROOT + 'shop.html">' + th("nav.shop_all") + '</a><a href="' + q({ category: "wigs" }) + '">' + th("nav.wigs") + '</a><a href="' + ROOT + 'index.html#wholesale">' + th("nav.wholesale") + '</a><a href="' + ROOT + 'catalogue.html">' + th("nav.catalogue") + '</a><a href="' + ROOT + 'contact.html">' + th("nav.contact") + '</a></nav>' +
      '<div class="mnav__foot"><a class="btn btn--dark btn--block" target="_blank" rel="noopener" href="' + MD.waLink(C.locations[0], MD.t("wa.hello")) + '">' + ico("wa") + th("nav.chat") + '</a><p class="kreyol" lang="ht" style="margin:6px 0 2px;font-size:11px">Cheve Natirèl ak Pwodwi Bote</p>' +
      '<div class="socials">' + ["facebook", "instagram", "tiktok"].map(function (k) { return '<a href="' + esc(soc[k].url) + '" target="_blank" rel="noopener" aria-label="' + esc(soc[k].label) + '">' + ico(k) + "</a>"; }).join("") + "</div></div></div>";
  }
  function footerHTML() {
    var soc = C.socials, y = new Date().getFullYear();
    return '<footer class="foot" id="md-foot"><div class="foot__news"><div class="wrap foot__news-in"><div><p class="eyebrow">' + th("foot.eyebrow") + '</p><h2 class="h-lg" style="color:var(--ivory)">' + th("foot.title") + '</h2><p style="font-weight:300;margin:10px 0 0">' + th("foot.text") + '</p></div>' +
      '<div><a class="btn btn--gold foot__wa" data-updates target="_blank" rel="noopener" href="' + esc(MD.waLink(C.locations[0], MD.t("wa.updates"))) + '">' + ico("wa") + th("foot.cta") + '</a></div></div></div>' +
      '<div class="wrap"><div class="foot__grid"><div class="foot__brand"><img src="' + ROOT + 'assets/img/emblem.webp" alt="" width="64" height="68"><p class="kreyol" style="font-size:12px;margin-bottom:10px">Ti-Clémance · New York</p><p>' + th("foot.about", { tagline: MD.t("brand.tagline") }) + '</p>' +
      '<div class="socials">' + ["facebook", "instagram", "tiktok"].map(function (k) { return '<a href="' + esc(soc[k].url) + '" target="_blank" rel="noopener" aria-label="' + esc(soc[k].label) + ": " + esc(soc[k].handle) + '">' + ico(k) + "</a>"; }).join("") + "</div></div>" +
      '<div><h4>' + th("foot.shop") + '</h4><ul>' + MD.TEXTURES.slice(0, 5).map(function (t) { return '<li><a href="' + q({ texture: t.key }) + '">' + esc(t.label) + "</a></li>"; }).join("") + '<li><a href="' + ROOT + 'shop.html">' + th("nav.shop_all") + '</a></li></ul></div>' +
      '<div><h4>' + th("foot.maison") + '</h4><ul><li><a href="' + q({ category: "wigs" }) + '">' + th("nav.wigs") + '</a></li><li><a href="' + q({ category: "bundles" }) + '">' + th("nav.bundles") + '</a></li><li><a href="' + q({ category: "beauty" }) + '">' + th("nav.beauty") + '</a></li><li><a href="' + ROOT + 'index.html#wholesale">' + th("nav.wholesale") + '</a></li><li><a href="' + ROOT + 'catalogue.html">' + th("nav.catalogue") + '</a></li><li><a href="' + ROOT + 'contact.html">' + th("nav.contact") + '</a></li></ul></div>' +
      '<div><h4>' + th("foot.contact") + '</h4><ul>' + C.locations.map(function (L) { return '<li><a href="tel:+' + esc(L.wa) + '">' + esc(L.name) + " · " + esc(L.phone) + "</a></li>"; }).join("") + '</ul></div></div>' +
      '<div class="foot__bar"><span>© ' + y + ' Maison Dorcin · Ti-Clémance, New York</span><span>' + th("loc.address") + '</span></div><p class="foot__privacy">' + th("foot.privacy") + "</p></div></footer>";
  }

  var searchEl, megaOpen = false, megaT;
  function closeMega() { var b = $("[data-mega]"), m = $(".mega"); if (b) { b.setAttribute("aria-expanded", "false"); } if (m) m.classList.remove("is-open"); megaOpen = false; }
  function openMega() { var b = $("[data-mega]"), m = $(".mega"); if (b) { b.setAttribute("aria-expanded", "true"); } if (m) m.classList.add("is-open"); megaOpen = true; }
  function closeSearch(quiet) { if (!searchEl || !searchEl.classList.contains("is-open")) return; searchEl.classList.remove("is-open"); searchEl.setAttribute("aria-hidden", "true"); searchEl.setAttribute("inert", ""); overlay && overlay.classList.remove("is-on"); document.body.classList.remove("no-scroll"); if (!quiet) { var b = (searchLast && document.contains(searchLast) && searchLast.focus ? searchLast : $("[data-search]")); b && b.focus({ preventScroll: true }); } }
  var searchLast = null;
  function openSearch() {
    ensureOverlay(); if (openEl) closeEl(openEl, true);
    searchLast = document.activeElement;
    searchEl.classList.add("is-open"); searchEl.removeAttribute("aria-hidden"); searchEl.removeAttribute("inert"); overlay.classList.add("is-on"); document.body.classList.add("no-scroll");
    MD.load(); setTimeout(function () { $("input", searchEl).focus(); }, 80);
  }
  function searchShell() {
    return '<div class="search__in"><form class="search__form" role="search" action="' + ROOT + 'shop.html">' + ico("search") + '<label class="sr-only" for="q">' + th("search.label") + '</label><input id="q" name="q" type="search" placeholder="' + th("search.placeholder") + '" autocomplete="off"><button class="icon-btn" type="button" data-sclose aria-label="' + th("search.close") + '">' + ico("close") + '</button></form><div class="search__res" aria-live="polite"></div><div class="search__tags">' +
      MD.TEXTURES.slice(0, 5).map(function (t) { return '<a class="btn btn--ghost btn--sm" href="' + q({ texture: t.key }) + '">' + esc(t.label) + "</a>"; }).join("") + "</div></div>";
  }
  function runSearch() {
    var inp = $("input", searchEl), res = $(".search__res", searchEl);
    var v = inp.value.trim().toLowerCase(); if (!v) { res.innerHTML = ""; return; }
    MD.load().then(function () {
      var m = MD.products.filter(function (p) { return (p.name + " " + MD.pf(p, "name") + " " + p.texture + " " + MD.label(MD.TEXTURES, p.texture) + " " + p.category + " " + MD.label(MD.CATS, p.category) + " " + p.laceLabel + " " + MD.pf(p, "laceLabel")).toLowerCase().indexOf(v) > -1; }).slice(0, 6);
      res.innerHTML = m.length ? m.map(function (p) { return '<a href="' + esc(ROOT + 'product.html?id=' + encodeURIComponent(p.id)) + '"><div class="arch">' + MD.productMedia(p, "light") + "</div><div><small>" + esc(MD.metaParts(p).join(" · ") || (p.category === "beauty" ? MD.t("search.beauty") : MD.label(MD.CATS, p.category))) + "</small>" + esc(MD.pf(p, "name")) + " · " + th("search.from") + " " + MD.money(MD.fromPrice(p)) + "</div></a>"; }).join("") : '<p class="search__hint">' + th("search.none") + "</p>";
    });
  }
  function fillSearch() {
    var old = $("input", searchEl), val = old ? old.value : "";
    searchEl.setAttribute("aria-label", MD.t("search.dialog"));
    searchEl.innerHTML = searchShell();
    var inp = $("input", searchEl);
    inp.addEventListener("input", runSearch);
    $("[data-sclose]", searchEl).addEventListener("click", function () { closeSearch(); });
    if (val) { inp.value = val; runSearch(); }
  }
  function buildSearch() {
    searchEl = document.createElement("div"); searchEl.className = "search"; searchEl.setAttribute("role", "dialog"); searchEl.setAttribute("aria-hidden", "true"); searchEl.setAttribute("inert", "");
    document.body.appendChild(searchEl); fillSearch();
  }

  /* element-level handlers of the header (re-bound whenever the header is rebuilt) */
  var annTimer;
  function bindChrome() {
    var mb = $("[data-mega]");
    if (mb) {
      var nav = mb.closest(".hdr__nav");
      /* hovering opens the menu, so the click that follows must not toggle it shut again (Safari also fires a mouse enter on tap) */
      var byHover = false;
      mb.addEventListener("click", function () { if (byHover) { byHover = false; openMega(); return; } megaOpen ? closeMega() : openMega(); });
      mb.parentNode.addEventListener("mouseenter", function () { clearTimeout(megaT); byHover = !megaOpen; openMega(); });
      nav.addEventListener("mouseleave", function () { megaT = setTimeout(closeMega, 160); });
      $(".mega", nav).addEventListener("mouseenter", function () { clearTimeout(megaT); });
      nav.addEventListener("focusout", function (e) { if (e.relatedTarget && !nav.contains(e.relatedTarget)) closeMega(); });
    }
    var msgs = $$(".announce__msg"), idx = 0;
    clearInterval(annTimer);
    if (msgs.length) {
      var show = function (n) { msgs[idx].classList.remove("is-on"); idx = (n + msgs.length) % msgs.length; msgs[idx].classList.add("is-on"); };
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var start = function () { if (!reduce) annTimer = setInterval(function () { show(idx + 1); }, 5000); };
      $(".announce__btn--prev").addEventListener("click", function () { clearInterval(annTimer); show(idx - 1); });
      $(".announce__btn--next").addEventListener("click", function () { clearInterval(annTimer); show(idx + 1); });
      var an = $(".announce"); an.addEventListener("mouseenter", function () { clearInterval(annTimer); }); an.addEventListener("mouseleave", function () { clearInterval(annTimer); start(); }); start();
    }
    var lt = $(".lang__tog"), lm = $(".lang__menu");
    if (lt && lm) {
      lt.addEventListener("click", function () {
        var open = lm.hidden; lm.hidden = !open; lt.setAttribute("aria-expanded", String(open));
        if (open) { var f = $("[aria-current]", lm) || $("button", lm); if (f) f.focus(); }
      });
      lm.addEventListener("keydown", function (e) {
        var bs = $$("button", lm), i = bs.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
        else if (e.key === "Escape") { e.stopPropagation(); closeLang(true); }
      });
      lm.parentNode.addEventListener("focusout", function (e) { if (e.relatedTarget && !lm.parentNode.contains(e.relatedTarget)) closeLang(false); });
    }
  }
  function swapEl(id, html) { var el = document.getElementById(id); if (el) el.outerHTML = html; }
  /* rebuild every piece of JS-made chrome in the active language (bag contents live in localStorage, so they are untouched) */
  function relang() {
    var ae = document.activeElement, mnOpen = mn && openEl === mn;
    swapEl("md-skip", skipHTML()); swapEl("md-announce", announceHTML()); swapEl("hdr", headerHTML()); swapEl("md-foot", footerHTML());
    if (mn) { mn.setAttribute("aria-label", MD.t("nav.menu")); mn.innerHTML = mnavHTML(); }
    if (bagEl) {
      var det = $(".bagdet", bagEl), detOpen = !!(det && det.open);
      bagEl.setAttribute("aria-label", MD.t("bag.title")); bagEl.innerHTML = bagShell(); renderBag();
      if (detOpen) { det = $(".bagdet", bagEl); if (det) det.open = true; }
    }
    if (searchEl) fillSearch();
    if (sheet && sheet.classList.contains("is-open")) MD.closeAll();
    bindChrome();
    if (ae && ae.dataset && ae.dataset.lang && !mnOpen) { var f = $('.lang--seg [data-lang="' + ae.dataset.lang + '"]'); if (f) f.focus({ preventScroll: true }); }
  }

  var mn;
  function init() {
    /* each step is isolated: one failure must never stop the rest or md:ready */
    var step = function (name, fn) { try { fn(); } catch (err) { if (window.console) console.error("[md] " + name + " failed", err); } };
    var h = document.getElementById("md-header"), f = document.getElementById("md-footer");
    step("defs", function () { var defs = document.createElement("div"); defs.innerHTML = MD.defs(); document.body.insertBefore(defs.firstChild, document.body.firstChild); });
    step("static", function () { if (MD.lang !== "en") MD.applyStatic(document); });
    step("header", function () { if (h) h.outerHTML = skipHTML() + announceHTML() + headerHTML(); });
    step("footer", function () { if (f) f.outerHTML = footerHTML(); });
    step("mnav", function () {
      mn = document.createElement("aside"); mn.className = "drawer drawer--left drawer--dark"; mn.id = "mnav"; mn.setAttribute("role", "dialog"); mn.setAttribute("aria-modal", "true"); mn.setAttribute("aria-label", MD.t("nav.menu")); mn.innerHTML = mnavHTML();
      document.body.appendChild(mn); MD.makeDrawer(mn);
    });
    step("bag", function () { buildBag(); renderBag(); });
    step("search", buildSearch);
    step("data", function () { MD.load().then(function () {
      var raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
      reload();
      if (raw !== null && raw !== JSON.stringify(bag.map(function (i) { return { id: i.id, sel: i.sel, qty: i.qty }; }))) save();   /* write the cleaned order back */
      renderBag(); }, function (err) { if (window.console) console.warn(err); renderBag(); }); });

    step("events", function () {
      document.addEventListener("click", function (e) {
        var lb = e.target.closest("[data-lang]");
        if (lb) {
          var code = lb.dataset.lang, inRow = !!lb.closest(".mnav__lang"), inMenu = !!lb.closest(".lang__menu"), was = MD.lang;
          MD.setLang(code).then(function () {
            if (MD.lang === code && was !== code) MD.track("lang/" + code);
            var f = inRow ? $('.mnav__lang [data-lang="' + code + '"]') : inMenu ? $(".lang__tog") : $('.lang--seg [data-lang="' + code + '"]');
            if (f) f.focus({ preventScroll: true });
          });
          return;
        }
        var d = e.target.closest("[data-drawer]");
        if (d) { var id = d.dataset.drawer; if (id === "bag") MD.openBag(); else { var tg = document.getElementById(id); if (tg) { MD.open(tg); d.setAttribute("aria-expanded", "true"); } } return; }
        if (e.target.closest("[data-close]") && openEl) MD.closeAll();
        if (e.target.closest("[data-search]")) openSearch();
        if (mn && openEl === mn && e.target.closest("#mnav a")) MD.closeAll();
        if (megaOpen && !e.target.closest(".hdr__nav")) closeMega();
        if (!e.target.closest(".lang--m")) closeLang(false);
      });
      document.addEventListener("md:lang", relang);
      /* leaving the phone layout: close the mobile menu so the overlay/scroll-lock never lingers */
      var wide = window.matchMedia("(min-width: 900px)");
      var onWide = function () { if (wide.matches && mn && openEl === mn) MD.closeAll(); };
      if (wide.addEventListener) wide.addEventListener("change", onWide); else if (wide.addListener) wide.addListener(onWide);
    });
    step("bindchrome", bindChrome);
    step("scroll", function () { var onS = function () { var hdr = document.getElementById("hdr"); if (hdr) hdr.classList.toggle("is-scrolled", window.scrollY > 40); }; onS(); window.addEventListener("scroll", onS, { passive: true }); });
    step("reveal", function () {
      var rv = $$(".rv");
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }); }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
        rv.forEach(function (n) { io.observe(n); });
        MD.reveal = function (root) { $$(".rv:not(.is-in)", root).forEach(function (n) { io.observe(n); }); };
      } else { rv.forEach(function (n) { n.classList.add("is-in"); }); MD.reveal = function () {}; }
    });
    if (!MD.reveal) MD.reveal = function (root) { $$(".rv", root).forEach(function (n) { n.classList.add("is-in"); }); };
    step("icons", function () {
      $$("[data-ico]").forEach(function (el) { el.innerHTML = ico(el.dataset.ico); el.style.display = "inline-flex"; });
      $$("[data-ti]").forEach(function (el) { el.insertAdjacentHTML("afterbegin", ico(el.dataset.ti)); });
    });
    document.dispatchEvent(new Event("md:ready"));
  }
  /* locations markup shared by home + contact */
  MD.locationsHTML = function () {
    return '<div class="loc-grid">' + C.locations.map(function (L) {
      return '<article class="loc rv"><h3>' + esc(L.name) + '</h3><a class="loc__tel" href="tel:+' + esc(L.wa) + '">' + esc(L.phone) + "</a><small>" + esc(MD.locNote(L)) + '</small><div class="loc__btns"><a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="' + MD.waLink(L, MD.t("wa.hello")) + '">' + ico("wa") + 'WhatsApp</a><a class="btn btn--line btn--sm" href="tel:+' + esc(L.wa) + '">' + ico("phone") + th("loc.call") + "</a></div></article>";
    }).join("") + "</div>";
  };
  MD.whenReady = function (fn) { if (MD._ready) fn(); else document.addEventListener("md:ready", fn); };
  document.addEventListener("md:ready", function () { MD._ready = true; });
  var go = function () { (MD.i18nReady || Promise.resolve()).then(init); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
