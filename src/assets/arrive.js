/* runs blocking in <head>: if we got here through a page flood, mark it before the first paint */
(function () {
  try {
    var t = sessionStorage.getItem("sg-arrive");
    if (!t) return;
    sessionStorage.removeItem("sg-arrive");
    if (Date.now() - Number(t) < 4000) {
      var root = document.documentElement;
      root.classList.add("arriving");
      /* safety net: if site.js never runs, show the sleeve anyway */
      setTimeout(function () { root.classList.remove("arriving"); }, 2000);
    }
  } catch (e) { /* geen sessionStorage: gewoon zonder entree */ }
})();
