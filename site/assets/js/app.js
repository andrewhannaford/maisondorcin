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

  MD.TEXTURES = [
    { key: "straight", label: "Straight" }, { key: "body-wave", label: "Body Wave" }, { key: "deep-wave", label: "Deep Wave" },
    { key: "loose-wave", label: "Loose Wave" }, { key: "water-wave", label: "Water Wave" }, { key: "kinky-curly", label: "Kinky Curly" },
    { key: "kinky-straight", label: "Kinky Straight" }
  ];
  MD.LACES = [{ key: "lace-front", label: "Lace Front" }, { key: "hd-lace", label: "HD Lace" }, { key: "glueless", label: "Glueless" }];
  MD.CATS = [{ key: "wigs", label: "Wigs" }, { key: "bundles", label: "Bundles" }, { key: "closures", label: "Closures & Frontals" }, { key: "beauty", label: "Beauty Products" }];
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
      dataP = fetch(ROOT + "assets/data/products.json?v=3").then(function (r) { if (!r.ok) throw new Error("products " + r.status); return r.json(); }).then(function (d) {
        if (!d || !Array.isArray(d.products)) throw new Error("products: bad data");
        var by = Object.create(null);
        d.products.forEach(function (p) { by[p.id] = p; });
        MD.products = d.products; MD.byId = by; MD.loadFailed = false;
        return d.products;
      }).catch(function (e) { dataP = null; MD.loadFailed = true; throw e; });  /* reset so the next call retries */
    }
    return dataP;
  };
  /* clamp any quantity-ish value to an integer 1..99 */
  MD.clampQty = function (v) { var n = Math.floor(Number(v)); return n !== n ? 1 : Math.max(1, Math.min(99, n)); };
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
  MD.optText = function (p, sel) { return pick(p, sel).map(function (x) { return x.val.label; }).join(" · "); };

  /* Reviews stay dormant: MD.reviewsOn() is only true when config.showReviews is set AND data exists. */
  MD.reviewsOn = function (p) { return !!(C.showReviews && p && Array.isArray(p.reviews) && p.reviews.length); };
  MD.stars = function (r) { return '<span class="stars" role="img" aria-label="Rated ' + (+r || 0) + ' out of 5"><span aria-hidden="true">★★★★★</span><i aria-hidden="true" style="width:' + ((+r || 0) / 5 * 100).toFixed(0) + '%">★★★★★</i></span>'; };

  MD.card = function (p) {
    var href = esc(ROOT + "product.html?id=" + encodeURIComponent(p.id));
    var meta = (p.texture !== "none" ? esc(MD.label(MD.TEXTURES, p.texture)) : '<span lang="ht">Pwodwi Bote</span>') + (p.lace !== "none" ? " · " + esc(MD.label(MD.LACES, p.lace)) : "");
    var badge = p.badge ? '<span class="card__badge' + (p.badge === "New" ? " card__badge--new" : "") + '">' + esc(p.badge) + "</span>" : "";
    return '<article class="card"><div class="card__img">' + badge +
      '<a class="card__media" href="' + href + '" tabindex="-1" aria-hidden="true"><div class="card__main">' + MD.productMedia(p, "dark") + '</div><div class="card__hov">' + MD.productMedia(p, "ivory") + "</div></a>" +
      '<button class="card__quick" type="button" data-quick="' + esc(p.id) + '" aria-label="Quick add ' + esc(p.name) + '">Quick add' + ico("plus") + "</button></div>" +
      '<div class="card__body"><p class="card__meta">' + meta + '</p><h3 class="card__title"><a href="' + href + '">' + esc(p.name) + "</a></h3>" +
      (MD.reviewsOn(p) && p.rating ? '<div class="rating">' + MD.stars(p.rating) + "<span>(" + p.reviews.length + ")</span></div>" : "") +
      '<p class="price"><small>From</small>' + MD.money(MD.fromPrice(p)) + "</p></div></article>";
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
  var getLoc = function () { try { var k = localStorage.getItem(LOCKEY); if (k) return k; } catch (e) { /* ignore */ } return C.locations[0].key; };
  var locByKey = function (k) { for (var i = 0; i < C.locations.length; i++) if (C.locations[i].key === k) return C.locations[i]; return C.locations[0]; };
  MD.locByKey = locByKey;
  MD.currentLoc = function () { return locByKey(getLoc()); };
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
  MD.waLink = function (loc, text) { return "https://wa.me/" + loc.wa + "?text=" + encodeURIComponent(text); };
  MD.orderText = function (locKey) {
    var loc = locByKey(locKey), ls = lines();
    var t = "Hello Maison Dorcin! I would like to place an order:\n\n";
    ls.forEach(function (l, n) {
      t += (n + 1) + ". " + l.p.name + " (" + MD.optText(l.p, l.i.sel) + ") x" + l.i.qty + " - " + MD.money(l.unit * l.i.qty) + "\n";
    });
    t += "\nSubtotal: " + MD.money(subtotal()) + "\nPreferred location: " + loc.name + "\n\nPlease confirm availability, the final total and how to pay. Thank you!";
    return t;
  };
  MD.wholesaleText = function () { return "Hello Maison Dorcin! I'm interested in wholesale (An Gwo). Could you share wholesale pricing, minimum orders and availability? Thank you!"; };
  MD.wholesaleLink = function (key) { return MD.waLink(locByKey(key || C.locations[0].key), MD.wholesaleText()); };

  var bagEl;
  function renderBag() {
    var n = count();
    $$(".bag-count").forEach(function (b) { b.textContent = n; b.hidden = n === 0; });
    $$("[data-bag-label]").forEach(function (b) { b.setAttribute("aria-label", "Open your order, " + n + (n === 1 ? " item" : " items")); });
    if (!bagEl) return;
    var ls = lines(), body = $(".drawer__body", bagEl), foot = $(".drawer__foot", bagEl);
    $(".drawer__title", bagEl).textContent = "Your order" + (n ? " (" + n + ")" : "");
    if (!MD.byId) {
      body.innerHTML = MD.loadFailed
        ? '<div class="bag__empty"><h3 class="h-md" style="margin-bottom:10px">Could not load products</h3><p class="note">Check your connection and try again.</p><button class="btn btn--dark" type="button" data-retry>Retry</button></div>'
        : '<p class="bag__empty">Loading…</p>';
      foot.hidden = true; return;
    }
    if (!ls.length) {
      body.innerHTML = '<div class="bag__empty"><div class="arch"><img src="' + ROOT + 'assets/img/emblem.webp" alt="" width="128" height="135" style="padding:22px;object-fit:contain"></div><h3 class="h-md" style="margin-bottom:10px">Your order is empty</h3><p class="note">Choose your texture, length and lace, add it to your order, then send it on WhatsApp.</p><a class="btn btn--dark" href="' + ROOT + 'shop.html">Shop all hair</a></div>';
      foot.hidden = true; return;
    }
    foot.hidden = false;
    body.innerHTML = '<ul class="bag__list">' + ls.map(function (l) {
      return '<li class="bag-item" data-key="' + esc(l.i.key) + '"><div class="arch">' + MD.productMedia(l.p, "dark") + '</div><div><h4><a href="' + esc(ROOT + 'product.html?id=' + encodeURIComponent(l.p.id)) + '">' + esc(l.p.name) + '</a></h4><p class="bag-item__opts">' + esc(MD.optText(l.p, l.i.sel)) + '</p>' +
        '<div class="bag-item__row"><div class="qty" role="group" aria-label="Quantity"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><input type="number" min="1" max="99" value="' + l.i.qty + '" aria-label="Quantity for ' + esc(l.p.name) + '"><button type="button" data-q="1" aria-label="Increase quantity">+</button></div><button class="link-btn" type="button" data-rm>Remove</button></div></div>' +
        '<div class="bag-item__price">' + MD.money(l.unit * l.i.qty) + "</div></li>";
    }).join("") + "</ul>";
    var cur = locByKey(getLoc()).key;
    $(".subtotal strong", foot).textContent = MD.money(subtotal());
    $(".locpick__grid", foot).innerHTML = C.locations.map(function (L) {
      return '<label><input type="radio" name="bagloc" value="' + esc(L.key) + '"' + (L.key === cur ? " checked" : "") + "><span>" + esc(L.name) + "</span></label>";
    }).join("");
    updateOrderLink();
  }
  function updateOrderLink() {
    if (!bagEl) return;
    var k = ($('input[name="bagloc"]:checked', bagEl) || {}).value || getLoc();
    var a = $("[data-order]", bagEl), loc = locByKey(k);
    a.href = MD.waLink(loc, MD.orderText(loc.key));
    var ph = $("[data-locphone]", bagEl); if (ph) ph.textContent = loc.phone;
    var w = $("[data-wholesale]", bagEl); w.href = MD.wholesaleLink(loc.key);
  }
  function buildBag() {
    bagEl = document.createElement("aside");
    bagEl.className = "drawer"; bagEl.id = "bag"; bagEl.setAttribute("role", "dialog"); bagEl.setAttribute("aria-modal", "true"); bagEl.setAttribute("aria-label", "Your order");
    bagEl.innerHTML = '<div class="drawer__head"><h2 class="drawer__title h-md">Your order</h2><button class="icon-btn on-ivory" type="button" data-close aria-label="Close your order" style="color:var(--text)">' + ico("close") + '</button></div><div class="drawer__body"></div>' +
      '<div class="drawer__foot" hidden><ol class="steps" aria-label="How ordering works"><li><b>1</b> Add items</li><li><b>2</b> Send on WhatsApp</li><li><b>3</b> We confirm &amp; you pay</li></ol>' +
      '<div class="subtotal"><span>Subtotal</span><strong>$0</strong></div><p class="note note--tight">No online payment. We confirm availability and the final total first.</p>' +
      '<fieldset class="locpick"><legend>Order from <span data-locphone></span></legend><div class="locpick__grid"></div></fieldset>' +
      '<a class="btn btn--wa btn--block" data-order target="_blank" rel="noopener" href="#">' + ico("wa") + '<span>Send order on WhatsApp</span></a>' +
      '<div class="foot-links"><a class="link-btn" data-wholesale target="_blank" rel="noopener" href="#">Wholesale inquiry</a></div></div>';
    document.body.appendChild(bagEl); MD.makeDrawer(bagEl);
    var findIt = function (li) { return li ? bag.filter(function (x) { return x.key === li.dataset.key; })[0] : null; };
    bagEl.addEventListener("click", function (e) {
      var t = e.target, li = t.closest(".bag-item");
      if (t.closest("[data-close]")) return MD.closeAll();
      if (t.closest("[data-retry]")) { MD.loadFailed = false; renderBag(); MD.load().then(function () { reload(); renderBag(); }, renderBag); return; }
      if (!li) return;
      reload();
      var it = findIt(li); if (!it) { renderBag(); return; }
      var q = t.closest("[data-q]");
      if (q) { it.qty = Math.max(1, Math.min(99, it.qty + parseInt(q.dataset.q, 10))); save(); renderBag(); var f = $('.bag-item[data-key="' + CSS.escape(it.key) + '"] [data-q="' + q.dataset.q + '"]', bagEl); if (f) f.focus(); }
      if (t.closest("[data-rm]")) { bag = bag.filter(function (x) { return x !== it; }); save(); renderBag(); }
    });
    bagEl.addEventListener("change", function (e) {
      var t = e.target;
      if (t.name === "bagloc") { try { localStorage.setItem(LOCKEY, t.value); } catch (x) { /* ignore */ } updateOrderLink(); document.dispatchEvent(new Event("md:loc")); }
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
      return '<fieldset class="opt" data-opt="' + esc(o.id) + '"><legend><span>' + esc(o.label) + '</span><b>' + esc(cur.label) + '</b></legend><div class="chips">' +
        o.values.map(function (v) {
          var chk = String(v.value) === String(sel[o.id]);
          return '<label class="chip' + (o.id === "length" ? " chip--sq" : "") + '"><input type="radio" name="o_' + esc(p.id) + '_' + esc(o.id) + '" value="' + esc(v.value) + '"' + (chk ? " checked" : "") + "><span>" + esc(v.label) + "</span></label>";
        }).join("") + "</div></fieldset>";
    }).join("");
    host.addEventListener("change", function (e) {
      var fs = e.target.closest(".opt"); if (!fs) return;
      var o = p.options.filter(function (x) { return x.id === fs.dataset.opt; })[0]; if (!o) return;
      var v = o.values.filter(function (x) { return String(x.value) === e.target.value; })[0]; if (!v) return;
      sel[o.id] = e.target.value;
      $("legend b", fs).textContent = v.label;
      onChange && onChange();
    });
  };

  /* quick add sheet */
  var sheet;
  MD.quick = function (id) {
    MD.load().then(function () {
      var p = MD.byId[id]; if (!p) return;
      if (!sheet) { sheet = document.createElement("div"); sheet.className = "sheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); document.body.appendChild(sheet); MD.makeDrawer(sheet); }
      var sel = MD.defaults(p);
      sheet.setAttribute("aria-label", "Quick add: " + p.name);
      sheet.innerHTML = '<button class="icon-btn sheet__close" type="button" data-close aria-label="Close" style="color:var(--text)">' + ico("close") + '</button><div class="sheet__media"><div class="arch">' + MD.productMedia(p, "dark") + '</div></div><div class="sheet__body"><p class="eyebrow">' + (p.laceLabel !== "n/a" ? esc(p.laceLabel) : '<span lang="ht">Pwodwi Bote</span>') + '</p><h2 class="h-md" style="margin-bottom:8px">' + esc(p.name) + '</h2><p class="price-big" data-price></p><div data-opts style="margin-top:18px"></div>' +
        '<div class="buyrow"><div class="qty"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><input type="number" min="1" max="99" value="1" aria-label="Quantity"><button type="button" data-q="1" aria-label="Increase quantity">+</button></div><button class="btn btn--dark" type="button" data-add>Add to order</button></div><a class="link-btn" href="' + esc(ROOT + 'product.html?id=' + encodeURIComponent(p.id)) + '">View full details</a></div>';
      var priceEl = $("[data-price]", sheet), qtyIn = $("input", sheet);
      var upd = function () { priceEl.textContent = MD.money(MD.price(p, sel)); };
      MD.optionsUI(p, $("[data-opts]", sheet), sel, upd); upd();
      sheet.onclick = function (e) {
        if (e.target.closest("[data-close]")) return MD.closeAll();
        var q = e.target.closest("[data-q]"); if (q) qtyIn.value = MD.clampQty(MD.clampQty(qtyIn.value) + parseInt(q.dataset.q, 10));
        if (e.target.closest("[data-add]")) { MD.bag.add(p, sel, MD.clampQty(qtyIn.value)); MD.closeAll(); MD.openBag(); }
      };
      qtyIn.addEventListener("change", function () { qtyIn.value = MD.clampQty(qtyIn.value); });
      qtyIn.addEventListener("blur", function () { qtyIn.value = MD.clampQty(qtyIn.value); });
      MD.open(sheet, ".chip input:checked");
    }).catch(function () { MD.toast("Could not load products. Please try again."); });
  };
  document.addEventListener("click", function (e) {
    var q = e.target.closest("[data-quick]"); if (q) { e.preventDefault(); MD.quick(q.dataset.quick); }
  });

  /* ---------- header / footer ---------- */
  var q = function (o) { var s = []; for (var k in o) s.push(k + "=" + encodeURIComponent(o[k])); return ROOT + "shop.html?" + s.join("&"); };
  var curFile = (location.pathname.split("/").pop() || "index.html");
  var curCat = new URLSearchParams(location.search).get("category");
  function navLink(href, label, active) { return '<li><a href="' + href + '"' + (active ? ' aria-current="page"' : "") + ">" + label + "</a></li>"; }
  function headerHTML() {
    var shopActive = curFile === "shop.html" && !curCat;
    var texLinks = MD.TEXTURES.map(function (t) { return '<li><a href="' + q({ texture: t.key }) + '">' + t.label + "</a></li>"; }).join("");
    var typeLinks = MD.LACES.map(function (t) { return '<li><a href="' + q({ lace: t.key }) + '">' + t.label + "</a></li>"; }).join("") +
      MD.CATS.filter(function (c) { return c.key !== "wigs"; }).map(function (c) { return '<li><a href="' + q({ category: c.key }) + '">' + c.label + "</a></li>"; }).join("");
    var mega = '<div class="mega" id="mega-shop" role="region" aria-label="Shop menu"><div class="mega__in"><div><h4>Shop by texture</h4><ul>' + texLinks + '</ul></div><div><h4>Shop by type</h4><ul>' + typeLinks + '<li><a href="' + ROOT + 'shop.html">Shop all</a></li></ul></div>' +
      '<a class="mega__feat" href="' + q({ texture: "body-wave" }) + '"><div class="arch arch--sm"><img src="' + ROOT + 'assets/img/model.webp" alt="" style="object-position:50% 14%"></div><div><strong>Body Wave</strong><span>Soft, full waves with natural movement.</span></div></a></div></div>';
    var desktop = '<nav class="hdr__nav" aria-label="Main"><div class="wrap" style="position:relative"><ul class="nav">' +
      '<li><button type="button" aria-expanded="false" aria-controls="mega-shop" data-mega>Shop ' + ico("chev", "chev") + "</button></li>" +
      navLink(q({ category: "wigs" }), "Wigs", curCat === "wigs") + navLink(q({ category: "bundles" }), "Bundles", curCat === "bundles") +
      navLink(q({ category: "closures" }), "Closures &amp; Frontals", curCat === "closures") + navLink(q({ category: "beauty" }), "Beauty", curCat === "beauty") +
      navLink(ROOT + "index.html#wholesale", "Wholesale", false) + navLink(ROOT + "contact.html", "Visit &amp; Contact", curFile === "contact.html") + "</ul></div>" + mega + "</nav>";
    return '<a class="skip" href="#main">Skip to content</a>' +
      '<div class="announce" role="region" aria-label="Announcements"><button class="announce__btn announce__btn--prev" type="button" aria-label="Previous announcement">' + ico("left") + "</button>" +
      C.announcements.map(function (a, i) { var o = typeof a === "string" ? { t: a } : a; return '<p class="announce__msg' + (i === 0 ? " is-on" : "") + '"' + (o.lang ? ' lang="' + esc(o.lang) + '"' : "") + ">" + esc(o.t) + "</p>"; }).join("") +
      '<button class="announce__btn announce__btn--next" type="button" aria-label="Next announcement">' + ico("right") + "</button></div>" +
      '<header class="hdr" id="hdr"><div class="wrap hdr__row"><div class="hdr__side"><button class="icon-btn hdr__menu" type="button" data-drawer="mnav" aria-expanded="false" aria-controls="mnav" aria-label="Open menu">' + ico("menu") + "</button></div>" +
      '<a class="brand" href="' + ROOT + 'index.html" aria-label="Maison Dorcin, Ti-Clémance, home"><img src="' + ROOT + 'assets/img/emblem.webp" alt="" width="40" height="42"><span class="brand__txt"><span class="brand__name">MAISON DORCIN</span><span class="brand__sub">Ti-Clémance</span></span></a>' +
      '<div class="hdr__side hdr__side--r"><button class="icon-btn" type="button" data-search aria-label="Search">' + ico("search") + '</button><button class="icon-btn" type="button" data-drawer="bag" aria-expanded="false" aria-controls="bag" data-bag-label aria-label="Open your order">' + ico("bag") + '<span class="bag-count" hidden>0</span></button></div></div>' + desktop + "</header>";
  }
  function mnavHTML() {
    var tex = MD.TEXTURES.map(function (t) { return '<a href="' + q({ texture: t.key }) + '">' + t.label + "</a>"; }).join("");
    var typ = MD.LACES.map(function (t) { return '<a href="' + q({ lace: t.key }) + '">' + t.label + "</a>"; }).join("");
    var soc = C.socials;
    return '<div class="drawer__head"><span class="brand"><img src="' + ROOT + 'assets/img/emblem.webp" alt="" width="30" height="32"><span class="brand__txt"><span class="brand__name" style="font-size:15px">MAISON DORCIN</span><span class="brand__sub">Ti-Clémance</span></span></span><button class="icon-btn" type="button" data-close aria-label="Close menu">' + ico("close") + "</button></div>" +
      '<div class="drawer__body"><nav class="mnav" aria-label="Mobile"><details><summary>Shop by texture ' + ico("chev", "chev") + '</summary><div class="sub">' + tex + '</div></details>' +
      '<details><summary>Shop by type ' + ico("chev", "chev") + '</summary><div class="sub">' + typ + '<a href="' + q({ category: "bundles" }) + '">Bundles</a><a href="' + q({ category: "closures" }) + '">Closures &amp; Frontals</a><a href="' + q({ category: "beauty" }) + '">Beauty Products</a></div></details>' +
      '<a href="' + ROOT + 'shop.html">Shop all</a><a href="' + q({ category: "wigs" }) + '">Wigs</a><a href="' + ROOT + 'index.html#wholesale">Wholesale</a><a href="' + ROOT + 'contact.html">Visit &amp; Contact</a></nav>' +
      '<div class="mnav__foot"><a class="btn btn--gold btn--block" target="_blank" rel="noopener" href="' + MD.waLink(C.locations[0], "Hello Maison Dorcin!") + '">' + ico("wa") + 'Chat on WhatsApp</a><p class="kreyol" lang="ht" style="margin:6px 0 2px;font-size:11px">Cheve Natirèl ak Pwodwi Bote</p>' +
      '<div class="socials">' + ["facebook", "instagram", "tiktok"].map(function (k) { return '<a href="' + esc(soc[k].url) + '" target="_blank" rel="noopener" aria-label="' + esc(soc[k].label) + '">' + ico(k) + "</a>"; }).join("") + "</div></div></div>";
  }
  function footerHTML() {
    var soc = C.socials, y = new Date().getFullYear();
    return '<footer class="foot"><div class="foot__news"><div class="wrap foot__news-in"><div><p class="eyebrow">Stay in touch</p><h2 class="h-lg" style="color:var(--ivory)">Get new arrivals on WhatsApp</h2><p style="font-weight:300;margin:10px 0 0">New arrivals and wholesale updates — on WhatsApp.</p></div>' +
      '<div><a class="btn btn--gold foot__wa" data-updates target="_blank" rel="noopener" href="' + esc(MD.waLink(C.locations[0], C.updatesMessage || "Hello Maison Dorcin! Please add me to your new arrivals updates.")) + '">' + ico("wa") + 'Get updates on WhatsApp</a></div></div></div>' +
      '<div class="wrap"><div class="foot__grid"><div class="foot__brand"><img src="' + ROOT + 'assets/img/emblem.webp" alt="" width="64" height="68"><p class="kreyol" style="font-size:12px;margin-bottom:10px">Ti-Clémance · New York</p><p>' + esc(C.tagline) + '. Retail and wholesale hair, wigs and beauty products from New York and Haiti.</p>' +
      '<div class="socials">' + ["facebook", "instagram", "tiktok"].map(function (k) { return '<a href="' + esc(soc[k].url) + '" target="_blank" rel="noopener" aria-label="' + esc(soc[k].label) + ": " + esc(soc[k].handle) + '">' + ico(k) + "</a>"; }).join("") + "</div></div>" +
      '<div><h4>Shop</h4><ul>' + MD.TEXTURES.slice(0, 5).map(function (t) { return '<li><a href="' + q({ texture: t.key }) + '">' + t.label + "</a></li>"; }).join("") + '<li><a href="' + ROOT + 'shop.html">Shop all</a></li></ul></div>' +
      '<div><h4>Maison</h4><ul><li><a href="' + q({ category: "wigs" }) + '">Wigs</a></li><li><a href="' + q({ category: "bundles" }) + '">Bundles</a></li><li><a href="' + q({ category: "beauty" }) + '">Beauty</a></li><li><a href="' + ROOT + 'index.html#wholesale">Wholesale</a></li><li><a href="' + ROOT + 'contact.html">Visit &amp; Contact</a></li></ul></div>' +
      '<div><h4>Contact</h4><ul>' + C.locations.map(function (L) { return '<li><a href="tel:+' + esc(L.wa) + '">' + esc(L.name) + " · " + esc(L.phone) + "</a></li>"; }).join("") + '</ul></div></div>' +
      '<div class="foot__bar"><span>© ' + y + ' Maison Dorcin · Ti-Clémance, New York</span><span>' + esc(C.address) + "</span></div></div></footer>";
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
  function buildSearch() {
    searchEl = document.createElement("div"); searchEl.className = "search"; searchEl.setAttribute("role", "dialog"); searchEl.setAttribute("aria-label", "Search"); searchEl.setAttribute("aria-hidden", "true"); searchEl.setAttribute("inert", "");
    searchEl.innerHTML = '<div class="search__in"><form class="search__form" role="search" action="' + ROOT + 'shop.html">' + ico("search") + '<label class="sr-only" for="q">Search products</label><input id="q" name="q" type="search" placeholder="Search wigs, bundles, textures…" autocomplete="off"><button class="icon-btn" type="button" data-sclose aria-label="Close search">' + ico("close") + '</button></form><div class="search__res" aria-live="polite"></div><div class="search__tags">' +
      MD.TEXTURES.slice(0, 5).map(function (t) { return '<a class="btn btn--ghost btn--sm" href="' + q({ texture: t.key }) + '">' + t.label + "</a>"; }).join("") + "</div></div>";
    document.body.appendChild(searchEl);
    var inp = $("input", searchEl), res = $(".search__res", searchEl);
    inp.addEventListener("input", function () {
      var v = inp.value.trim().toLowerCase(); if (!v) { res.innerHTML = ""; return; }
      MD.load().then(function () {
        var m = MD.products.filter(function (p) { return (p.name + " " + p.texture + " " + p.category + " " + p.laceLabel).toLowerCase().indexOf(v) > -1; }).slice(0, 6);
        res.innerHTML = m.length ? m.map(function (p) { return '<a href="' + esc(ROOT + 'product.html?id=' + encodeURIComponent(p.id)) + '"><div class="arch">' + MD.productMedia(p, "dark") + "</div><div><small>" + esc(p.texture !== "none" ? MD.label(MD.TEXTURES, p.texture) : "Beauty") + "</small>" + esc(p.name) + " · from " + MD.money(MD.fromPrice(p)) + "</div></a>"; }).join("") : '<p class="search__hint">No matches yet. Try "body wave" or "glueless".</p>';
      });
    });
    $("[data-sclose]", searchEl).addEventListener("click", function () { closeSearch(); });
  }

  function init() {
    /* each step is isolated: one failure must never stop the rest or md:ready */
    var step = function (name, fn) { try { fn(); } catch (err) { if (window.console) console.error("[md] " + name + " failed", err); } };
    var h = document.getElementById("md-header"), f = document.getElementById("md-footer"), mn;
    step("defs", function () { var defs = document.createElement("div"); defs.innerHTML = MD.defs(); document.body.insertBefore(defs.firstChild, document.body.firstChild); });
    step("header", function () { if (h) h.outerHTML = headerHTML(); });
    step("footer", function () { if (f) f.outerHTML = footerHTML(); });
    step("mnav", function () {
      mn = document.createElement("aside"); mn.className = "drawer drawer--left drawer--dark"; mn.id = "mnav"; mn.setAttribute("role", "dialog"); mn.setAttribute("aria-modal", "true"); mn.setAttribute("aria-label", "Menu"); mn.innerHTML = mnavHTML();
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
        var d = e.target.closest("[data-drawer]");
        if (d) { var id = d.dataset.drawer; if (id === "bag") MD.openBag(); else { var tg = document.getElementById(id); if (tg) { MD.open(tg); d.setAttribute("aria-expanded", "true"); } } return; }
        if (e.target.closest("[data-close]") && openEl) MD.closeAll();
        if (e.target.closest("[data-search]")) openSearch();
        if (mn && openEl === mn && e.target.closest("#mnav a")) MD.closeAll();
        if (megaOpen && !e.target.closest(".hdr__nav")) closeMega();
      });
      /* leaving the phone layout: close the mobile menu so the overlay/scroll-lock never lingers */
      var wide = window.matchMedia("(min-width: 900px)");
      var onWide = function () { if (wide.matches && mn && openEl === mn) MD.closeAll(); };
      if (wide.addEventListener) wide.addEventListener("change", onWide); else if (wide.addListener) wide.addListener(onWide);
    });
    step("mega", function () {
      var mb = $("[data-mega]");
      if (mb) {
        var nav = mb.closest(".hdr__nav");
        mb.addEventListener("click", function () { megaOpen ? closeMega() : openMega(); });
        mb.parentNode.addEventListener("mouseenter", function () { clearTimeout(megaT); openMega(); });
        nav.addEventListener("mouseleave", function () { megaT = setTimeout(closeMega, 160); });
        $(".mega", nav).addEventListener("mouseenter", function () { clearTimeout(megaT); });
        nav.addEventListener("focusout", function (e) { if (!nav.contains(e.relatedTarget)) closeMega(); });
      }
    });
    step("scroll", function () { var hdr = $("#hdr"); var onS = function () { hdr.classList.toggle("is-scrolled", window.scrollY > 40); }; onS(); window.addEventListener("scroll", onS, { passive: true }); });
    step("announce", function () {
      var msgs = $$(".announce__msg"), idx = 0, timer;
      var show = function (n) { msgs[idx].classList.remove("is-on"); idx = (n + msgs.length) % msgs.length; msgs[idx].classList.add("is-on"); };
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var start = function () { if (!reduce) timer = setInterval(function () { show(idx + 1); }, 5000); };
      $(".announce__btn--prev").addEventListener("click", function () { clearInterval(timer); show(idx - 1); });
      $(".announce__btn--next").addEventListener("click", function () { clearInterval(timer); show(idx + 1); });
      var an = $(".announce"); an.addEventListener("mouseenter", function () { clearInterval(timer); }); an.addEventListener("mouseleave", function () { clearInterval(timer); start(); }); start();
    });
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
  MD.locationsHTML = function (variant) {
    return '<div class="loc-grid">' + C.locations.map(function (L) {
      var note = L.address || L.note || "Message us on WhatsApp to arrange a visit or pickup.";
      return '<article class="loc' + (variant === "ivory" ? " loc--ivory" : "") + ' rv"><h3>' + esc(L.name) + '</h3><a class="loc__tel" href="tel:+' + esc(L.wa) + '">' + esc(L.phone) + "</a><small>" + esc(note) + '</small><div class="loc__btns"><a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="' + MD.waLink(L, "Hello Maison Dorcin!") + '">' + ico("wa") + 'WhatsApp</a><a class="btn ' + (variant === "ivory" ? "btn--line" : "btn--ghost") + ' btn--sm" href="tel:+' + esc(L.wa) + '">' + ico("phone") + "Call</a></div></article>";
    }).join("") + "</div>";
  };
  MD.whenReady = function (fn) { if (MD._ready) fn(); else document.addEventListener("md:ready", fn); };
  document.addEventListener("md:ready", function () { MD._ready = true; });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
