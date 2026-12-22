/* Maison Noir — shared behaviour: nav drawer, year, reveal, signature cards, discovery set. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var year = $("#year"); if (year) year.textContent = new Date().getFullYear();

  /* mobile drawer */
  var toggle = $(".nav-toggle"), drawer = $("#drawer");
  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      drawer.hidden = open;
    });
    $$("a", drawer).forEach(function (a) {
      a.addEventListener("click", function () { drawer.hidden = true; toggle.setAttribute("aria-expanded", "false"); });
    });
  }

  /* reveal on scroll */
  var targets = $$(".section-head, .story-copy, .ring-art, .families, .split, .stockists, .form");
  targets.forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add("in"); });
  }
  /* safety net: never leave content invisible if the observer is slow or blocked */
  setTimeout(function () { targets.forEach(function (el) { el.classList.add("in"); }); }, 1200);

  /* discovery set counter (three 2 ml vials) */
  window.MN_SET = {
    read: function () {
      try { return JSON.parse(sessionStorage.getItem("mnSet") || "[]"); } catch (e) { return []; }
    },
    write: function (list) {
      try { sessionStorage.setItem("mnSet", JSON.stringify(list)); } catch (e) {}
      window.MN_SET.paint();
    },
    paint: function () {
      var chip = $("#set-chip"), count = $("#set-count");
      if (!chip || !count) return;
      var n = window.MN_SET.read().length;
      count.textContent = n + "/3";
      chip.classList.toggle("is-live", n > 0);
      chip.title = n ? "Discovery set: " + n + " of 3 vials chosen" : "Discovery set: three 2 ml vials, 18 €";
    },
    add: function (name) {
      var list = window.MN_SET.read();
      if (list.length >= 3) return { ok: false, reason: "full" };
      if (list.indexOf(name) !== -1) return { ok: false, reason: "dup" };
      list.push(name);
      window.MN_SET.write(list);
      return { ok: true, count: list.length };
    }
  };
  window.MN_SET.paint();

  /* toast */
  window.MN_TOAST = function (text) {
    var el = $(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(window.MN_TOAST._t);
    window.MN_TOAST._t = setTimeout(function () { el.classList.remove("show"); }, 2600);
  };

  /* signature cards on the home page */
  var grid = $("#signature-grid");
  if (grid && window.MN_DATA) {
    var sig = window.MN_DATA.filter(function (f) { return f.signature; });
    grid.innerHTML = sig.map(function (f, i) {
      return '<article class="card" style="animation-delay:' + (i * 90) + 'ms">' +
        '<div class="card-art"><div class="veil"></div><svg class="bottle" viewBox="0 0 120 200" aria-hidden="true"><use href="#bottle"/></svg></div>' +
        '<div class="card-body"><span class="family">' + f.family + " · " + f.year + "</span>" +
        "<h3>" + f.name + "</h3>" +
        '<p class="notes-line">' + f.top[0] + ", " + f.heart[0] + ", " + f.base[0] + "</p>" +
        '<div class="card-foot"><span class="price">' + f.price + " €</span>" +
        '<a class="card-btn" href="collection.html#' + f.id + '">Notes</a></div></div></article>';
    }).join("");
  }
})();
