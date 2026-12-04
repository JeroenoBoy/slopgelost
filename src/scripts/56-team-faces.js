/* Team: portraits, cropped at the chin, drawn as inline SVG. */
(function () {
  "use strict";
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
