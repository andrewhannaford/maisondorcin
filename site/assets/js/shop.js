/* Maison Dorcin: shop page (client-side filters, sort, URL sync) */
(function () {
  "use strict";
  var MD = window.MD, $ = MD.$, $$ = MD.$$, ROOT = MD.ROOT;
  var LENGTHS = []; for (var l = 12; l <= 30; l += 2) LENGTHS.push(l);   /* only lengths some product really has are shown */
  var GROUPS = [
    { id: "category", get label() { return MD.t("shop.g_category"); }, list: MD.CATS, get: function (p) { return [p.category]; } },
    { id: "texture", get label() { return MD.t("shop.g_texture"); }, list: MD.TEXTURES, get: function (p) { return Array.isArray(p.textures) && p.textures.length ? p.textures : [p.texture]; } },
    { id: "length", get label() { return MD.t("shop.g_length"); }, list: LENGTHS.map(function (n) { return { key: String(n), label: n + '"' }; }), get: function (p) { return (p.lengths || []).map(String); }, chips: true },
    { id: "lace", get label() { return MD.t("shop.g_lace"); }, list: MD.LACES, get: function (p) { return [p.lace]; } }
  ];
  var state = { category: [], texture: [], length: [], lace: [], sort: "featured", q: "" };

  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  /* URL params are untrusted: keep only values that exist in each group's list (case-insensitive), validate sort against SORT. */
  function parse() {
    var u = new URLSearchParams(location.search);
    GROUPS.forEach(function (g) {
      var ok = {}; g.list.forEach(function (o) { ok[o.key] = 1; });
      var out = [];
      (u.get(g.id) || "").toLowerCase().split(",").forEach(function (k) {
        k = k.trim();
        if (g.id === "category" && k === "wigs") { MD.WIGCATS.forEach(function (w) { if (out.indexOf(w) < 0) out.push(w); }); return; }   /* shortcut for all wig types */
        if (has(ok, k) && out.indexOf(k) < 0) out.push(k);
      });
      state[g.id] = out;
    });
    var so = u.get("sort"); state.sort = so && has(SORT, so) ? so : "featured";
    state.q = (u.get("q") || "").slice(0, 80);
  }
  function sync() {
    var u = new URLSearchParams();
    GROUPS.forEach(function (g) { if (state[g.id].length) u.set(g.id, state[g.id].join(",")); });
    if (state.sort !== "featured") u.set("sort", state.sort);
    if (state.q) u.set("q", state.q);
    var qs = u.toString(); history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
  }
  function match(p, skip) {
    for (var i = 0; i < GROUPS.length; i++) {
      var g = GROUPS[i]; if (g.id === skip || !state[g.id].length) continue;
      var v = g.get(p); if (!state[g.id].some(function (k) { return v.indexOf(k) > -1; })) return false;
    }
    if (state.q) { var h = (p.name + " " + MD.pf(p, "name") + " " + p.texture.replace("-", " ") + " " + MD.label(MD.TEXTURES, p.texture) + " " + p.category + " " + MD.label(MD.CATS, p.category) + " " + p.laceLabel + " " + MD.pf(p, "laceLabel") + " " + p.description + " " + MD.pf(p, "description")).toLowerCase(); if (state.q.toLowerCase().split(/\s+/).some(function (w) { return h.indexOf(w) < 0; })) return false; }
    return true;
  }
  var SORT = {
    featured: null,
    best: function (a, b) { return (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0); },
    "price-asc": function (a, b) { return MD.fromPrice(a) - MD.fromPrice(b); },
    "price-desc": function (a, b) { return MD.fromPrice(b) - MD.fromPrice(a); },
    "new": function (a, b) { return (b.badge === "New" ? 1 : 0) - (a.badge === "New" ? 1 : 0); }
  };

  function renderFilters(all) {
    $("#fgroups").innerHTML = GROUPS.map(function (g) {
      /* never offer a value no product has (and keep a selected one so it can be unticked) */
      var shown = g.list.filter(function (o) { return state[g.id].indexOf(o.key) > -1 || all.some(function (p) { return g.get(p).indexOf(o.key) > -1; }); });
      if (!shown.length) return "";
      var items = shown.map(function (o) {
        var n = all.filter(function (p) { return match(p, g.id) && g.get(p).indexOf(o.key) > -1; }).length;
        var chk = state[g.id].indexOf(o.key) > -1;
        if (g.chips) return '<label class="chip chip--sq"><input type="checkbox" data-g="' + g.id + '" value="' + o.key + '"' + (chk ? " checked" : "") + (n === 0 && !chk ? " disabled" : "") + "><span" + (n === 0 && !chk ? ' style="opacity:.4"' : "") + ">" + MD.esc(o.label) + "</span></label>";
        return '<label class="fcheck"><input type="checkbox" data-g="' + g.id + '" value="' + o.key + '"' + (chk ? " checked" : "") + '><i></i>' + MD.esc(o.label) + "<em>" + n + "</em></label>";
      }).join("");
      return '<div class="fgroup"><h3>' + MD.esc(g.label) + "</h3>" + (g.chips ? '<div class="chips">' + items + "</div>" : '<div class="fchecks">' + items + "</div>") + "</div>";
    }).join("") + '<button class="clear-pill clear-all" type="button" data-clear>' + MD.th("shop.clear_filters") + '</button>';
  }
  function render(all) {
    var res = all.filter(function (p) { return match(p); });
    if (SORT[state.sort]) res = res.slice().sort(SORT[state.sort]);
    $("#grid").innerHTML = res.map(MD.card).join("");
    $("#empty").hidden = res.length > 0; $("#grid").hidden = res.length === 0;
    var total = all.length, nAct = GROUPS.reduce(function (n, g) { return n + state[g.id].length; }, 0) + (state.q ? 1 : 0);
    $("#count").innerHTML = "<b>" + res.length + "</b>" + (res.length !== total ? " " + MD.th("shop.of", { total: total }) : "") + ' <span class="toolbar__unit">' + MD.th(res.length === 1 && res.length === total ? "shop.unit_one" : "shop.unit_other") + "</span>";
    $("#show-n").textContent = MD.t("shop.show", { n: res.length });
    $("#open-filters").innerHTML = MD.ico("filter") + MD.th("shop.filters") + (nAct ? " (" + nAct + ")" : "");
    // active tags
    var tags = [];
    GROUPS.forEach(function (g) { state[g.id].forEach(function (k) { tags.push('<span class="tag">' + MD.esc((MD.label(g.list, k))) + '<button type="button" data-rm="' + MD.esc(g.id + ":" + k) + '" aria-label="' + MD.th("shop.remove_filter", { name: MD.label(g.list, k) }) + '">×</button></span>'); }); });
    if (state.q) tags.push('<span class="tag">“' + MD.esc(state.q) + '”<button type="button" data-rm="q:" aria-label="' + MD.th("shop.clear_search") + '">×</button></span>');
    $("#active").innerHTML = tags.join("") + (tags.length > 1 ? '<button class="clear-pill" type="button" data-clear>' + MD.th("shop.clear_all") + '</button>' : "");
    // heading
    var allWigs = state.category.length === MD.WIGCATS.length && MD.WIGCATS.every(function (w) { return state.category.indexOf(w) > -1; });
    var named = state.texture.length === 1 && !state.category.length && !state.lace.length ? MD.label(MD.TEXTURES, state.texture[0]) :
      allWigs && !state.texture.length && !state.lace.length ? MD.t("cat.wigs") :
      state.category.length === 1 && !state.texture.length ? MD.label(MD.CATS, state.category[0]) :
      state.lace.length === 1 && !state.texture.length && !state.category.length ? MD.label(MD.LACES, state.lace[0]) : null;
    var t = named || (state.q ? MD.t("shop.search") : MD.t("shop.title_all"));
    $("#shop-title").textContent = t; document.title = named || state.q ? t + " | Maison Dorcin" : MD.t("meta.shop.title");
    renderFilters(all); sync(); MD.reveal(document);
  }

  MD.whenReady(function () {
    $$("[data-fclose]").forEach(function (b) { if (b.classList.contains("icon-btn")) b.innerHTML = MD.ico("close"); });
    var fl = $("#filters"), mq = window.matchMedia("(max-width: 899px)");
    var syncF = function () { if (mq.matches) { if (!fl.classList.contains("is-open")) MD.makeDrawer(fl); } else { if (MD.isOpen(fl)) MD.closeAll(); fl.classList.remove("is-open"); fl.removeAttribute("aria-hidden"); fl.removeAttribute("inert"); } };
    syncF(); (mq.addEventListener ? mq.addEventListener("change", syncF) : mq.addListener(syncF));
    MD.load().then(function (all) {
      parse(); $("#sort").value = state.sort; render(all);
      document.addEventListener("md:lang", function () { render(all); });
      $("#sort").addEventListener("change", function (e) { state.sort = e.target.value; render(all); });
      document.addEventListener("change", function (e) {
        var t = e.target; if (!t.dataset || !t.dataset.g) return;
        var arr = state[t.dataset.g], i = arr.indexOf(t.value);
        if (t.checked && i < 0) arr.push(t.value); else if (!t.checked && i > -1) arr.splice(i, 1);
        render(all);
        var back = $('[data-g="' + t.dataset.g + '"][value="' + t.value + '"]'); if (back) back.focus();
      });
      document.addEventListener("click", function (e) {
        var rm = e.target.closest("[data-rm]"), cl = e.target.closest("[data-clear]");
        if (rm) { var p = rm.dataset.rm.split(":"); if (p[0] === "q") state.q = ""; else if (Array.isArray(state[p[0]])) state[p[0]] = state[p[0]].filter(function (x) { return x !== p[1]; }); render(all); }
        if (cl) { GROUPS.forEach(function (g) { state[g.id] = []; }); state.q = ""; render(all); }
        if (e.target.closest("[data-fclose]")) MD.closeAll();
      });
    }).catch(function (e) {
      console.warn(e);
      $("#grid").innerHTML = '<div class="load-err"><p class="note">' + MD.th("err.load_text") + '</p><button class="btn btn--dark" type="button" data-retry>' + MD.th("err.retry") + '</button></div>';
      $("#count").textContent = "";
      var rb = $("#grid [data-retry]"); if (rb) rb.addEventListener("click", function () { location.reload(); });
    });
  });
})();
