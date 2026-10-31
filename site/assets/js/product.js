/* Maison Dorcin: product detail page */
(function () {
  "use strict";
  var MD = window.MD, $ = MD.$, ROOT = MD.ROOT, C = window.MD_CONFIG, esc = MD.esc;

  function noindex() {
    var m = document.querySelector('meta[name="robots"]');
    if (!m) { m = document.createElement("meta"); m.name = "robots"; document.head.appendChild(m); }
    m.content = "noindex";
  }
  function notFound(host) {
    host.innerHTML = '<div class="empty" style="margin:40px 0"><h1 class="h-md" style="margin-bottom:10px">Product not found</h1><p class="note">We could not find that item.</p><a class="btn btn--dark" href="shop.html">Shop all</a></div>';
    document.title = "Product not found | Maison Dorcin"; noindex();
    $("#crumb").textContent = "Not found";
  }
  function loadError(host) {
    host.innerHTML = '<div class="empty" style="margin:40px 0"><h1 class="h-md" style="margin-bottom:10px">Could not load this product</h1><p class="note">Check your connection and try again.</p><button class="btn btn--dark" type="button" data-retry>Retry</button></div>';
    var b = $("[data-retry]", host);
    if (b) b.addEventListener("click", function () { host.innerHTML = '<p class="note" style="padding:60px 0">Loading…</p>'; run(); });
  }

  /* Optional reviews: dormant unless config.showReviews is true AND this product has real reviews. */
  function reviewsHTML(p) {
    if (!MD.reviewsOn(p)) return "";
    return '<details><summary>Reviews (' + p.reviews.length + ')</summary><div class="acc__b">' + p.reviews.map(function (r) {
      return '<div class="review">' + (+r.rating ? MD.stars(+r.rating) : "") + "<b>" + esc(r.name || "") + "</b><p>" + esc(r.text || "") + "</p></div>";
    }).join("") + "</div></details>";
  }

  function render(p, host) {
    document.title = p.name + " | Maison Dorcin";
    var md = document.querySelector('meta[name="description"]'); if (md) md.content = p.description;
    $("#crumb").textContent = p.name;
    var sel = MD.defaults(p), touched = false;
    var eyebrow = p.texture !== "none" ? esc(MD.label(MD.TEXTURES, p.texture) + " · " + p.laceLabel) : '<span lang="ht">Pwodwi Bote</span> · Beauty';
    var ranged = p.options.some(function (o) { return o.values.length > 1; });
    var imgs = Array.isArray(p.images) ? p.images.filter(function (x) { return typeof x === "string" && x; }) : [];
    var multi = imgs.length >= 2;
    var mainHTML, thumbsHTML = "";
    if (imgs.length) {
      mainHTML = imgs.map(function (src, i) { return '<div class="' + (i === 0 ? "is-on" : "") + '" data-v="' + i + '"><img src="' + esc(ROOT + src) + '" alt="' + esc(p.name) + '"' + (i ? ' loading="lazy"' : "") + "></div>"; }).join("");
      if (multi) thumbsHTML = '<div class="gallery__thumbs" role="group" aria-label="Product images">' + imgs.map(function (src, i) { return '<button type="button" aria-label="Show image ' + (i + 1) + '" aria-pressed="' + (i === 0) + '" data-t="' + i + '"><img src="' + esc(ROOT + src) + '" alt=""></button>'; }).join("") + "</div>";
    } else {
      mainHTML = '<div class="is-on" data-v="0">' + MD.productMedia(p, "dark") + "</div>";   /* generated placeholder art: a single frame, no fake thumbnails */
    }
    var details = (p.details || []).map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("");
    host.innerHTML = '<div class="pdp"><div class="gallery' + (multi ? "" : " gallery--single") + '"><div class="gallery__main">' + mainHTML + "</div>" + thumbsHTML + "</div>" +
      '<div class="pdp__info"><p class="eyebrow" style="margin:0">' + eyebrow + '</p><h1>' + esc(p.name) + "</h1>" +
      (MD.reviewsOn(p) && p.rating ? '<div class="rating pdp__rate">' + MD.stars(p.rating) + "<span>" + esc(p.rating) + " (" + p.reviews.length + " reviews)</span></div>" : "") +
      '<p class="price-big" id="price"></p><p class="pdp__desc">' + esc(p.description) + '</p><div id="opts"></div>' +
      '<div class="buyrow"><div class="qty" role="group" aria-label="Quantity"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><input type="number" id="qty" min="1" max="99" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" data-q="1" aria-label="Increase quantity">+</button></div><button class="btn btn--dark" type="button" id="add">Add to order</button></div>' +
      '<p class="pdp__order">' + MD.ico("wa") + '<span>Order on WhatsApp · we confirm availability, then you pay — no online payment</span></p>' +
      '<a class="btn btn--wa btn--block" id="ask" target="_blank" rel="noopener" href="#">' + MD.ico("wa") + 'Ask about this on WhatsApp</a>' +
      '<ul class="pdp__perks"><li>' + MD.ico("truck") + 'Ships to the US and Haiti, confirmed on WhatsApp</li><li>' + MD.ico("store") + '<span>Wholesale available (<span lang="ht">An Gwo</span>)</span></li></ul>' +
      '<div class="acc"><details open><summary>Details</summary><div class="acc__b"><ul>' + details + '</ul></div></details>' +
      '<details><summary>Care</summary><div class="acc__b"><p>' + esc(p.care) + '</p></div></details>' +
      '<details><summary>Shipping &amp; pickup</summary><div class="acc__b"><p>We ship within the US and to Haiti, and you can arrange pickup at any of our four locations. Timing and shipping costs are confirmed with you on WhatsApp before you pay.</p></div></details>' +
      reviewsHTML(p) + "</div></div></div>";

    var priceEl = $("#price"), qty = $("#qty"), add = $("#add"), ask = $("#ask"), st = $("#sticky"), stBtn = $("#sticky-btn");
    var fromHTML = function (unit) { return (ranged && !touched ? "<small>From</small>" : "") + MD.money(unit); };
    var askLink = function () { return MD.waLink(MD.currentLoc(), "Hello Maison Dorcin! I have a question about: " + p.name + " (" + MD.optText(p, sel) + ")."); };
    var upd = function () {
      var unit = MD.price(p, sel), n = MD.clampQty(qty.value === "" ? 1 : qty.value);
      priceEl.innerHTML = fromHTML(unit);
      add.textContent = "Add to order · " + MD.money(unit * n);
      add.parentNode.classList.toggle("buyrow--long", add.textContent.length > 21);   /* very long totals get their own row instead of wrapping */
      $("#sticky-price").innerHTML = fromHTML(unit);
      ask.href = askLink();
    };
    /* typing: fix out-of-range/fractional values straight away, but let an emptied field stay empty until change/blur */
    var norm = function (final) {
      if (qty.value === "" && !final) return;
      var n = MD.clampQty(qty.value);
      if (String(n) !== qty.value) qty.value = n;
    };
    MD.optionsUI(p, $("#opts"), sel, function () { touched = true; upd(); }); upd();
    host.addEventListener("click", function (e) {
      var q = e.target.closest("[data-q]"); if (q) { qty.value = MD.clampQty(MD.clampQty(qty.value) + parseInt(q.dataset.q, 10)); upd(); }
      var t = e.target.closest("[data-t]");
      if (t) { Array.prototype.forEach.call(host.querySelectorAll("[data-t]"), function (b) { b.setAttribute("aria-pressed", b === t); }); Array.prototype.forEach.call(host.querySelectorAll(".gallery__main>div"), function (d) { d.classList.toggle("is-on", d.dataset.v === t.dataset.t); }); }
    });
    qty.addEventListener("input", function () { norm(false); upd(); });
    qty.addEventListener("change", function () { norm(true); upd(); });
    qty.addEventListener("blur", function () { norm(true); upd(); });
    /* the visitor's chosen location can change in another tab or in the order drawer */
    ask.addEventListener("click", function () { ask.href = askLink(); });
    window.addEventListener("storage", function () { ask.href = askLink(); });
    document.addEventListener("md:loc", function () { ask.href = askLink(); });
    var doAdd = function () { norm(true); MD.bag.add(p, Object.assign({}, sel), MD.clampQty(qty.value)); MD.openBag(); };
    add.addEventListener("click", doAdd); stBtn.addEventListener("click", doAdd);

    /* sticky add bar: only once the main Add button has scrolled ABOVE the viewport (never at the top) */
    var stick = function () {
      var r = add.getBoundingClientRect(), on = r.bottom <= 0;
      st.classList.toggle("is-on", on); document.body.classList.toggle("has-sticky", on);
    };
    window.addEventListener("scroll", stick, { passive: true });
    window.addEventListener("resize", stick, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(stick).observe(add);
    stick();

    var rel = MD.products.filter(function (x) { return x.id !== p.id && (x.texture === p.texture || x.category === p.category); }).slice(0, 4);
    if (rel.length) { $("#related").innerHTML = rel.map(MD.card).join(""); $("#related-wrap").hidden = false; }
  }

  function run() {
    var host = $("#pdp"), id = new URLSearchParams(location.search).get("id");
    MD.load().then(function () {
      var p = id ? MD.byId[id] : null;   /* byId has no prototype, so ?id=constructor / __proto__ is simply "not found" */
      if (!p) return notFound(host);
      render(p, host);
    }).catch(function (e) { console.warn(e); loadError(host); });
  }
  MD.whenReady(run);
})();
