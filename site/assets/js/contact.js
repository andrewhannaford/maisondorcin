/* Maison Dorcin: contact page */
(function () {
  "use strict";
  var MD = window.MD, C = window.MD_CONFIG, $ = MD.$;
  /* built from JS so it follows the selected language; runs at start and on every language change */
  function render() {
    $("#loc").innerHTML = MD.locationsHTML();
    var sel = $("#m-loc"), keep = sel.value;
    sel.innerHTML = C.locations.map(function (L) { return '<option value="' + MD.esc(L.key) + '">' + MD.esc(L.name) + " · " + MD.esc(L.phone) + "</option>"; }).join("");
    if (keep) sel.value = keep;
    $("#m-whole").href = MD.wholesaleLink(sel.value);
    $("#maps").href = C.mapsUrl; $("#maps").innerHTML = MD.ico("pin") + MD.th("contact.maps");
    var soc = C.socials, keys = ["facebook", "instagram", "tiktok"];
    $("#soc-side").innerHTML = keys.map(function (k) { return '<a href="' + MD.esc(soc[k].url) + '" target="_blank" rel="noopener" aria-label="' + MD.esc(soc[k].label) + ": " + MD.esc(soc[k].handle) + '">' + MD.ico(k) + "</a>"; }).join("");
    $("#soc-handles").textContent = "Facebook: " + soc.facebook.handle + " · Instagram: " + soc.instagram.handle + " · TikTok: " + soc.tiktok.handle;
    MD.reveal(document);
  }
  MD.whenReady(function () {
    render();
    var sel = $("#m-loc");
    sel.addEventListener("change", function () { $("#m-whole").href = MD.wholesaleLink(sel.value); });
    document.addEventListener("md:lang", render);
    $("#msg-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = $("#m-name").value.trim(), m = $("#m-msg").value.trim();
      var t = MD.t("wa.hello") + (n ? " " + MD.t("wa.contact_name", { name: n }) : "") + (m ? "\n\n" + m : "");
      MD.track("wa-hello/" + MD.locByKey(sel.value).key);
      window.open(MD.waLink(MD.locByKey(sel.value), t), "_blank", "noopener");
    });
  });
})();
