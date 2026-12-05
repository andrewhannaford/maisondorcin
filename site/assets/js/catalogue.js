/* Maison Dorcin: catalogue page (flyer lightbox). The grid itself is static HTML (data-i18n) so it works for crawlers. */
(function () {
  "use strict";
  var MD = window.MD, $ = MD.$, $$ = MD.$$;
  MD.whenReady(function () {
    var dlg = $("#lightbox"), img = $("#lb-img"), title = $("#lb-title"), dl = $("#lb-dl"), full = $("#lb-full"), closeBtn = $("[data-lbclose]", dlg);
    var opener = null, cur = null;
    closeBtn.innerHTML = MD.ico("close");

    function fill(card) {
      var h = $("h2", card), a = $("a[download]", card), im = $("img", card);
      var slug = card.getAttribute("data-slug");
      title.textContent = h.textContent;
      img.alt = im.alt;
      img.src = MD.ROOT + "assets/img/catalogue/" + slug + ".webp";
      dl.href = a.getAttribute("href"); dl.setAttribute("download", a.getAttribute("download"));
      full.href = MD.ROOT + "assets/img/catalogue/" + slug + ".webp";
    }
    function open(card, from) {
      cur = card; opener = from || document.activeElement; fill(card);
      MD.track("catalogue-view/" + card.getAttribute("data-slug"));
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      document.body.classList.add("no-scroll");
      var sc = $(".lightbox__scroll", dlg); if (sc) sc.scrollTop = 0;
      closeBtn.focus();
    }
    function done() {
      document.body.classList.remove("no-scroll"); cur = null;
      if (opener && document.contains(opener) && opener.focus) opener.focus();
      opener = null;
    }
    function close() { if (typeof dlg.close === "function") dlg.close(); else { dlg.removeAttribute("open"); done(); } }

    document.addEventListener("click", function (e) {
      var v = e.target.closest("[data-view]"), vi = e.target.closest("[data-view-img]"), dla = e.target.closest("a[download]");
      if (dla) { var fc = dla.closest(".flyer") || cur; if (fc) MD.track("catalogue-download/" + fc.getAttribute("data-slug")); }
      if (v) open(v.closest(".flyer"), v);
      else if (vi) open(vi.closest(".flyer"), $("[data-view]", vi.closest(".flyer")));
      else if (e.target.closest("[data-lbclose]")) close();
      else if (e.target === dlg) close();   /* click on the dimmed backdrop */
    });
    dlg.addEventListener("close", done);
    /* keep Tab / Shift+Tab inside the dialog (the page behind is inert anyway; this stops focus escaping to the browser UI) */
    dlg.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = $$("button, a[href]", dlg).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && dlg.hasAttribute("open") && typeof dlg.showModal !== "function") close(); });
    /* keep the lightbox title in step when the language changes while it is open */
    document.addEventListener("md:lang", function () { if (cur) { title.textContent = $("h2", cur).textContent; img.alt = $("img", cur).alt; } });
  });
})();
