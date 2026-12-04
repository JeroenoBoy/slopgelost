/* Contact: de bestelbon. Fake: nothing is sent or stored, the reply is made up on the spot. */
(function () {
  "use strict";
  var form = document.querySelector("[data-bon]");
  if (!form) return;
  var reply = document.querySelector("[data-reply]");
  var email = form.querySelector("#email");
  var emailField = email.closest(".field");
  var emailErr = emailField.querySelector(".err");

  email.addEventListener("input", function () {
    emailField.classList.remove("invalid");
    emailErr.textContent = "";
    email.removeAttribute("aria-invalid");
  });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var v = email.value.trim();
    if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      emailField.classList.add("invalid");
      email.setAttribute("aria-invalid", "true");
      emailErr.textContent = "Dit lijkt geen e-mailadres. Vul er een in met een @ en een punt, of laat het leeg: wij vinden u toch wel.";
      email.focus();
      return;
    }
    var submit = form.querySelector("button[type=submit]");
    submit.setAttribute("aria-busy", "true");
    submit.querySelector("span").textContent = "Bezig…";

    var naam = (form.naam.value || "").trim();
    var bedrijf = (form.bedrijf.value || "").trim() || "Uw bedrijf";
    var soort = (form.querySelector("input[name=soort]:checked") || {}).value || "website";
    var omschrijving = (form.omschrijving.value || "").trim();

    setTimeout(function () {
      submit.removeAttribute("aria-busy");
      submit.querySelector("span").textContent = "Nog een bon versturen";
      reply.hidden = false;
      reply.querySelector("[data-r-title]").textContent = naam ? "Bedankt, " + naam + "!" : "Bedankt!";
      reply.querySelector("[data-r-body]").textContent =
        (omschrijving
          ? "Goede vraag! Uw aanvraag (“" + (omschrijving.length > 80 ? omschrijving.slice(0, 80) + "…" : omschrijving) + "”) is ontvangen, gelezen en volledig begrepen."
          : "U heeft niets ingevuld. Geen probleem: daar kunnen wij uitstekend mee werken.") +
        " Uw " + soort.toLowerCase() + " staat inmiddels klaar, samen met vier alternatieve versies, een blog met 52 artikelen en een slogan:";
      reply.querySelector("[data-r-slogan]").textContent = "“" + bedrijf + ": samen bouwen aan morgen, vandaag.”";
      reply.focus();
    }, 400);
  });
})();
