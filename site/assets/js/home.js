/* Maison Dorcin: home page */
(function () {
  "use strict";
  var MD = window.MD, C = window.MD_CONFIG, $ = MD.$, ROOT = MD.ROOT;
  MD.whenReady(function () {
    var grid = $("#tex-grid");
    grid.innerHTML = MD.TEXTURES.map(function (t) {
      return '<a class="tex-tile rv" href="' + MD.esc(ROOT + "shop.html?texture=" + encodeURIComponent(t.key)) + '"><div class="arch">' + MD.art({ kind: "wig", texture: t.key }, "dark", t.label + " texture illustration") + '</div><div class="tex-tile__cap"><b>' + t.label + "</b><span>Shop</span></div></a>";
    }).join("") + '<a class="tex-tile tex-tile--all rv" href="' + ROOT + 'shop.html"><div class="arch"><img src="' + ROOT + 'assets/img/emblem.webp" alt="" width="70" style="width:70px;height:auto"><b>Shop all</b><span class="kreyol" style="font-size:11px">Natural hair &amp; beauty</span></div></a>';

    /* Customer quotes are dormant: nothing is rendered unless config.showReviews is true AND testimonials has real entries. */
    var tm = Array.isArray(C.testimonials) ? C.testimonials.filter(function (t) { return t && t.quote; }) : [];
    if (C.showReviews && tm.length) {
      var sec = document.createElement("section"); sec.className = "section ivory"; sec.id = "reviews";
      sec.innerHTML = '<div class="wrap"><div class="sec-head center rv"><p class="eyebrow">Kind words</p><h2 class="h-lg">What customers say</h2><div class="orn orn--center"><i></i></div></div><div class="quote-grid">' +
        tm.map(function (t) { return '<figure class="quote rv" style="margin:0"><p>' + MD.esc(t.quote) + "</p><cite>" + MD.esc(t.name || "") + (t.city ? ", " + MD.esc(t.city) : "") + "</cite></figure>"; }).join("") + "</div></div>";
      var vis = document.getElementById("visit"); if (vis && vis.parentNode) vis.parentNode.insertBefore(sec, vis);
    }
    $("#loc").innerHTML = MD.locationsHTML();

    var ny = C.locations[0], hi = C.locations[1];
    $("#whole-btns").innerHTML = '<a class="btn btn--gold" target="_blank" rel="noopener" href="' + MD.wholesaleLink(ny.key) + '">' + MD.ico("wa") + "Wholesale · New York</a>" +
      '<a class="btn btn--ghost" target="_blank" rel="noopener" href="' + MD.wholesaleLink(hi.key) + '">' + MD.ico("wa") + "Wholesale · Hinche</a>";

    var soc = C.socials, keys = ["facebook", "instagram", "tiktok"];
    $("#soc-strip").innerHTML = keys.map(function (k) { return '<a href="' + MD.esc(soc[k].url) + '" target="_blank" rel="noopener" aria-label="' + MD.esc(soc[k].label) + ": " + MD.esc(soc[k].handle) + '" style="color:var(--gold-deep);border-color:var(--gold-1)">' + MD.ico(k) + "</a>"; }).join("");
    $("#soc-handles").textContent = "Facebook: " + soc.facebook.handle + "  ·  Instagram: " + soc.instagram.handle + "  ·  TikTok: " + soc.tiktok.handle;

    MD.load().then(function (ps) {
      var best = ps.filter(function (p) { return p.bestseller; }).slice(0, 6);
      $("#best").innerHTML = best.map(function (p) { return MD.card(p); }).join("");
      MD.reveal(document);
    }).catch(function (e) {
      console.warn(e);
      $("#best").innerHTML = '<p class="note best__err">Best sellers could not load right now. <a href="' + MD.esc(ROOT + "shop.html") + '">Browse the shop</a> or refresh the page.</p>';
    });
    MD.reveal(document);
  });
})();
