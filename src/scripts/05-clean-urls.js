/* Clean URLs. Pages live at /, /cases, /perskit and so on (no .html).
   Cloudflare redirects /index and old .html URLs via _redirects; this is the fallback
   for other hosts: the home page reached as /index.html tidies the address bar, and the
   404 page, reached at /index or an old /<page>.html URL, forwards to the clean URL. */
(function () {
  "use strict";
  if (location.protocol === "file:") return;
  var path = location.pathname;
  var clean = path.replace(/\/index(?:\.html)?$/, "/").replace(/\.html$/, "");
  if (clean === path) return;
  if (document.body.getAttribute("data-page") === "notfound") {
    location.replace(clean + location.search + location.hash);
  } else if (history.replaceState) {
    history.replaceState(null, "", clean + location.search + location.hash);
  }
})();
