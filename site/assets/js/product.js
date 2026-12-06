/* Maison Dorcin: product detail page */
(function () {
  "use strict";
  var MD = window.MD, $ = MD.$, ROOT = MD.ROOT, C = window.MD_CONFIG, esc = MD.esc;
  var view = null;       /* {p, sel, qty, touched}: kept so a language change re-renders without losing the visitor's choices */
  var unbinders = [];    /* window/document listeners of the current render, removed before the next one */

  function noindex() {
    var m = document.querySelector('meta[name="robots"]');
    if (!m) { m = document.createElement("meta"); m.name = "robots"; document.head.appendChild(m); }
    m.content = "noindex";
  }
  function bind(target, evt, fn, opts) { target.addEventListener(evt, fn, opts); unbinders.push(function () { target.removeEventListener(evt, fn, opts); }); }
  function unbindAll() { unbinders.forEach(function (u) { u(); }); unbinders = []; }

  function notFound(host) {
    unbindAll(); view = null;
    host.innerHTML = '<div class="empty" style="margin:40px 0"><h1 class="h-md" style="margin-bottom:10px">' + MD.th("pdp.nf_title") + '</h1><p class="note">' + MD.th("pdp.nf_text") + '</p><a class="btn btn--dark" href="' + MD.url("shop") + '">' + MD.th("nav.shop_all") + '</a></div>';
    document.title = MD.t("pdp.nf_doc"); noindex();
    $("#crumb").textContent = MD.t("pdp.nf_crumb");
  }
  function loadError(host) {
    unbindAll(); view = null;
    host.innerHTML = '<div class="empty" style="margin:40px 0"><h1 class="h-md" style="margin-bottom:10px">' + MD.th("pdp.err_title") + '</h1><p class="note">' + MD.th("err.connection") + '</p><button class="btn btn--dark" type="button" data-retry>' + MD.th("err.retry") + '</button></div>';
    var b = $("[data-retry]", host);
    if (b) b.addEventListener("click", function () { host.innerHTML = '<p class="note" style="padding:60px 0">' + MD.th("common.loading") + '</p>'; run(); });
  }

  /* Optional reviews: dormant unless config.showReviews is true AND this product has real reviews. */
  function reviewsHTML(p) {
    if (!MD.reviewsOn(p)) return "";
    return '<details><summary>' + MD.th("pdp.reviews", { n: p.reviews.length }) + '</summary><div class="acc__b">' + p.reviews.map(function (r) {
      return '<div class="review">' + (+r.rating ? MD.stars(+r.rating) : "") + "<b>" + esc(r.name || "") + "</b><p>" + esc(r.text || "") + "</p></div>";
    }).join("") + "</div></details>";
  }

  /* product id: /p/<id>.html (and /fr/p/, /ht/p/); the legacy product.html?id=<id> address is forwarded to it */
  function pageId() { return MD.pageId || new URLSearchParams(location.search).get("id"); }

  function render(p, host, keep) {
    unbindAll();
    var oldImg = host.querySelector(".gallery__main .is-on img");   /* the photo tools/build.py wrote into the page: kept as is so hydrating does not flash */
    var nm = MD.pf(p, "name");
    document.title = nm + " | Maison Dorcin";
    var md = document.querySelector('meta[name="description"]'); if (md) md.content = MD.pf(p, "description");
    $("#crumb").textContent = nm;
    var sel = keep ? keep.sel : MD.defaults(p), touched = keep ? keep.touched : false;
    view = { p: p, sel: sel, get touched() { return touched; }, qty: keep ? keep.qty : "1" };
    var beauty = MD.t("pdp.beauty_suffix");
    var eyebrow = p.category !== "beauty" ? esc((p.showCategory ? [] : p.texture !== "none" && !(Array.isArray(p.textures) && p.textures.length > 1) ? [MD.label(MD.TEXTURES, p.texture)] : []).concat(MD.pf(p, "laceLabel")).join(" · ")) : '<span lang="ht">Pwodwi Bote</span>' + (beauty ? " · " + esc(beauty) : "");
    var ranged = p.options.some(function (o) { return o.values.length > 1; });
    var imgs = Array.isArray(p.images) ? p.images.filter(function (x) { return typeof x === "string" && x; }) : [];
    var multi = imgs.length >= 2;
    var mainHTML, thumbsHTML = "", start = 0;
    if (imgs.length) {
      start = p.leadImage && !touched ? 0 : Math.max(0, MD.imgIndex(p, sel)); if (start >= imgs.length) start = 0;
      /* only the first shown photo loads right away; the others get their src when selected, or after the page has loaded and gone idle (see loadGallery) */
      var srcAttr = function (src, i) { return (i === start ? "src" : "data-src") + '="' + esc(ROOT + src) + '"'; };
      mainHTML = imgs.map(function (src, i) { return '<div class="' + (i === start ? "is-on" : "") + '" data-v="' + i + '"><img ' + srcAttr(src, i) + ' alt="' + esc(nm) + '" width="320" height="400"></div>'; }).join("");
      if (multi) thumbsHTML = '<div class="gallery__thumbs" role="group" aria-label="' + MD.th("pdp.images") + '">' + imgs.map(function (src, i) { return '<button type="button" aria-label="' + MD.th("pdp.show_image", { n: i + 1 }) + '" aria-pressed="' + (i === start) + '" data-t="' + i + '"><img ' + srcAttr(src, i) + ' alt="" width="68" height="85"></button>'; }).join("") + "</div>";
    } else {
      mainHTML = '<div class="is-on" data-v="0">' + MD.productMedia(p, "light") + "</div>";   /* generated placeholder art: a single frame, no fake thumbnails */
    }
    var details = (MD.pf(p, "details") || []).map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("");
    var perkWhole = esc(MD.t("pdp.perk_whole")).replace("An Gwo", '<span lang="ht">An Gwo</span>');
    var addLabel = MD.t("pdp.add");
    host.innerHTML = '<div class="pdp"><div class="gallery' + (multi ? "" : " gallery--single") + '"><div class="gallery__main">' + mainHTML + "</div>" + thumbsHTML + "</div>" +
      '<div class="pdp__info"><p class="eyebrow" style="margin:0">' + eyebrow + '</p><h1>' + esc(nm) + "</h1>" +
      (MD.reviewsOn(p) && p.rating ? '<div class="rating pdp__rate">' + MD.stars(p.rating) + "<span>" + esc(MD.t("pdp.rating", { r: p.rating, n: p.reviews.length })) + "</span></div>" : "") +
      '<p class="price-big" id="price"></p><p class="pdp__desc">' + esc(MD.pf(p, "description")) + '</p>' + (MD.pf(p, "explain") ? '<p class="pdp__explain">' + esc(MD.pf(p, "explain")) + '</p>' : "") + '<div id="opts"></div>' +
      '<div class="buyrow"><div class="qty" role="group" aria-label="' + MD.th("common.quantity") + '"><button type="button" data-q="-1" aria-label="' + MD.th("common.qty_dec") + '">−</button><input type="number" id="qty" min="1" max="99" value="' + esc(view.qty) + '" inputmode="numeric" aria-label="' + MD.th("common.quantity") + '"><button type="button" data-q="1" aria-label="' + MD.th("common.qty_inc") + '">+</button></div><button class="btn btn--dark" type="button" id="add">' + esc(addLabel) + '</button></div>' +
      '<p class="pdp__order">' + MD.ico("wa") + '<span>' + MD.th("pdp.order_note") + '</span></p>' +
      '<a class="btn btn--wa btn--block" id="ask" target="_blank" rel="noopener" href="#">' + MD.ico("wa") + MD.th("pdp.ask") + '</a>' +
      '<ul class="pdp__perks"><li>' + MD.ico("truck") + MD.th("pdp.perk_ship") + '</li><li>' + MD.ico("store") + '<span>' + perkWhole + '</span></li></ul>' +
      '<div class="acc"><details open><summary>' + MD.th("pdp.details") + '</summary><div class="acc__b"><ul>' + details + '</ul></div></details>' +
      '<details><summary>' + MD.th("pdp.care") + '</summary><div class="acc__b"><p>' + esc(MD.pf(p, "care")) + '</p></div></details>' +
      '<details><summary>' + MD.th("pdp.shipping") + '</summary><div class="acc__b"><p>' + MD.th("pdp.shipping_text") + '</p></div></details>' +
      reviewsHTML(p) + "</div></div></div>";

    if (oldImg) { var newImg = host.querySelector(".gallery__main .is-on img"); if (newImg && newImg.getAttribute("src") === oldImg.getAttribute("src")) newImg.replaceWith(oldImg); }
    var priceEl = $("#price"), qty = $("#qty"), add = $("#add"), ask = $("#ask"), st = $("#sticky"), stBtn = $("#sticky-btn");
    var fromHTML = function (unit) { return (ranged && !touched ? "<small>" + MD.th("card.from") + "</small>" : "") + MD.money(unit); };
    var askLink = function () { return MD.waLink(MD.currentLoc(), MD.noEmptyOpts(MD.t("wa.ask", { name: nm, opts: MD.optText(p, sel) })) + "\n" + MD.productUrl(p)); };
    /* choosing a colour / texture that carries its own photo switches the main image (and the thumbnail highlight) */
    var loadImg = function (ix) {   /* give the photo (main + thumbnail) its src; the browser fetches it now */
      Array.prototype.forEach.call(host.querySelectorAll('[data-v="' + ix + '"] img[data-src],[data-t="' + ix + '"] img[data-src]'), function (im) { im.src = im.getAttribute("data-src"); im.removeAttribute("data-src"); });
    };
    var loadGallery = function () { Array.prototype.forEach.call(host.querySelectorAll(".gallery img[data-src]"), function (im) { im.src = im.getAttribute("data-src"); im.removeAttribute("data-src"); }); };
    /* desktop only: never show a photo larger than ~1.3x its own pixel width (the low-resolution flyer crops would look soft) */
    var capMain = function (ix) {
      var main = host.querySelector(".gallery__main"), im = host.querySelector('.gallery__main [data-v="' + ix + '"] img');
      if (!main || !im) return;
      var set = function () { if (im.naturalWidth) main.style.setProperty("--gcap", Math.round(im.naturalWidth * 1.3) + "px"); };
      if (im.complete && im.naturalWidth) set(); else im.addEventListener("load", set, { once: true });
    };
    var showImg = function (ix) {
      loadImg(ix); capMain(ix);
      Array.prototype.forEach.call(host.querySelectorAll("[data-t]"), function (b) { b.setAttribute("aria-pressed", b.dataset.t === String(ix)); });
      Array.prototype.forEach.call(host.querySelectorAll(".gallery__main>div"), function (d) { d.classList.toggle("is-on", d.dataset.v === String(ix)); });
    };
    var upd = function () {
      var unit = MD.price(p, sel), n = MD.clampQty(qty.value === "" ? 1 : qty.value);
      view.qty = qty.value;
      priceEl.innerHTML = fromHTML(unit);
      add.textContent = MD.t("pdp.add_total", { total: MD.money(unit * n) });
      add.parentNode.classList.toggle("buyrow--long", add.textContent.length > addLabel.length + 9);   /* very long totals get their own row instead of wrapping */
      $("#sticky-price").innerHTML = fromHTML(unit);
      ask.href = askLink();
    };
    /* typing: fix out-of-range/fractional values straight away, but let an emptied field stay empty until change/blur */
    var norm = function (final) {
      if (qty.value === "" && !final) return;
      var n = MD.clampQty(qty.value);
      if (String(n) !== qty.value) qty.value = n;
    };
    MD.optionsUI(p, $("#opts"), sel, function () { touched = true; upd(); var ix = MD.imgIndex(p, sel); if (ix > -1 && imgs.length) showImg(ix); }); upd();
    host.onclick = function (e) {
      var q = e.target.closest("[data-q]"); if (q) { qty.value = MD.clampQty(MD.clampQty(qty.value) + parseInt(q.dataset.q, 10)); upd(); }
      var t = e.target.closest("[data-t]");
      if (t) showImg(t.dataset.t);
    };
    qty.addEventListener("input", function () { norm(false); upd(); });
    qty.addEventListener("change", function () { norm(true); upd(); });
    qty.addEventListener("blur", function () { norm(true); upd(); });
    /* the visitor's chosen location can change in another tab or in the order drawer */
    ask.addEventListener("click", function () { ask.href = askLink(); });
    bind(window, "storage", function () { ask.href = askLink(); });
    bind(document, "md:loc", function () { ask.href = askLink(); });
    var doAdd = function () { norm(true); MD.bag.add(p, Object.assign({}, sel), MD.clampQty(qty.value)); MD.openBag(); };
    add.addEventListener("click", doAdd); stBtn.onclick = doAdd;

    /* sticky add bar: only once the main Add button has scrolled ABOVE the viewport (never at the top) */
    var stick = function () {
      var r = add.getBoundingClientRect(), on = r.bottom <= 0;
      st.classList.toggle("is-on", on); document.body.classList.toggle("has-sticky", on);
    };
    bind(window, "scroll", stick, { passive: true });
    bind(window, "resize", stick, { passive: true });
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(stick); io.observe(add); unbinders.push(function () { io.disconnect(); }); }
    stick();

    if (imgs.length) {
      capMain(start);
      var later = function () { if (document.contains(host)) loadGallery(); };
      var idle = function () { if ("requestIdleCallback" in window) requestIdleCallback(later, { timeout: 3000 }); else setTimeout(later, 1500); };
      if (document.readyState === "complete") idle(); else window.addEventListener("load", idle, { once: true });
    }
    var rel = MD.products.filter(function (x) { return x.id !== p.id && (x.category === p.category || (p.texture !== "none" && x.texture === p.texture)); })
      .sort(function (a, b) { return (b.category === p.category) - (a.category === p.category); }).slice(0, 4);
    if (rel.length) { $("#related").innerHTML = rel.map(MD.card).join(""); $("#related-wrap").hidden = false; }
  }

  function run() {
    var host = $("#pdp"), id = pageId();
    MD.load().then(function () {
      var p = id ? MD.byId[id] : null;   /* byId has no prototype, so ?id=constructor / __proto__ is simply "not found" */
      if (!p) return notFound(host);
      if (MD.page === "product") {   /* legacy product.html?id=x[&lang=y]: forward to /<lang>/p/x.html, other parameters kept */
        var u = new URLSearchParams(location.search); u.delete("id"); u.delete("lang");
        location.replace(MD.url("p/" + p.id, u.toString(), MD.lang) + location.hash);
        return;
      }
      render(p, host);
    }).catch(function (e) { console.warn(e); loadError(host); });
  }
  MD.whenReady(function () {
    run();
    document.addEventListener("md:lang", function () {
      var host = $("#pdp");
      if (view) render(view.p, host, { sel: view.sel, touched: view.touched, qty: view.qty });
      else if (MD.byId) { var p = MD.byId[pageId()]; if (!p) notFound(host); }
    });
  });
})();
