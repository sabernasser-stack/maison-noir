/* Maison Noir — contact form validation (demo: nothing is sent). */
(function () {
  "use strict";
  var form = document.getElementById("contact-form");
  if (!form) return;
  var name = document.getElementById("c-name");
  var email = document.getElementById("c-email");
  var msg = document.getElementById("c-msg");
  var ok = document.getElementById("c-success");
  var eName = document.getElementById("e-name");
  var eEmail = document.getElementById("e-email");
  var eMsg = document.getElementById("e-msg");

  function setErr(input, slot, text) {
    slot.textContent = text || "";
    input.style.borderColor = text ? "rgba(231,168,168,.8)" : "";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var bad = false;

    if (name.value.trim().length < 2) { setErr(name, eName, "Please give a name."); bad = true; }
    else setErr(name, eName, "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { setErr(email, eEmail, "That email does not look complete."); bad = true; }
    else setErr(email, eEmail, "");

    if (msg.value.trim().length < 10) { setErr(msg, eMsg, "A sentence or two, so the answer is useful."); bad = true; }
    else setErr(msg, eMsg, "");

    if (bad) { ok.hidden = true; return; }

    ok.hidden = false;
    ok.scrollIntoView({ block: "nearest", behavior: "smooth" });
    form.reset();
  });

  [name, email, msg].forEach(function (input) {
    input.addEventListener("input", function () {
      var slot = input === name ? eName : input === email ? eEmail : eMsg;
      if (slot.textContent) setErr(input, slot, "");
    });
  });
})();
