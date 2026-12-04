/* Werkwijze: the single "Op de knop", custom player over a native <audio>. */
(function () {
  "use strict";
  var player = document.querySelector("[data-player]");
  if (!player) return;
  var audio = player.querySelector("[data-player-audio]");
  var toggle = player.querySelector("[data-player-toggle]");
  var label = player.querySelector("[data-player-label]");
  var seek = player.querySelector("[data-player-seek]");
  var now = player.querySelector("[data-player-now]");
  var dur = player.querySelector("[data-player-dur]");
  var seeking = false;
  var mmss = function (s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };
  var paint = function () {
    var playing = !audio.paused && !audio.ended;
    toggle.setAttribute("aria-pressed", String(playing));
    label.textContent = playing ? "Pauzeer" : (audio.currentTime > 0 && !audio.ended ? "Verder" : "Speel af");
    player.classList.toggle("playing", playing);
  };
  /* the custom controls take over from the native ones once the script runs */
  audio.removeAttribute("controls");
  player.classList.add("ready");

  toggle.addEventListener("click", function () {
    if (audio.paused || audio.ended) {
      var p = audio.play();
      if (p && p.catch) p.catch(function () { paint(); });
    } else {
      audio.pause();
    }
  });
  audio.addEventListener("loadedmetadata", function () {
    if (isFinite(audio.duration)) {
      seek.max = String(audio.duration);
      dur.textContent = mmss(audio.duration);
    }
  });
  audio.addEventListener("timeupdate", function () {
    now.textContent = mmss(audio.currentTime);
    if (!seeking) seek.value = String(audio.currentTime);
    seek.style.setProperty("--p", (audio.currentTime / (audio.duration || Number(seek.max))) * 100 + "%");
  });
  ["play", "pause", "ended"].forEach(function (ev) { audio.addEventListener(ev, paint); });
  audio.addEventListener("ended", function () { audio.currentTime = 0; });
  seek.addEventListener("input", function () {
    seeking = true;
    now.textContent = mmss(Number(seek.value));
    seek.style.setProperty("--p", (Number(seek.value) / Number(seek.max)) * 100 + "%");
  });
  seek.addEventListener("change", function () {
    audio.currentTime = Number(seek.value);
    seeking = false;
  });
})();
