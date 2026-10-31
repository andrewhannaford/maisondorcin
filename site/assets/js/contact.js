/* Maison Dorcin: contact page */
(function () {
  "use strict";
  var MD = window.MD, C = window.MD_CONFIG, $ = MD.$;
  MD.whenReady(function () {
    $("#loc").innerHTML = MD.locationsHTML();
    var sel = $("#m-loc");
    sel.innerHTML = C.locations.map(function (L) { return '<option value="' + MD.esc(L.key) + '">' + MD.esc(L.name) + " · " + MD.esc(L.phone) + "</option>"; }).join("");
    var who = $("#m-whole"), upd = function () { who.href = MD.wholesaleLink(sel.value); };
    sel.addEventListener("change", upd); upd();
    $("#maps").href = C.mapsUrl; $("#maps").innerHTML = MD.ico("pin") + "Open in Maps";
    var soc = C.socials, keys = ["facebook", "instagram", "tiktok"];
    $("#soc-side").innerHTML = keys.map(function (k) { return '<a href="' + MD.esc(soc[k].url) + '" target="_blank" rel="noopener" aria-label="' + MD.esc(soc[k].label) + ": " + MD.esc(soc[k].handle) + '">' + MD.ico(k) + "</a>"; }).join("");
    $("#soc-handles").textContent = "Facebook: " + soc.facebook.handle + " · Instagram: " + soc.instagram.handle + " · TikTok: " + soc.tiktok.handle;
    $("#msg-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = $("#m-name").value.trim(), m = $("#m-msg").value.trim();
      var t = "Hello Maison Dorcin!" + (n ? " My name is " + n + "." : "") + (m ? "\n\n" + m : "");
      window.open(MD.waLink(MD.locByKey(sel.value), t), "_blank", "noopener");
    });
    MD.reveal(document);
  });
})();
