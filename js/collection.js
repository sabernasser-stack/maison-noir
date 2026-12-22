/* Maison Noir — collection: filter, search, likes, quick look, add to cart. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var DATA = window.MN_DATA || [];
  var SIZES = window.MN_SIZES || [{ ml: 50, factor: 1 }];
  var grid = $("#collection-grid"), empty = $("#empty"), line = $("#result-line"), search = $("#search");
  var modal = $("#modal");
  var state = { family: "all", term: "" };
  var current = null, sizeIndex = 1;

  function priceFor(f, i) { return window.MN.priceFor(f, SIZES[i].ml); }

  function cardHTML(f, i) {
    return '<article class="card" id="' + f.id + '" style="animation-delay:' + (i * 55) + 'ms">' +
      '<button class="heart" type="button" data-heart="' + f.id + '" data-name="' + f.name + '" aria-pressed="false" aria-label="Like ' + f.name + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.2A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.8C19 15.6 12 20 12 20Z"/></svg></button>' +
      '<div class="card-art tilt"><div class="veil"></div><svg class="bottle" viewBox="0 0 120 200" aria-hidden="true"><use href="#bottle"/></svg>' +
      '<span class="hint">Move the pointer</span></div>' +
      '<div class="card-body"><span class="family">' + f.family + " · " + f.year + "</span>" +
      "<h3>" + f.name + "</h3>" +
      '<p class="notes-line">' + f.top[0] + ", " + f.heart[0] + ", " + f.base[0] + "</p>" +
      '<div class="card-foot"><span class="price">' + f.price + " €</span>" +
      '<button class="card-btn" type="button" data-open="' + f.id + '">Quick look</button></div></div></article>';
  }

  function render() {
    var term = state.term.trim().toLowerCase();
    var liked = state.family === "Liked" ? window.MN.likes.all() : null;
    var rows = DATA.filter(function (f) {
      var byFamily = state.family === "all" || (state.family === "Liked" ? liked.indexOf(f.id) !== -1 : f.family === state.family);
      var hay = [f.name, f.family, f.top.join(" "), f.heart.join(" "), f.base.join(" "), f.blurb].join(" ").toLowerCase();
      return byFamily && (!term || hay.indexOf(term) !== -1);
    });

    grid.innerHTML = rows.map(cardHTML).join("");
    empty.hidden = rows.length > 0;
    empty.querySelector("p").textContent = state.family === "Liked" && !rows.length
      ? "No likes yet. Tap the heart on a fragrance to keep it here."
      : "Nothing in the collection matches that.";
    line.textContent = rows.length + (rows.length === 1 ? " fragrance" : " fragrances") +
      (state.family === "all" ? "" : " in " + state.family) +
      (term ? ' matching "' + state.term.trim() + '"' : "");
    window.MN.likes.paint();
  }

  /* pointer tilt on the bottle */
  grid.addEventListener("mousemove", function (e) {
    var art = e.target.closest(".card-art");
    if (!art) return;
    var box = art.getBoundingClientRect();
    var px = (e.clientX - box.left) / box.width - 0.5;
    var py = (e.clientY - box.top) / box.height - 0.5;
    var svg = art.querySelector(".bottle");
    if (svg) svg.style.transform = "rotateY(" + (px * 16).toFixed(1) + "deg) rotateX(" + (-py * 12).toFixed(1) + "deg) translateZ(0)";
  });
  grid.addEventListener("mouseleave", function () {
    $$(".card-art .bottle").forEach(function (s) { s.style.transform = ""; });
  });

  /* quick look */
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
    paintSizes();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $(".sheet-close").focus();
  }
  function paintSizes() {
    $("#m-sizes").innerHTML = SIZES.map(function (s, i) {
      return '<button class="size' + (i === sizeIndex ? " is-on" : "") + '" type="button" data-size="' + i + '" aria-pressed="' + (i === sizeIndex) + '">' + s.ml + " ml · " + priceFor(current, i) + " €</button>";
    }).join("");
    $("#m-price").textContent = priceFor(current, sizeIndex) + " €";
  }
  function close() {
    modal.hidden = true;
    document.body.style.overflow = "";
    current = null;
  }

  grid.addEventListener("click", function (e) {
    if (e.target.closest("[data-heart]")) return;
    var btn = e.target.closest("[data-open]");
    if (!btn) return;
    var f = window.MN.byId(btn.dataset.open);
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
    paintSizes();
  });

  $("#m-add").addEventListener("click", function () {
    if (!current) return;
    window.MN.cart.add(current.id, SIZES[sizeIndex].ml, 1);
    window.MN_TOAST(current.name + " · " + SIZES[sizeIndex].ml + " ml added to your cart");
    this.textContent = "Add another";
    window.MN.openCart();
  });

  $$("[data-close]").forEach(function (el) { el.addEventListener("click", close); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) close(); });

  /* header "Liked" jumps into the liked filter */
  var likesBtn = $("#likes-btn");
  if (likesBtn) likesBtn.addEventListener("click", function () {
    state.family = "Liked";
    $$(".filters .chip").forEach(function (c) { c.classList.toggle("is-on", c.dataset.family === "Liked"); });
    render();
    var g = $("#collection-grid");
    if (g) g.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  render();

  if (location.hash) {
    var target = window.MN.byId(location.hash.slice(1));
    if (target) setTimeout(function () { open(target); }, 60);
  }
})();
