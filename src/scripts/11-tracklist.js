/* Tracklist: the pages you already played are tinted (localStorage "sg-played"). */
(function () {
  "use strict";
  var page = window.sg.page;
  var played = [];
  try { played = JSON.parse(localStorage.getItem("sg-played") || "[]"); } catch (e) { played = []; }
  if (played.indexOf(page) === -1) {
    played.push(page);
    try { localStorage.setItem("sg-played", JSON.stringify(played)); } catch (e) { /* prima */ }
  }
  document.querySelectorAll(".tracks a[data-track]").forEach(function (a) {
    var t = a.getAttribute("data-track");
    if (t !== page && played.indexOf(t) !== -1) a.classList.add("played");
  });
})();
