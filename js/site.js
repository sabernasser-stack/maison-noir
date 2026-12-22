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
        '<button class="heart" type="button" data-heart="' + f.id + '" data-name="' + f.name + '" aria-pressed="false" aria-label="Like ' + f.name + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.2A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.8C19 15.6 12 20 12 20Z"/></svg></button>' +
        '<div class="card-art tilt"><div class="veil"></div><svg class="bottle" viewBox="0 0 120 200" aria-hidden="true"><use href="#bottle"/></svg>' +
        '<span class="hint">Move the pointer</span></div>' +
        '<div class="card-body"><span class="family">' + f.family + " · " + f.year + "</span>" +
        "<h3>" + f.name + "</h3>" +
        '<p class="notes-line">' + f.top[0] + ", " + f.heart[0] + ", " + f.base[0] + "</p>" +
        '<div class="card-foot"><span class="price">' + f.price + " €</span>" +
        '<a class="card-btn" href="collection.html#' + f.id + '">Quick look</a></div></div></article>';
    }).join("");

    grid.addEventListener("mousemove", function (e) {
      var art = e.target.closest(".card-art");
      if (!art) return;
      var box = art.getBoundingClientRect();
      var px = (e.clientX - box.left) / box.width - 0.5;
      var py = (e.clientY - box.top) / box.height - 0.5;
      var svg = art.querySelector(".bottle");
      if (svg) svg.style.transform = "rotateY(" + (px * 16).toFixed(1) + "deg) rotateX(" + (-py * 12).toFixed(1) + "deg)";
    });
    grid.addEventListener("mouseleave", function () {
      Array.prototype.forEach.call(grid.querySelectorAll(".bottle"), function (b) { b.style.transform = ""; });
    });
  }
})();
