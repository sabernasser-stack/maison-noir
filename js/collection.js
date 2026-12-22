/* Maison Noir — collection page: filter, search, note pyramid modal, discovery set. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var DATA = window.MN_DATA || [];
  var SIZES = window.MN_SIZES || [{ ml: 50, factor: 1 }];
  var grid = $("#collection-grid");
  var empty = $("#empty");
  var line = $("#result-line");
  var search = $("#search");
  var modal = $("#modal");
  var state = { family: "all", term: "" };
  var current = null;
  var sizeIndex = 1;

  function priceFor(f, size) {
    var raw = f.price * size.factor;
    return Math.round(raw / 5) * 5;
  }

  function render() {
    var term = state.term.trim().toLowerCase();
    var rows = DATA.filter(function (f) {
      var byFamily = state.family === "all" || f.family === state.family;
      var hay = [f.name, f.family, f.top.join(" "), f.heart.join(" "), f.base.join(" "), f.blurb].join(" ").toLowerCase();
      return byFamily && (!term || hay.indexOf(term) !== -1);
    });

    grid.innerHTML = rows.map(function (f, i) {
      return '<article class="card" id="' + f.id + '" style="animation-delay:' + (i * 60) + 'ms">' +
        '<div class="card-art"><div class="veil"></div><svg class="bottle" viewBox="0 0 120 200" aria-hidden="true"><use href="#bottle"/></svg></div>' +
        '<div class="card-body"><span class="family">' + f.family + " · " + f.year + "</span>" +
        "<h3>" + f.name + "</h3>" +
        '<p class="notes-line">' + f.top[0] + ", " + f.heart[0] + ", " + f.base[0] + "</p>" +
        '<div class="card-foot"><span class="price">' + f.price + " €</span>" +
        '<button class="card-btn" type="button" data-open="' + f.id + '">Notes &amp; sizes</button></div></div></article>';
    }).join("");

    empty.hidden = rows.length > 0;
    line.textContent = rows.length + (rows.length === 1 ? " fragrance" : " fragrances") +
      (state.family === "all" ? "" : " in " + state.family) +
      (term ? ' matching "' + state.term.trim() + '"' : "");
  }

  function open(f) {
    current = f;
    sizeIndex = 1;
    $("#m-family").textContent = f.family + " · " + f.year;
    $("#m-name").textContent = f.name;
    $("#m-blurb").textContent = f.blurb;
    $("#m-top").textContent = f.top.join(", ");
    $("#m-heart").textContent = f.heart.join(", ");
    $("#m-base").textContent = f.base.join(", ");
    $("#m-long").textContent = f.longevity + "/5";
    $("#m-sill").textContent = f.sillage + "/5";
    $("#m-long-bar").style.width = (f.longevity / 5 * 100) + "%";
    $("#m-sill-bar").style.width = (f.sillage / 5 * 100) + "%";
    $("#m-sizes").innerHTML = SIZES.map(function (s, i) {
      return '<button class="size' + (i === sizeIndex ? " is-on" : "") + '" type="button" data-size="' + i + '" aria-pressed="' + (i === sizeIndex) + '">' + s.ml + " ml</button>";
    }).join("");
    $("#m-price").textContent = priceFor(f, SIZES[sizeIndex]) + " €";
    var addBtn = $("#m-add");
    var set = window.MN_SET.read();
    if (set.length >= 3) { addBtn.textContent = "Discovery set full (3/3)"; addBtn.disabled = true; }
    else if (set.indexOf(f.name) !== -1) { addBtn.textContent = "Already in your set"; addBtn.disabled = true; }
    else { addBtn.textContent = "Add 2 ml vial to set"; addBtn.disabled = false; }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $(".sheet-close").focus();
  }

  function close() {
    modal.hidden = true;
    document.body.style.overflow = "";
    current = null;
  }

  grid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-open]");
    if (!btn) return;
    var f = DATA.filter(function (d) { return d.id === btn.dataset.open; })[0];
    if (f) open(f);
  });

  $$(".filters .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      state.family = chip.dataset.family;
      $$(".filters .chip").forEach(function (c) {
        c.classList.toggle("is-on", c === chip);
        c.setAttribute("aria-pressed", String(c === chip));
      });
      render();
    });
  });

  search.addEventListener("input", function () { state.term = search.value; render(); });

  $("#m-sizes").addEventListener("click", function (e) {
    var b = e.target.closest("[data-size]");
    if (!b || !current) return;
    sizeIndex = Number(b.dataset.size);
    $$("#m-sizes .size").forEach(function (s, i) {
      s.classList.toggle("is-on", i === sizeIndex);
      s.setAttribute("aria-pressed", String(i === sizeIndex));
    });
    $("#m-price").textContent = priceFor(current, SIZES[sizeIndex]) + " €";
  });

  $("#m-add").addEventListener("click", function () {
    if (!current) return;
    var res = window.MN_SET.add(current.name);
    if (res.ok) {
      window.MN_TOAST("Added " + current.name + " to your discovery set (" + res.count + "/3)");
      this.textContent = "Already in your set";
      this.disabled = true;
    } else if (res.reason === "full") {
      window.MN_TOAST("Your discovery set already holds three vials");
    }
  });

  $$("[data-close]").forEach(function (el) { el.addEventListener("click", close); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) close(); });

  render();

  /* deep link from the home page: collection.html#cendre */
  if (location.hash) {
    var target = DATA.filter(function (d) { return "#" + d.id === location.hash; })[0];
    if (target) setTimeout(function () { open(target); }, 60);
  }
})();
