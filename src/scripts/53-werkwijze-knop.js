/* Werkwijze: de knop. Every press delivers a website. */
(function () {
  "use strict";
  var nf = window.sg.nf, pick = window.sg.pick, todayCount = window.sg.todayCount;
  var knop = document.querySelector("[data-knop]");
  if (!knop) return;
  var out = document.querySelector("[data-knop-out]");
  var n = todayCount(0.31);
  var lines = [
    "Website opgeleverd.",
    "Nog een website opgeleverd.",
    "Website opgeleverd. Hij lijkt op de vorige.",
    "Opgeleverd. Met blog.",
    "Website opgeleverd, plus vier alternatieve versies.",
    "Opgeleverd. Niemand heeft hem gelezen. Ook wij niet.",
    "Opgeleverd. U had nog niets gevraagd."
  ];
  knop.addEventListener("click", function () {
    n += 1;
    out.textContent = pick(lines) + " Nr. " + nf.format(n) + " van vandaag.";
  });
})();
