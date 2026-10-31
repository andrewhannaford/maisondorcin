/* Maison Dorcin: generated placeholder product art.
   Gold-line hair-texture illustrations in arch frames (echoing the salon mirrors).
   Used whenever a product has no photos in its `images` field. */
(function () {
  var MD = (window.MD = window.MD || {});
  var ROOT = function () { return (document.body && document.body.dataset.root) || ""; };

  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var f = function (n) { return Math.round(n * 10) / 10; };

  /* wave chain using Q + T: smooth alternating S-curves */
  function waveLine(x, y0, y1, h, A, flip) {
    var s = flip ? -1 : 1, d = "M" + f(x) + " " + f(y0) + " Q" + f(x + A * s) + " " + f(y0 + h / 2) + " " + f(x) + " " + f(y0 + h), y = y0 + h;
    while (y < y1) { y += h; d += " T" + f(x) + " " + f(y); }
    return d;
  }
  function coilLine(x, y0, y1, h, r) {
    var d = "M" + f(x) + " " + f(y0), y = y0;
    while (y < y1) { y += h; d += " a" + r + " " + f(r * 0.85) + " 0 1 1 0 " + h; }
    return d;
  }

  var GEN = {
    "straight": function (R) {
      var out = [];
      for (var i = 0; i < 38; i++) { var x = 46 + i * 8.1 + R() * 2, j = (R() - 0.5) * 8;
        out.push({ d: "M" + f(x) + " 30 Q" + f(x + j * 1.6) + " 250 " + f(x + j) + " 450", w: 0.9 + R() * 0.7, o: 0.45 + R() * 0.55 }); }
      return out; },
    "body-wave": function (R) {
      var out = [], h = 74, n = 26;
      for (var i = 0; i < n; i++) { var x = 44 + i * 11.8, ph = (i * 13) % h;
        out.push({ d: waveLine(x, 30 - ph, 470, h, 22, i % 2), w: 0.9 + R() * 0.8, o: 0.5 + R() * 0.5 }); }
      return out; },
    "deep-wave": function (R) {
      var out = [], h = 46, n = 28;
      for (var i = 0; i < n; i++) { var x = 44 + i * 11, ph = (i * 9) % h;
        out.push({ d: waveLine(x, 30 - ph, 470, h, 21, 0), w: 1 + R() * 0.9, o: 0.5 + R() * 0.5 }); }
      return out; },
    "loose-wave": function (R) {
      var out = [], h = 118, n = 22;
      for (var i = 0; i < n; i++) { var x = 44 + i * 14, ph = (i * 17) % h;
        out.push({ d: waveLine(x, 20 - ph, 470, h, 30, i % 2), w: 0.9 + R() * 0.9, o: 0.5 + R() * 0.5 }); }
      return out; },
    "water-wave": function (R) {
      var out = [], h = 36, n = 36;
      for (var i = 0; i < n; i++) { var x = 44 + i * 8.6, ph = (i * 5.5) % h;
        out.push({ d: waveLine(x, 24 - ph, 470, h, 14, 0), w: 0.8 + R() * 0.7, o: 0.45 + R() * 0.55 }); }
      return out; },
    "kinky-curly": function (R) {
      var out = [], n = 13;
      for (var i = 0; i < n; i++) { var x = 58 + i * 23, ph = R() * 14;
        out.push({ d: coilLine(x, 30 - ph, 470, 15, 11), w: 1.4 + R() * 0.8, o: 0.55 + R() * 0.45 }); }
      return out; },
    "kinky-straight": function (R) {
      var out = [], h = 15, n = 34;
      for (var i = 0; i < n; i++) { var x = 46 + i * 9, ph = (i * 4) % h;
        out.push({ d: waveLine(x, 20 - ph, 470, h, 4.5, i % 2), w: 0.9 + R() * 0.6, o: 0.5 + R() * 0.5 }); }
      return out; }
  };

  var seedOf = function (s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
  var ARCH = "M50 430V210A150 150 0 0 1 350 210V430Z";

  MD.defs = function () {
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="mdGold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="500"><stop offset="0" stop-color="#b8893b"/><stop offset=".5" stop-color="#ecd08a"/><stop offset="1" stop-color="#a87a2f"/></linearGradient>' +
      '<linearGradient id="mdGoldDeep" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="500"><stop offset="0" stop-color="#7d5a1e"/><stop offset=".5" stop-color="#b8893b"/><stop offset="1" stop-color="#6e4d17"/></linearGradient>' +
      '<radialGradient id="mdBgDark" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#26201a"/><stop offset=".6" stop-color="#121110"/><stop offset="1" stop-color="#0b0b0b"/></radialGradient>' +
      '<radialGradient id="mdBgIvory" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#fbf7ee"/><stop offset="1" stop-color="#e8dec9"/></radialGradient>' +
      '<clipPath id="mdArch"><path d="' + ARCH + '"/></clipPath>' +
      '<clipPath id="mdBundle"><path d="M62 118H138V400Q100 440 62 400ZM162 100H238V410Q200 452 162 410ZM262 118H338V400Q300 440 262 400Z"/></clipPath>' +
      '<clipPath id="mdClosure"><rect x="82" y="110" width="236" height="250" rx="10"/></clipPath>' +
      '</defs></svg>';
  };

  function bottle(kind, stroke, fillBg) {
    var s = 'stroke="' + stroke + '" stroke-width="1.6" fill="' + fillBg + '"';
    var g = "";
    if (kind === "jar") {
      g = '<rect x="104" y="204" width="192" height="52" rx="10" ' + s + '/><rect x="96" y="256" width="208" height="150" rx="16" ' + s + '/>' +
          '<path d="M118 224H282M118 236H282" stroke="' + stroke + '" stroke-width="1" opacity=".6"/>' + '<rect x="130" y="290" width="140" height="84" rx="6" fill="none" stroke="' + stroke + '" stroke-width="1" opacity=".7"/>';
    } else if (kind === "dropper") {
      g = '<path d="M176 150a24 24 0 0 1 48 0v44h-48z" ' + s + '/><rect x="168" y="194" width="64" height="26" rx="4" ' + s + '/><path d="M170 220h60l22 30v156a16 16 0 0 1-16 16H164a16 16 0 0 1-16-16V250z" ' + s + '/>' +
          '<rect x="164" y="290" width="72" height="84" rx="6" fill="none" stroke="' + stroke + '" stroke-width="1" opacity=".7"/>';
    } else {
      g = '<path d="M172 128h66v14h-66zM200 142v36" ' + s + '/><path d="M238 128h36" stroke="' + stroke + '" stroke-width="1.6" fill="none"/><rect x="176" y="178" width="48" height="26" rx="4" ' + s + '/>' +
          '<path d="M180 204h40l30 28v176a16 16 0 0 1-16 16H166a16 16 0 0 1-16-16V232z" ' + s + '/>' + '<rect x="164" y="290" width="72" height="84" rx="6" fill="none" stroke="' + stroke + '" stroke-width="1" opacity=".7"/>';
    }
    return g;
  }

  /* variant: "dark" (default) | "ivory" (hover) | "detail" */
  var esc = function (x) { return MD.esc ? MD.esc(x) : String(x).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  MD.art = function (spec, variant, label) {
    variant = variant || "dark";
    var kind = spec.kind || "wig", tex = spec.texture || "straight";
    var ivory = variant === "ivory", detail = variant === "detail";
    var stroke = ivory ? "url(#mdGoldDeep)" : "url(#mdGold)";
    var R = rng(seedOf(tex + kind + variant));
    var gen = GEN[tex] || GEN["body-wave"];
    var bg = ivory ? "url(#mdBgIvory)" : "url(#mdBgDark)";
    var svg = '<svg class="art art--' + variant + '" viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(label || "Gold line illustration") + '">';
    svg += '<rect width="400" height="500" fill="' + bg + '"/>';
    var body = "";
    function lines(clip) {
      var l = gen(R), s = '<g' + (clip ? ' clip-path="url(#' + clip + ')"' : '') + ' fill="none" stroke="' + stroke + '" stroke-linecap="round">';
      l.forEach(function (p) { s += '<path d="' + p.d + '" stroke-width="' + f(p.w) + '" stroke-opacity="' + f(p.o) + '"/>'; });
      return s + '</g>';
    }
    if (kind === "jar" || kind === "dropper" || kind === "pump") {
      var tint = ivory ? "rgba(125,90,30,.06)" : "rgba(233,201,122,.05)";
      body += '<g clip-path="url(#mdArch)" opacity=".28">' + lines(null).replace('<g', '<g transform="rotate(8 200 250)"') + '</g>';
      body += bottle(kind, stroke, tint);
      body += '<image href="' + ROOT() + 'assets/img/emblem.webp" x="' + (kind === "dropper" ? 178 : kind === "jar" ? 176 : 178) + '" y="' + (kind === "jar" ? 298 : 298) + '" width="46" height="50" opacity="' + (ivory ? ".75" : ".9") + '" ' + (ivory ? 'style="filter:brightness(.55) saturate(1.1)"' : '') + '/>';
    } else if (detail) {
      body += lines(null);
    } else if (kind === "bundle") {
      body += lines("mdBundle");
      [[62, 138, 118], [162, 238, 100], [262, 338, 118]].forEach(function (b) {
        body += '<rect x="' + (b[0] - 3) + '" y="' + b[2] + '" width="' + (b[1] - b[0] + 6) + '" height="12" rx="3" fill="' + stroke + '"/>';
      });
    } else if (kind === "closure") {
      body += lines("mdClosure");
      body += '<rect x="82" y="110" width="236" height="250" rx="10" fill="none" stroke="' + stroke + '" stroke-width="1.4" stroke-dasharray="2 4"/>';
      body += '<path d="M200 110V190" stroke="' + (ivory ? "#f6f1e7" : "#0b0b0b") + '" stroke-width="3" opacity=".85"/>';
    } else {
      body += lines("mdArch");
    }
    svg += body;
    if (!detail) {
      svg += '<path d="' + ARCH + '" fill="none" stroke="' + stroke + '" stroke-width="1.6"/>';
      svg += '<path d="M62 430V212A138 138 0 0 1 338 212V430" fill="none" stroke="' + stroke + '" stroke-width=".7" opacity=".6"/>';
      svg += '<path d="M50 430H350" stroke="' + stroke + '" stroke-width="1.6"/>';
      svg += '<image href="' + ROOT() + 'assets/img/emblem.webp" x="176" y="440" width="48" height="52" opacity="' + (ivory ? ".8" : ".95") + '"' + (ivory ? ' style="filter:brightness(.55) saturate(1.1)"' : '') + '/>';
    }
    return svg + '</svg>';
  };

  /* Returns the product's art html: real photos if `images` is set, else generated art. */
  MD.productMedia = function (p, variant, extraClass) {
    variant = variant || "dark";
    if (p.images && p.images.length) {
      var idx = variant === "ivory" ? Math.min(1, p.images.length - 1) : variant === "detail" ? Math.min(2, p.images.length - 1) : 0;
      return '<img class="' + (extraClass || "") + '" src="' + esc(ROOT() + p.images[idx]) + '" alt="' + esc(p.name) + '" loading="lazy">';
    }
    return MD.art(p.art, variant, p.name + " (illustration)");
  };
})();
