/* Cases: de projectmachine. Three reels, always a jackpot, then a scroll to that case. */
(function () {
  "use strict";
  var reduced = window.sg.reduced, scrollToEl = window.sg.scrollToEl;
  var slot = document.querySelector("[data-slot]");
  if (!slot) return;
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
      scrollToEl(c);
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
})();
