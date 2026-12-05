/* Page change: the next single's ground floods in as a circle from the click, then the
   new page fades its sleeve up (see 21-page-transitions.css and assets/arrive.js). */
(function () {
  "use strict";
  var reduced = window.sg.reduced, scrollToEl = window.sg.scrollToEl, scrollToTop = window.sg.scrollToTop;

  var grounds = {
    index: "#ec5b0e", diensten: "#0f9f98", cases: "#d12a62",
    werkwijze: "#f4c20d", contact: "#2347d6", team: "#9b7bea",
    perskit: "#1d1a17"
  };
  function pageKey(url) {
    var file = url.pathname.split("/").pop() || "index.html";
    return file.replace(/\.html$/, "") || "index";
  }
  var prefetched = {};
  function prefetch(url) {
    if (prefetched[url.href]) return;
    prefetched[url.href] = true;
    var l = document.createElement("link");
    l.rel = "prefetch"; l.href = url.pathname;
    document.head.appendChild(l);
  }
  function internalUrl(a) {
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return null;
    if (!(pageKey(url) in grounds)) return null;
    return url;
  }

  document.addEventListener("pointerover", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var url = internalUrl(a);
    if (url && url.pathname !== location.pathname) prefetch(url);
  });

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    var url = internalUrl(a);
    if (!url) return;

    if (url.pathname === location.pathname) {
      e.preventDefault();
      if (url.hash) {
        var target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (!target) return;
        scrollToEl(target);
        try { history.replaceState(null, "", url.hash); } catch (err) { /* prima */ }
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      } else {
        scrollToTop();
      }
      return;
    }
    if (reduced) return;

    e.preventDefault();
    var x = e.clientX, y = e.clientY;
    if (!e.detail) { /* keyboard: flood from the link itself */
      var r = a.getBoundingClientRect();
      x = r.left + r.width / 2; y = r.top + r.height / 2;
    }
    if (document.querySelector(".flood")) return; /* already leaving */
    var w = window.innerWidth, h = window.innerHeight;
    var radius = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y))) + 16;
    var scale = radius / 100;
    var flood = document.createElement("div");
    flood.className = "flood";
    flood.style.setProperty("--to", grounds[pageKey(url)]);
    flood.style.setProperty("--x", x + "px");
    flood.style.setProperty("--y", y + "px");
    var gone = false;
    function go() {
      if (gone) return;
      gone = true;
      try { sessionStorage.setItem("sg-arrive", String(Date.now())); } catch (err) { /* prima */ }
      location.href = url.href;
    }
    window.dispatchEvent(new Event("sg:leave"));
    document.body.appendChild(flood);
    if (flood.animate) {
      var anim = flood.animate(
        [{ transform: "scale(0)" }, { transform: "scale(" + scale + ")" }],
        { duration: 560, easing: "cubic-bezier(.7, 0, .25, 1)", fill: "forwards" }
      );
      anim.onfinish = function () { requestAnimationFrame(go); };
      setTimeout(go, 800); /* safety net if onfinish never fires */
    } else {
      go();
    }
  });

  /* entrance: wait until the fonts are in and the page has settled (two quiet frames),
     then let the sleeve fade up; afterwards drop the classes so hover transitions return */
  var root = document.documentElement;
  if (root.classList.contains("arriving")) {
    var started = false;
    var enter = function () {
      if (started) return;
      started = true;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          root.classList.add("arrived");
          setTimeout(function () { root.classList.remove("arriving", "arrived"); }, 900);
        });
      });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(enter, enter);
    setTimeout(enter, 450); /* never wait longer than this */
  }

  /* coming back via the back button: clear the flood */
  window.addEventListener("pageshow", function () {
    document.querySelectorAll(".flood").forEach(function (n) { n.remove(); });
  });
})();
