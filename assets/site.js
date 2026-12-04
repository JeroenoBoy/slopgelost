/* slop gelost — kleine dingen die bewegen */
(function () {
  "use strict";

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var page = document.body.getAttribute("data-page");
  var nf = new Intl.NumberFormat("nl-NL");

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  /* ---------- played tracks: what you already heard is tinted ---------- */
  var played = [];
  try { played = JSON.parse(localStorage.getItem("sg-played") || "[]"); } catch (e) { played = []; }
  if (played.indexOf(page) === -1) {
    played.push(page);
    try { localStorage.setItem("sg-played", JSON.stringify(played)); } catch (e) { /* prima */ }
  }
  document.querySelectorAll(".tracks a[data-track]").forEach(function (a) {
    var t = a.getAttribute("data-track");
    if (t === page) a.setAttribute("aria-current", "page");
    else if (played.indexOf(t) !== -1) a.classList.add("played");
  });

  /* a running tally that only goes up, seeded from the time of day */
  function todayCount(rate) {
    var now = new Date();
    var secs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    return Math.floor(secs * rate) + 1204;
  }

  /* ---------- home: de pers ---------- */
  var mini = document.querySelector("[data-press]");
  if (mini) {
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

    function render() {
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
      if (!reduced) {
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

    render();
    if (reduced) { stop(); } else { start(); }
    if (toggleBtn) toggleBtn.addEventListener("click", function () { timer ? stop() : (reduced = false, start()); });
    if (againBtn) againBtn.addEventListener("click", render);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && timer) { clearInterval(timer); timer = "paused"; }
      else if (!document.hidden && timer === "paused") { timer = null; start(); }
    });
  }

  /* ---------- cases: de projectmachine ---------- */
  var slot = document.querySelector("[data-slot]");
  if (slot) {
    var cases = Array.prototype.slice.call(document.querySelectorAll(".case[data-slot-name]"));
    var win = slot.querySelector("[data-slot-window]");
    var lever = slot.querySelector("[data-slot-pull]");
    var slotOut = slot.querySelector("[data-slot-out]");
    var nCases = cases.length;
    var LOOPS = 14;
    var reels = [];
    var spinning = false;
    var lastTarget = -1;

    for (var r = 0; r < 3; r++) {
      var wrap = document.createElement("div");
      wrap.className = "reel";
      var ul = document.createElement("ul");
      for (var k = 0; k < LOOPS * nCases; k++) {
        var li = document.createElement("li");
        li.textContent = cases[k % nCases].getAttribute("data-slot-name");
        ul.appendChild(li);
      }
      wrap.appendChild(ul);
      win.appendChild(wrap);
      var start = (r * 2) % nCases;
      ul.style.setProperty("--pos", start);
      reels.push({ ul: ul, pos: start });
    }

    function setPos(reel, pos, secs) {
      reel.ul.style.transition = secs ? "transform " + secs + "s cubic-bezier(.15,.8,.2,1)" : "none";
      reel.ul.style.setProperty("--pos", pos);
      reel.pos = pos;
    }

    function land(target) {
      var c = cases[target];
      var name = c.getAttribute("data-slot-name");
      slot.classList.remove("win"); void slot.offsetWidth; slot.classList.add("win");
      slotOut.textContent = "Jackpot! Drie keer " + name + ". Bij ons wint u altijd. Op weg naar het project…";
      setTimeout(function () {
        c.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        try { history.replaceState(null, "", "#" + c.id); } catch (e) { /* prima */ }
        var h = c.querySelector("h3");
        h.setAttribute("tabindex", "-1");
        h.focus({ preventScroll: true });
        c.classList.remove("hit"); void c.offsetWidth; c.classList.add("hit");
        spinning = false;
        lever.removeAttribute("aria-disabled");
      }, reduced ? 300 : 1100);
    }

    lever.addEventListener("click", function () {
      if (spinning) return;
      spinning = true;
      lever.setAttribute("aria-disabled", "true");
      slot.classList.remove("win");
      lever.classList.remove("pulled"); void lever.offsetWidth; lever.classList.add("pulled");

      var target;
      do { target = Math.floor(Math.random() * nCases); } while (nCases > 1 && target === lastTarget);
      lastTarget = target;
      var nudge = !reduced && Math.random() < 0.35; /* soms moet er even iets opgelost worden */

      if (reduced) {
        reels.forEach(function (reel) { setPos(reel, nCases + target, 0); });
        slotOut.textContent = "";
        land(target);
        return;
      }

      slotOut.textContent = "Draait…";
      reels.forEach(function (reel) { setPos(reel, reel.pos % nCases, 0); });
      void win.offsetWidth;
      var longest = 0;
      reels.forEach(function (reel, i) {
        var secs = 1.3 + i * 0.45;
        var dest = (4 + i * 3) * nCases + target;
        if (nudge && i === 2) dest += 1;
        setPos(reel, dest, secs);
        longest = Math.max(longest, secs);
      });

      setTimeout(function () {
        if (nudge) {
          slotOut.textContent = "Bijna. Even een kleine correctie…";
          setTimeout(function () {
            setPos(reels[2], reels[2].pos - 1, 0.35);
            setTimeout(function () { land(target); }, 450);
          }, 650);
        } else {
          land(target);
        }
      }, longest * 1000 + 80);
    });
  }

  /* ---------- werkwijze: de knop ---------- */
  var knop = document.querySelector("[data-knop]");
  if (knop) {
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
  }

  /* ---------- contact: de bestelbon ---------- */
  var form = document.querySelector("[data-bon]");
  if (form) {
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
  }

  /* ---------- team: portretten, tot aan de kin ---------- */
  function face(o) {
    var hair = o.hair, skin = o.skin, bg = o.bg, style = o.style || "bob";
    var back = style === "bob" ? '<path d="M28 200 L28 96 C28 38 66 8 100 8 C134 8 172 38 172 96 L172 200 Z" fill="' + hair + '"/>' : "";
    var top = style === "short"
      ? '<path d="M44 124 C38 56 70 28 100 28 C132 28 164 54 156 124 C150 92 128 76 100 78 C74 78 52 94 44 124 Z" fill="' + hair + '"/>'
      : style === "bun"
        ? '<circle cx="100" cy="22" r="22" fill="' + hair + '"/><path d="M46 116 C44 58 72 36 100 36 C130 36 158 58 154 116 C142 86 122 72 100 72 C78 72 58 86 46 116 Z" fill="' + hair + '"/>'
        : '<path d="M44 112 C44 58 70 38 100 38 C130 38 156 58 156 112 C146 96 124 88 100 90 C78 88 56 96 44 112 Z" fill="' + hair + '"/>';
    var glasses = o.glasses ? '<g fill="none" stroke="#1d1a17" stroke-width="3"><circle cx="80" cy="131" r="13"/><circle cx="120" cy="131" r="13"/><path d="M93 131 h14"/></g>' : "";
    var lash = o.lash === false ? "" : '<path d="M65 129 l-7 -5 M135 129 l7 -5" stroke="#1d1a17" stroke-width="3" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 200 200" role="presentation" focusable="false">' +
      '<rect width="200" height="200" fill="' + bg + '"/>' + back +
      '<path d="M100 60 C130 60 152 84 152 124 C152 168 128 200 100 200 C72 200 48 168 48 124 C48 84 70 60 100 60 Z" fill="' + skin + '"/>' +
      '<ellipse cx="74" cy="156" rx="9" ry="6" fill="#e5735f" opacity=".28"/><ellipse cx="126" cy="156" rx="9" ry="6" fill="#e5735f" opacity=".28"/>' +
      '<path d="M66 131 Q80 121 94 131 Q80 138 66 131 Z" fill="#fffaf3" stroke="#1d1a17" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M106 131 Q120 121 134 131 Q120 138 106 131 Z" fill="#fffaf3" stroke="#1d1a17" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<circle cx="' + (80 + (o.look || 0)) + '" cy="131" r="4.2" fill="#1d1a17"/><circle cx="' + (120 + (o.look || 0)) + '" cy="131" r="4.2" fill="#1d1a17"/>' +
      lash + glasses +
      '<path d="M101 140 Q97 153 103 156" fill="none" stroke="#1d1a17" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M88 172 Q100 167 112 172 Q100 182 88 172 Z" fill="' + (o.lips || "#c8324a") + '"/>' +
      top + "</svg>";
  }

  var people = {
    "sanne":   { hair: "#2a1a10", skin: "#f1c9a5", bg: "#f6dcc0", style: "bob" },
    "sanne-b": { hair: "#c8742c", skin: "#f1c9a5", bg: "#f6dcc0", style: "bob" },
    "daan":    { hair: "#3b2a1e", skin: "#e8b48f", bg: "#dfe8e6", style: "short", lash: false, lips: "#a8564a" },
    "daan-2":  { hair: "#3b2a1e", skin: "#e8b48f", bg: "#2a2a35", style: "short", lash: false, lips: "#a8564a", look: 3 },
    "fleur":   { hair: "#8a3b1c", skin: "#c98d66", bg: "#f2e2c8", style: "bun" },
    "fleur-2": { hair: "#8a3b1c", skin: "#c98d66", bg: "#ffd36b", style: "bun", look: -3 },
    "joost":   { hair: "#6b5a45", skin: "#f0c7a2", bg: "#e7e1f6", style: "short", lash: false, glasses: true, lips: "#b2554b" },
    "lisa":    { hair: "#1d1a17", skin: "#8d5a3b", bg: "#f6dcc0", style: "bob", lips: "#7d2234" }
  };
  document.querySelectorAll("[data-face]").forEach(function (el) {
    var p = people[el.getAttribute("data-face")];
    if (p) el.innerHTML = face(p);
  });
})();
