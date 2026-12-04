/* runs blocking in <head>: if we got here through a page flood, mark it before the first paint */
(function () {
  try {
    var t = sessionStorage.getItem("sg-arrive");
    if (!t) return;
    sessionStorage.removeItem("sg-arrive");
    if (Date.now() - Number(t) < 4000) document.documentElement.classList.add("arriving");
  } catch (e) { /* geen sessionStorage: gewoon zonder entree */ }
})();
