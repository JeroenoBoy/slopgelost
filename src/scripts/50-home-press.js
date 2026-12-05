/* Home: de pers. The mini website re-presses every 2.6s; pauses when the tab is hidden. */
(function () {
  "use strict";
  var reduced = window.sg.reduced, nf = window.sg.nf, pick = window.sg.pick, todayCount = window.sg.todayCount;
  var mini = document.querySelector("[data-press]");
  if (!mini) return;
  var counterEl = document.querySelector("[data-press-count]");
  var toggleBtn = document.querySelector("[data-press-toggle]");
  var againBtn = document.querySelector("[data-press-again]");
  var count = todayCount(0.56);

  var heads = [
    "Welkom op onze website",
    "Innovatieve oplossingen voor morgen. Vandaag.",
    "Uw partner in digitale groei",
    "Samen bouwen aan de toekomst",
    "Ervaar het verschil",
    "Kwaliteit, passie en vakmanschap",
    "Wij ontzorgen uw digitale reis",
    "Naadloos. Schaalbaar. Uniek.",
    "Ontdek wat wij voor u kunnen betekenen",
    "Meer dan alleen een website",
    "Uw verhaal, onze passie",
    "Klaar voor de volgende stap?"
  ];
  var subs = [
    "Wij geloven in de kracht van samenwerking, innovatie en een persoonlijke aanpak.",
    "Met jarenlange ervaring helpen wij bedrijven groeien in een snel veranderende wereld.",
    "Ontdek hoe wij uw organisatie naar een hoger niveau tillen.",
    "Kwalitatieve oplossingen, op maat gemaakt, voor iedereen precies hetzelfde."
  ];
  var ctas = ["Meer informatie", "Ontdek meer", "Neem contact op", "Lees verder", "Start vandaag"];
  var names = ["Groenwijk", "Vanderbos", "Lumina", "Brightpath", "De Kern", "Nexora", "Vlotter", "Horizon & Co"];
  var skins = [
    { bg: "#ffffff", ink: "#16181d", accent: "#3b5bdb", on: "#fff", r: "50%", rb: "999px", rs: "10px", align: "left", just: "start" },
    { bg: "#f6f3ee", ink: "#2b2622", accent: "#2f7d5b", on: "#fff", r: "6px", rb: "6px", rs: "4px", align: "center", just: "center" },
    { bg: "#0f1222", ink: "#f2f3f8", accent: "#7c5cff", on: "#fff", r: "50%", rb: "999px", rs: "14px", align: "left", just: "start" },
    { bg: "#fff8ef", ink: "#2a1d14", accent: "#e0662b", on: "#fff", r: "30%", rb: "10px", rs: "12px", align: "center", just: "center" },
    { bg: "#eef6fb", ink: "#0e2a3d", accent: "#0b8ec9", on: "#fff", r: "50%", rb: "999px", rs: "8px", align: "left", just: "start" },
    { bg: "#ffffff", ink: "#111111", accent: "#111111", on: "#fff", r: "0", rb: "0", rs: "0", align: "left", just: "start" }
  ];

  var h3 = mini.querySelector("h3");
  var p = mini.querySelector("p");
  var btn = mini.querySelector(".mini-hero span");
  var nameEl = mini.querySelector(".mini-logo em");
  var last = -1;

  function render(quiet) {
    var i;
    do { i = Math.floor(Math.random() * skins.length); } while (i === last);
    last = i;
    var s = skins[i];
    var st = mini.style;
    st.setProperty("--m-bg", s.bg);
    st.setProperty("--m-ink", s.ink);
    st.setProperty("--m-accent", s.accent);
    st.setProperty("--m-on-accent", s.on);
    st.setProperty("--m-radius", s.r);
    st.setProperty("--m-btn-radius", s.rb);
    st.setProperty("--m-radius-s", s.rs);
    st.setProperty("--m-align", s.align);
    st.setProperty("--m-justify", s.just);
    h3.textContent = pick(heads);
    p.textContent = pick(subs);
    btn.textContent = pick(ctas);
    nameEl.textContent = pick(names);
    count += 3 + Math.floor(Math.random() * 15);
    if (counterEl) counterEl.textContent = nf.format(count);
    if (!reduced && !quiet) {
      mini.classList.remove("pressing");
      void mini.offsetWidth;
      mini.classList.add("pressing");
    }
  }

  var timer = null;
  function start() {
    if (timer || reduced) return;
    timer = setInterval(render, 2600);
    if (toggleBtn) { toggleBtn.setAttribute("aria-pressed", "false"); toggleBtn.querySelector("span").textContent = "Pauzeer"; }
  }
  function stop() {
    clearInterval(timer); timer = null;
    if (toggleBtn) { toggleBtn.setAttribute("aria-pressed", "true"); toggleBtn.querySelector("span").textContent = "Verder persen"; }
  }

  render(true);
  if (reduced) { stop(); } else { start(); }
  if (toggleBtn) toggleBtn.addEventListener("click", function () { timer ? stop() : (reduced = false, start()); });
  if (againBtn) againBtn.addEventListener("click", function () { render(); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && timer) { clearInterval(timer); timer = "paused"; }
    else if (!document.hidden && timer === "paused") { timer = null; start(); }
  });
  window.addEventListener("sg:leave", function () {
    if (timer) { clearInterval(timer); timer = "paused"; }
    mini.classList.remove("pressing");
  });
  window.addEventListener("pageshow", function () {
    if (!document.hidden && timer === "paused") { timer = null; start(); }
  });
})();
