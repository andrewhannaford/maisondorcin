/* Maison Dorcin: language support (English / Français / Kreyòl ayisyen).
   - Dictionaries live in assets/i18n/{en,fr,ht}.json (English is the source; missing keys fall back to English).
   - Static HTML keeps its English text (for crawlers) and carries data-i18n* attributes; this file swaps them in place.
   - JS-rendered strings use MD.t(key, vars).
   Choice order: ?lang=xx (then saved) > saved choice (localStorage md_lang_v1) > browser language > English. */
(function () {
  "use strict";
  var MD = (window.MD = window.MD || {});
  var LANGS = ["en", "fr", "ht"], KEY = "md_lang_v1", VER = "5";
  var ROOT = (document.body && document.body.dataset.root) || "";
  var dicts = {}, cur = "en";
  MD.LANGS = LANGS;

  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  function norm(c) { var m = /^(en|fr|ht)(?:[-_]|$)/i.exec(String(c || "").trim()); return m ? m[1].toLowerCase() : null; }

  /* nested dictionary -> flat "a.b.c" keys; arrays are kept whole (announcements) */
  function flatten(o, pre, out) {
    Object.keys(o).forEach(function (k) {
      if (k === "_meta") return;
      var v = o[k], key = pre ? pre + "." + k : k;
      if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out); else out[key] = v;
    });
    return out;
  }

  function detect() {
    var q = null, saved = null, i;
    try { q = norm(new URLSearchParams(location.search).get("lang")); } catch (e) { /* ignore */ }
    if (q) { try { localStorage.setItem(KEY, q); } catch (e) { /* ignore */ } return q; }
    try { saved = norm(localStorage.getItem(KEY)); } catch (e) { /* ignore */ }
    if (saved) return saved;
    var prefs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (i = 0; i < prefs.length; i++) { var n = norm(prefs[i]); if (n) return n; }
    return "en";
  }

  function load(code) {
    if (dicts[code]) return Promise.resolve(dicts[code]);
    return fetch(ROOT + "assets/i18n/" + code + ".json?v=" + VER).then(function (r) { if (!r.ok) throw new Error("i18n " + code + " " + r.status); return r.json(); })
      .then(function (d) { dicts[code] = flatten(d, "", {}); return dicts[code]; })
      .catch(function (e) { if (window.console) console.warn(e); dicts[code] = dicts[code] || {}; return dicts[code]; });
  }

  function raw(key) {
    var d = dicts[cur];
    if (d && has(d, key)) return d[key];
    d = dicts.en;
    if (d && has(d, key)) return d[key];
    return undefined;
  }
  /* MD.t("key", {n: 2, name: "x"}): {name} placeholders; with a numeric `n`, key_one / key_other are preferred */
  MD.t = function (key, vars) {
    var v;
    if (vars && typeof vars.n === "number") {
      var one = cur === "fr" ? (vars.n >= 0 && vars.n < 2) : vars.n === 1;
      v = raw(key + (one ? "_one" : "_other"));
    }
    if (v === undefined) v = raw(key);
    if (v === undefined || typeof v !== "string") return v === undefined ? key : String(v);
    return vars ? v.replace(/\{(\w+)\}/g, function (m, k) { return has(vars, k) ? vars[k] : m; }) : v;
  };
  /* like t() but returns null when the key does not exist in any language */
  MD.tx = function (key, vars) { return raw(key) === undefined && raw(key + "_other") === undefined ? null : MD.t(key, vars); };
  MD.tl = function (key) { var v = raw(key); return Array.isArray(v) ? v : []; };
  /* html-escaped t() for building markup strings */
  MD.th = function (key, vars) { return MD.esc ? MD.esc(MD.t(key, vars)) : MD.t(key, vars); };

  /* swap every data-i18n* element under root */
  MD.applyStatic = function (root) {
    root = root || document;
    var all = root.querySelectorAll("[data-i18n],[data-i18n-html],[data-i18n-attr]");
    Array.prototype.forEach.call(all, function (el) {
      var k = el.getAttribute("data-i18n"), h = el.getAttribute("data-i18n-html"), a = el.getAttribute("data-i18n-attr");
      if (k) el.textContent = MD.t(k);
      if (h) el.innerHTML = MD.t(h);   /* first-party dictionary markup only (e.g. <br>, <span class="gold-text">) */
      if (a) a.split(";").forEach(function (pair) { var i = pair.indexOf(":"); if (i > 0) el.setAttribute(pair.slice(0, i).trim(), MD.t(pair.slice(i + 1).trim())); });
    });
  };

  MD.lang = cur = detect();
  document.documentElement.lang = cur;
  /* resolves once English (source) and the active language are loaded; never rejects */
  MD.i18nReady = Promise.all([load("en"), cur === "en" ? null : load(cur)]);

  /* change language in place: no reload, bag + scroll untouched */
  MD.setLang = function (code, opts) {
    code = norm(code);
    if (!code) return Promise.resolve(false);
    return load(code).then(function () {
      if (code !== "en" && !Object.keys(dicts[code]).length) return false;   /* dictionary failed to load: keep the current language */
      var changed = code !== cur;
      if (!changed && !(opts && opts.force)) return true;
      var y = window.scrollY;
      MD.lang = cur = code;
      document.documentElement.lang = code;
      if (!opts || opts.save !== false) { try { localStorage.setItem(KEY, code); } catch (e) { /* ignore */ } }
      MD.applyStatic(document);
      document.dispatchEvent(new CustomEvent("md:lang", { detail: { lang: code } }));
      if (window.scrollY !== y) window.scrollTo(0, y);
      return true;
    });
  };
  /* another tab switched language */
  window.addEventListener("storage", function (e) { if (e.key === KEY && norm(e.newValue) && norm(e.newValue) !== cur) MD.setLang(e.newValue, { save: false }); });
})();
