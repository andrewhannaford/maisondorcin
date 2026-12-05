/* Maison Dorcin: home page */
(function () {
  "use strict";
  var MD = window.MD, C = window.MD_CONFIG, $ = MD.$, ROOT = MD.ROOT, esc = MD.esc;
  var products = null;
  /* the five product lines (photos come from assets/img/products/) */
  var COLLECTIONS = [{ cat: "lace-front-wigs", img: "lace-body-wave" }, { cat: "bob-wigs", img: "bob-blue" }, { cat: "pixie-wigs", img: "pixie-13x4" }, { cat: "bundles", img: "bundle-body-wave" }, { cat: "closures", img: "collection-closures" }];

  function renderBest() {
    if (!products) return;
    var best = products.filter(function (p) { return p.bestseller; }).slice(0, 6);
    $("#best").innerHTML = best.map(function (p) { return MD.card(p); }).join("");
    MD.reveal(document);
  }
  /* everything on this page that JS builds; runs once at start and again whenever the language changes */
  function render() {
    var cg = $("#coll-grid");
    cg.innerHTML = COLLECTIONS.map(function (c) {
      return '<a class="coll rv" href="' + esc(ROOT + "shop.html?category=" + encodeURIComponent(c.cat)) + '"><div class="arch"><img src="' + esc(ROOT + "assets/img/products/" + c.img + ".webp") + '" alt="" width="320" height="400" loading="lazy"></div><div class="tex-tile__cap"><b>' + MD.th("cat." + c.cat) + "</b><span>" + MD.th("home.tile_shop") + "</span></div></a>";
    }).join("");
    var grid = $("#tex-grid");
    grid.innerHTML = MD.TEXTURES.map(function (t) {
      return '<a class="tex-tile rv" href="' + esc(ROOT + "shop.html?texture=" + encodeURIComponent(t.key)) + '"><div class="arch"><img src="' + esc(ROOT + t.img) + '" alt="" width="320" height="400" loading="lazy"></div><div class="tex-tile__cap"><b>' + esc(t.label) + "</b><span>" + MD.th("home.tile_shop") + "</span></div></a>";
    }).join("") + '<a class="tex-tile tex-tile--all rv" href="' + ROOT + 'shop.html"><div class="arch"><span class="tex-tile__disc"><img src="' + ROOT + 'assets/img/emblem.webp" alt="" width="52" height="55"></span><b>' + MD.th("nav.shop_all") + '</b><span class="kreyol" style="font-size:11px">' + MD.th("home.tile_all_sub") + '</span></div></a>';

    /* Customer quotes are dormant: nothing is rendered unless config.showReviews is true AND testimonials has real entries. */
    var old = $("#reviews"); if (old) old.remove();
    var tm = Array.isArray(C.testimonials) ? C.testimonials.filter(function (t) { return t && t.quote; }) : [];
    if (C.showReviews && tm.length) {
      var sec = document.createElement("section"); sec.className = "section ivory"; sec.id = "reviews";
      sec.innerHTML = '<div class="wrap"><div class="sec-head center rv"><p class="eyebrow">' + MD.th("home.reviews_eyebrow") + '</p><h2 class="h-lg">' + MD.th("home.reviews_title") + '</h2><div class="orn orn--center"><i></i></div></div><div class="quote-grid">' +
        tm.map(function (t) { return '<figure class="quote rv" style="margin:0"><p>' + esc(t.quote) + "</p><cite>" + esc(t.name || "") + (t.city ? ", " + esc(t.city) : "") + "</cite></figure>"; }).join("") + "</div></div>";
      var vis = document.getElementById("visit"); if (vis && vis.parentNode) vis.parentNode.insertBefore(sec, vis);
    }
    $("#loc").innerHTML = MD.locationsHTML();

    var ny = C.locations[0], hi = C.locations[1];
    var hw = $("#hero-wa"); if (hw) hw.href = MD.waLink(ny, MD.t("wa.hello"));   /* "Order on WhatsApp" in the hero opens New York with the hello text */
    $("#whole-btns").innerHTML = '<a class="btn btn--dark" data-wholesale target="_blank" rel="noopener" href="' + MD.wholesaleLink(ny.key) + '">' + MD.ico("wa") + MD.th("home.whole_btn", { loc: ny.name }) + "</a>" +
      '<a class="btn btn--line" data-wholesale target="_blank" rel="noopener" href="' + MD.wholesaleLink(hi.key) + '">' + MD.ico("wa") + MD.th("home.whole_btn", { loc: hi.name }) + "</a>";

    var soc = C.socials, keys = ["facebook", "instagram", "tiktok"];
    $("#soc-strip").innerHTML = keys.map(function (k) { return '<a href="' + esc(soc[k].url) + '" target="_blank" rel="noopener" aria-label="' + esc(soc[k].label) + ": " + esc(soc[k].handle) + '" style="color:var(--gold-deep);border-color:var(--gold-1)">' + MD.ico(k) + "</a>"; }).join("");
    $("#soc-handles").textContent = "Facebook: " + soc.facebook.handle + "  ·  Instagram: " + soc.instagram.handle + "  ·  TikTok: " + soc.tiktok.handle;
    if (MD.loadFailed) bestError(); else renderBest();
    MD.reveal(document);
  }
  function bestError() {
    $("#best").innerHTML = '<p class="note best__err">' + MD.th("home.best_error") + ' <a href="' + esc(ROOT + "shop.html") + '">' + MD.th("home.best_browse") + "</a> " + MD.th("home.best_refresh") + "</p>";
  }
  MD.whenReady(function () {
    render();
    MD.load().then(function (ps) { products = ps; renderBest(); }).catch(function (e) { console.warn(e); bestError(); });
    document.addEventListener("md:lang", render);
  });
})();
