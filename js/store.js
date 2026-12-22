/* Maison Noir — commerce and social state: likes, cart, checkout, confirmation.
   Everything is stored in localStorage on this device. No payment is taken. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DATA = window.MN_DATA || [];
  var SIZES = window.MN_SIZES || [{ ml: 50, factor: 1 }];
  var FREE_SHIPPING = 120, SHIPPING = 6;

  function read(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function money(n) { return n.toFixed(0) + " €"; }
  function priceFor(f, ml) {
    var size = SIZES.filter(function (s) { return s.ml === ml; })[0] || SIZES[1];
    return Math.round((f.price * size.factor) / 5) * 5;
  }
  function byId(id) { return DATA.filter(function (f) { return f.id === id; })[0]; }

  /* ---------------- likes ---------------- */
  var Likes = {
    all: function () { return read("mn_likes", []); },
    has: function (id) { return Likes.all().indexOf(id) !== -1; },
    toggle: function (id) {
      var list = Likes.all();
      var i = list.indexOf(id);
      if (i === -1) { list.push(id); } else { list.splice(i, 1); }
      write("mn_likes", list);
      Likes.paint();
      return i === -1;
    },
    paint: function () {
      var n = Likes.all().length;
      $$("[data-like-count]").forEach(function (el) {
        el.textContent = n;
        el.setAttribute("data-empty", n === 0 ? "true" : "false");
      });
      $$("[data-heart]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", Likes.has(btn.dataset.heart) ? "true" : "false");
        btn.setAttribute("aria-label", (Likes.has(btn.dataset.heart) ? "Remove " : "Like ") + (btn.dataset.name || "this fragrance"));
      });
    }
  };

  /* ---------------- cart ---------------- */
  var Cart = {
    all: function () { return read("mn_cart", []); },
    save: function (list) { write("mn_cart", list); Cart.paint(); },
    add: function (id, ml, qty) {
      var list = Cart.all();
      var line = list.filter(function (l) { return l.id === id && l.ml === ml; })[0];
      if (line) { line.qty += (qty || 1); } else { list.push({ id: id, ml: ml, qty: qty || 1 }); }
      Cart.save(list);
    },
    setQty: function (index, qty) {
      var list = Cart.all();
      if (!list[index]) return;
      if (qty <= 0) { list.splice(index, 1); } else { list[index].qty = qty; }
      Cart.save(list);
    },
    remove: function (index) {
      var list = Cart.all();
      list.splice(index, 1);
      Cart.save(list);
    },
    clear: function () { Cart.save([]); },
    count: function () { return Cart.all().reduce(function (n, l) { return n + l.qty; }, 0); },
    subtotal: function () {
      return Cart.all().reduce(function (sum, l) {
        var f = byId(l.id);
        return f ? sum + priceFor(f, l.ml) * l.qty : sum;
      }, 0);
    },
    shipping: function () {
      var sub = Cart.subtotal();
      return sub === 0 || sub >= FREE_SHIPPING ? 0 : SHIPPING;
    },
    total: function () { return Cart.subtotal() + Cart.shipping(); },
    paint: function () {
      $$("[data-cart-count]").forEach(function (el) {
        var n = Cart.count();
        el.textContent = n;
        el.setAttribute("data-empty", n === 0 ? "true" : "false");
      });
      paintDrawer();
    }
  };

  /* ---------------- shell: scrim, drawer, checkout ---------------- */
  function ensureShell() {
    if ($("#mn-scrim")) return;
    var scrim = document.createElement("div");
    scrim.className = "scrim";
    scrim.id = "mn-scrim";

    var drawer = document.createElement("aside");
    drawer.className = "drawer-panel";
    drawer.id = "mn-cart";
    drawer.setAttribute("aria-label", "Your cart");
    drawer.innerHTML =
      '<div class="dp-head"><h3>Your cart <span class="gold" id="cart-count-label"></span></h3>' +
      '<button class="sheet-close" type="button" data-close-cart aria-label="Close cart">×</button></div>' +
      '<div class="dp-body" id="cart-body"></div>' +
      '<div class="dp-foot" id="cart-foot"></div>';

    var checkout = document.createElement("div");
    checkout.className = "checkout";
    checkout.id = "mn-checkout";
    checkout.hidden = true;
    checkout.innerHTML = '<div class="panel" role="dialog" aria-modal="true" aria-labelledby="ck-title">' +
      '<div class="ck-head"><h3 id="ck-title">Checkout</h3><button class="sheet-close" type="button" data-close-checkout aria-label="Close checkout">×</button></div>' +
      '<div class="steps" id="ck-steps"></div><div class="ck-body" id="ck-body"></div><div class="ck-foot" id="ck-foot"></div></div>';

    document.body.appendChild(scrim);
    document.body.appendChild(drawer);
    document.body.appendChild(checkout);

    scrim.addEventListener("click", function () { closeCart(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { if (!checkout.hidden) closeCheckout(); else closeCart(); }
    });
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("[data-close-cart]")) closeCart();
      if (e.target.closest("#to-checkout")) { openCheckout(); }
      var qbtn = e.target.closest("[data-delta]");
      if (qbtn) {
        var idx = Number(qbtn.dataset.index), delta = Number(qbtn.dataset.delta);
        var line = Cart.all()[idx];
        if (line) Cart.setQty(idx, line.qty + delta);
      }
      var rm = e.target.closest("[data-remove]");
      if (rm) Cart.remove(Number(rm.dataset.remove));
    });
    checkout.addEventListener("click", function (e) {
      if (e.target.closest("[data-close-checkout]")) closeCheckout();
    });
  }

  function paintDrawer() {
    ensureShell();
    var body = $("#cart-body"), foot = $("#cart-foot"), label = $("#cart-count-label");
    var list = Cart.all();
    if (label) label.textContent = list.length ? "(" + Cart.count() + ")" : "";
    if (!list.length) {
      body.innerHTML = '<p class="cart-empty">Your cart is empty.<br />Add a bottle, or start with the three-vial discovery set.</p>';
      foot.innerHTML = '<button class="btn btn-ghost" style="width:100%" type="button" data-close-cart>Keep looking</button>';
      return;
    }
    body.innerHTML = list.map(function (l, i) {
      var f = byId(l.id);
      if (!f) return "";
      return '<div class="cart-line">' +
        '<svg viewBox="0 0 120 200" aria-hidden="true"><use href="#bottle"/></svg>' +
        '<div><h4>' + f.name + "</h4>" +
        '<div class="meta">' + l.ml + " ml · " + f.family + "</div>" +
        '<div class="qty"><button type="button" data-index="' + i + '" data-delta="-1" aria-label="One fewer">−</button><span>' + l.qty + "</span>" +
        '<button type="button" data-index="' + i + '" data-delta="1" aria-label="One more">+</button></div></div>' +
        '<div class="right">' + money(priceFor(f, l.ml) * l.qty) +
        '<button class="remove" type="button" data-remove="' + i + '">Remove</button></div></div>';
    }).join("");

    var sub = Cart.subtotal(), ship = Cart.shipping();
    foot.innerHTML = '<div class="totals">' +
      "<div><span>Subtotal</span><span>" + money(sub) + "</span></div>" +
      "<div><span>Shipping</span><span>" + (ship === 0 ? "Free" : money(ship)) + "</span></div>" +
      '<div class="grand"><span>Total</span><b>' + money(sub + ship) + "</b></div></div>" +
      '<button class="btn btn-gold" id="to-checkout" type="button" style="width:100%">Checkout</button>' +
      '<p class="free-note">Free shipping over ' + money(FREE_SHIPPING) + '. Demo only: no payment is taken and nothing ships.</p>';
  }

  function openCart() {
    ensureShell();
    Cart.paint();
    $("#mn-scrim").classList.add("show");
    $("#mn-cart").classList.add("open");
  }
  function closeCart() {
    var d = $("#mn-cart"); if (!d) return;
    d.classList.remove("open");
    if ($("#mn-checkout").hidden) $("#mn-scrim").classList.remove("show");
  }

  /* ---------------- checkout ---------------- */
  var step = 1;
  var order = { name: "", email: "", street: "", city: "", postcode: "", country: "Egypt", ship: "standard" };

  function openCheckout() {
    ensureShell();
    if (!Cart.all().length) return;
    step = 1;
    $("#mn-checkout").hidden = false;
    $("#mn-scrim").classList.add("show");
    $("#mn-cart").classList.remove("open");
    renderStep();
  }
  function closeCheckout() {
    var c = $("#mn-checkout"); if (!c) return;
    c.hidden = true;
    $("#mn-scrim").classList.remove("show");
    document.body.style.overflow = "";
  }

  function stepsBar() {
    return [1, 2, 3].map(function (n) {
      var label = ["Details", "Delivery", "Payment"][n - 1];
      return '<span class="' + (step === n ? "on" : "") + '"><b>' + n + "</b>" + label + "</span>";
    }).join("");
  }

  function summaryBlock() {
    var sub = Cart.subtotal(), ship = Cart.shipping();
    return '<div class="ck-summary">' +
      Cart.all().map(function (l) {
        var f = byId(l.id);
        return "<div><span>" + (f ? f.name : "") + " · " + l.ml + " ml × " + l.qty + "</span><span>" + money(priceFor(f, l.ml) * l.qty) + "</span></div>";
      }).join("") +
      "<div><span>Shipping</span><span>" + (ship === 0 ? "Free" : money(ship)) + "</span></div>" +
      '<div class="grand"><span>Total</span><span>' + money(sub + ship) + "</span></div></div>";
  }

  function renderStep() {
    $("#ck-steps").innerHTML = stepsBar();
    var body = $("#ck-body"), foot = $("#ck-foot");

    if (step === 1) {
      body.innerHTML = '<p class="demo-warn">This is a demonstration checkout. No card is charged, no order is placed and nothing ships.</p>' +
        '<h4>Who is the order for?</h4>' +
        '<div class="field"><label for="ck-name">Full name</label><input id="ck-name" value="' + order.name + '" autocomplete="name" /><span class="err" id="ck-e1"></span></div>' +
        '<div class="field"><label for="ck-email">Email</label><input id="ck-email" type="email" value="' + order.email + '" autocomplete="email" /><span class="err" id="ck-e2"></span></div>';
      foot.innerHTML = '<button class="btn btn-ghost" type="button" data-close-checkout>Back to cart</button><button class="btn btn-gold" type="button" id="ck-next">Continue to delivery</button>';
    } else if (step === 2) {
      body.innerHTML = '<h4>Where should it go?</h4>' +
        '<div class="field"><label for="ck-street">Street and number</label><input id="ck-street" value="' + order.street + '" autocomplete="street-address" /><span class="err" id="ck-e1"></span></div>' +
        '<div class="field"><label for="ck-city">City</label><input id="ck-city" value="' + order.city + '" autocomplete="address-level2" /><span class="err" id="ck-e2"></span></div>' +
        '<div class="field"><label for="ck-post">Postcode</label><input id="ck-post" value="' + order.postcode + '" autocomplete="postal-code" /><span class="err" id="ck-e3"></span></div>' +
        '<div class="field"><label for="ck-country">Country</label><input id="ck-country" value="' + order.country + '" autocomplete="country-name" /></div>' +
        '<h4>Delivery</h4><div class="sizes" id="ck-ship">' +
        '<button class="size ' + (order.ship === "standard" ? "is-on" : "") + '" type="button" data-ship="standard">Standard · free over ' + money(FREE_SHIPPING) + '</button>' +
        '<button class="size ' + (order.ship === "express" ? "is-on" : "") + '" type="button" data-ship="express">Express · +18 €</button></div>' +
        summaryBlock();
      foot.innerHTML = '<button class="btn btn-ghost" type="button" id="ck-back">Back</button><button class="btn btn-gold" type="button" id="ck-next">Continue to payment</button>';
    } else {
      body.innerHTML = '<h4>Payment</h4>' +
        '<p class="demo-warn">Demo checkout: the card fields are not sent anywhere, nothing is charged. Use any numbers you like, or leave the sample values.</p>' +
        '<div class="field"><label for="ck-card">Card number</label><input id="ck-card" inputmode="numeric" placeholder="4242 4242 4242 4242" /><span class="err" id="ck-e1"></span></div>' +
        '<div class="grid-2" style="display:grid;grid-template-columns:1fr 1fr;gap:.7rem">' +
        '<div class="field"><label for="ck-exp">Expiry</label><input id="ck-exp" placeholder="04 / 29" /><span class="err" id="ck-e2"></span></div>' +
        '<div class="field"><label for="ck-cvc">CVC</label><input id="ck-cvc" inputmode="numeric" placeholder="123" /><span class="err" id="ck-e3"></span></div></div>' +
        summaryBlock();
      foot.innerHTML = '<button class="btn btn-ghost" type="button" id="ck-back">Back</button><button class="btn btn-gold" type="button" id="ck-place">Place demo order</button>';
    }
    bindStep();
  }

  function bindStep() {
    var next = $("#ck-next"), back = $("#ck-back"), place = $("#ck-place");
    $$("[data-ship]").forEach(function (b) {
      b.addEventListener("click", function () {
        order.ship = b.dataset.ship;
        $$("[data-ship]").forEach(function (x) { x.classList.toggle("is-on", x === b); });
        renderStep();
      });
    });
    if (back) back.addEventListener("click", function () { step = Math.max(1, step - 1); renderStep(); });
    if (next) next.addEventListener("click", function () {
      if (step === 1) {
        order.name = $("#ck-name").value.trim();
        order.email = $("#ck-email").value.trim();
        var bad = false;
        $("#ck-e1").textContent = order.name.length < 2 ? (bad = true, "A name for the order.") : "";
        $("#ck-e2").textContent = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(order.email) ? (bad = true, "That email looks incomplete.") : "";
        if (bad) return;
        step = 2;
      } else if (step === 2) {
        order.street = $("#ck-street").value.trim();
        order.city = $("#ck-city").value.trim();
        order.postcode = $("#ck-post").value.trim();
        order.country = $("#ck-country").value.trim() || "Egypt";
        var bad2 = false;
        $("#ck-e1").textContent = order.street.length < 4 ? (bad2 = true, "A street and number.") : "";
        $("#ck-e2").textContent = order.city.length < 2 ? (bad2 = true, "A city.") : "";
        $("#ck-e3").textContent = order.postcode.length < 3 ? (bad2 = true, "A postcode.") : "";
        if (bad2) return;
        step = 3;
      }
      renderStep();
    });
    if (place) place.addEventListener("click", function () {
      var card = ($("#ck-card").value || "").replace(/\s+/g, "");
      var exp = $("#ck-exp").value.trim();
      var cvc = $("#ck-cvc").value.trim();
      var bad = false;
      $("#ck-e1").textContent = card.length < 12 ? (bad = true, "A card number, any digits in the demo.") : "";
      $("#ck-e2").textContent = exp.length < 4 ? (bad = true, "An expiry.") : "";
      $("#ck-e3").textContent = cvc.length < 3 ? (bad = true, "A CVC.") : "";
      if (bad) return;
      placeOrder();
    });
  }

  function placeOrder() {
    var items = Cart.all().slice();
    var total = Cart.total() + (order.ship === "express" ? 12 : 0);
    var number = "MN-" + String(Date.now()).slice(-6);
    var lines = items.map(function (l) {
      var f = byId(l.id);
      return "<div><span>" + f.name + " · " + l.ml + " ml × " + l.qty + "</span><span>" + money(priceFor(f, l.ml) * l.qty) + "</span></div>";
    }).join("");

    $("#ck-steps").innerHTML = "";
    $("#ck-body").innerHTML = '<div class="confirm-screen">' +
      '<div class="tick">✓</div>' +
      "<h3>Thank you, " + order.name.split(" ")[0] + ".</h3>" +
      '<div class="order-no">Demo order ' + number + "</div>" +
      "<p class=\"muted\">A confirmation would go to " + order.email + ". In this demo nothing was charged and nothing will ship.</p>" +
      '<div class="items">' + lines + '<div><b>Total</b><b>' + money(total) + "</b></div></div>" +
      '<button class="btn btn-gold" type="button" id="ck-done">Back to the collection</button>' +
      '<p class="free-note" style="margin-top:1rem">No payment was taken. This screen exists to show the flow, not to sell you anything.</p>' +
      "</div>";
    $("#ck-foot").innerHTML = "";
    Cart.clear();
    var done = $("#ck-done");
    if (done) done.addEventListener("click", closeCheckout);
  }

  /* ---------------- wiring ---------------- */
  window.MN = {
    likes: Likes, cart: Cart,
    openCart: openCart, closeCart: closeCart,
    openCheckout: openCheckout, priceFor: priceFor, money: money, byId: byId
  };

  document.addEventListener("click", function (e) {
    var cartBtn = e.target.closest("[data-open-cart]");
    if (cartBtn) { e.preventDefault(); openCart(); return; }
    var heart = e.target.closest("[data-heart]");
    if (heart) {
      e.preventDefault();
      var on = Likes.toggle(heart.dataset.heart);
      heart.classList.add("pop");
      setTimeout(function () { heart.classList.remove("pop"); }, 450);
      if (window.MN_TOAST) window.MN_TOAST(on ? "Saved to your likes" : "Removed from your likes");
    }
  });

  ensureShell();
  Likes.paint();
  Cart.paint();
})();
