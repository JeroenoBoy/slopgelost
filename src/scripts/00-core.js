/* Shared helpers for the other scripts, on window.sg. Smooth scrolling (Lenis) starts here. */
(function () {
  "use strict";
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  var lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  window.sg = {
    reduced: reduced,
    page: document.body.getAttribute("data-page"),
    nf: new Intl.NumberFormat("nl-NL"),
    pick: function (list) { return list[Math.floor(Math.random() * list.length)]; },
    /* a running tally that only goes up, seeded from the time of day */
    todayCount: function (rate) {
      var now = new Date();
      var secs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      return Math.floor(secs * rate) + 1204;
    },
    scrollToEl: function (el) {
      if (lenis) lenis.scrollTo(el, { offset: -24 });
      else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    },
    scrollToTop: function () {
      if (lenis) lenis.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    }
  };
})();
