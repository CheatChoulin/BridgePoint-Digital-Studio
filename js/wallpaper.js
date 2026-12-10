/* Little Tales — richer scene wallpapers for the emoji stories (horror, knight, bedtime, magic, adventure, kindness) */
(function () {
  const base = window.LT_ART;
  const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const rnd = (seed) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const star = (x, y, r, f, o) => `<path d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z" fill="${f}" opacity="${o}"/>`;
  const T = {
    horror:    { sky: ["#150f2b", "#4a2a5e", "#b4536b"], orb: "#ffe9b0", ground: ["#241230", "#150a20"], fog: "#d9b8e8", spark: "#ffe9b0", glow: "#ffd27a" },
    knight:    { sky: ["#3b2160", "#b0405a", "#ffb35c"], orb: "#fff0b8", ground: ["#5c2232", "#2e0f1c"], fog: "#ffd9a8", spark: "#fff0b8", glow: "#ffd27a" },
    bedtime:   { sky: ["#0f1f4d", "#3b3a85", "#8a6bb8"], orb: "#fff6d6", ground: ["#2a2a66", "#171845"], fog: "#c9c3f0", spark: "#fff6d6", glow: "#fff0b0" },
    magic:     { sky: ["#2a1b5e", "#7a43b8", "#4ec9c0"], orb: "#fdf2ff", ground: ["#3a2a7a", "#201450"], fog: "#e6c8ff", spark: "#ffffff", glow: "#e9b8ff" },
    adventure: { sky: ["#1f6f8b", "#f2a65a", "#ffd98a"], orb: "#fff4c9", ground: ["#2f5d50", "#173a33"], fog: "#fff0cf", spark: "#fff4c9", glow: "#ffe6a0" },
    kindness:  { sky: ["#f7a8a0", "#ffd0a0", "#fff1c9"], orb: "#fffbe8", ground: ["#c0566a", "#8f3a52"], fog: "#fff6e0", spark: "#ffffff", glow: "#ffe1b0" }
  };
  function scene(s, label) {
    const t = T[s.category] || T.magic, r = rnd(hash(s.id)), g = "w-" + s.id, emoji = s.art.slice(2);
    const night = s.category !== "kindness" && s.category !== "adventure";
    const stars = Array.from({ length: night ? 26 : 8 }, () => star((r() * 560 + 20) | 0, (r() * 190 + 10) | 0, 3 + r() * 5, t.spark, (.45 + r() * .5).toFixed(2))).join("");
    const ox = 90 + r() * 420, oy = 70 + r() * 50;
    let props = "";
    if (s.category === "horror") props = [60, 530].map((x, i) => `<g stroke="#0d0618" stroke-width="${i ? 7 : 9}" fill="none" stroke-linecap="round"><path d="M${x} 400V250M${x} 290l${i ? -45 : 45} -45M${x} 270l${i ? 35 : -35} -50M${x} 330l${i ? -30 : 30} -30"/></g>`).join("");
    if (s.category === "knight") props = `<g fill="#1f0b17"><path d="M20 330V230h20v-20h20v20h20v-20h20v20h20v100Z"/><path d="M480 330V250h18v-18h18v18h18v-18h18v18h18v80Z"/></g><path d="M50 205V170l30 12-30 12" fill="#ffd27a"/><path d="M505 227V195l28 11-28 11" fill="#ffd27a"/>`;
    if (s.category === "bedtime" || s.category === "magic") props = Array.from({ length: 5 }, () => `<circle cx="${(r() * 560 + 20) | 0}" cy="${(r() * 120 + 230) | 0}" r="${3 + r() * 4}" fill="${t.glow}" opacity=".8"/>`).join("");
    if (s.category === "kindness") props = Array.from({ length: 6 }, () => `<path transform="translate(${(r() * 540 + 30) | 0} ${(r() * 120 + 40) | 0}) scale(${(.5 + r() * .6).toFixed(2)})" d="M0 10C-18-6-10-24 0-12 10-24 18-6 0 10Z" fill="#fff" opacity=".7"/>`).join("");
    return `<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label.replace(/"/g, "&quot;")}"><defs>
      <linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${t.sky[0]}"/><stop offset=".6" stop-color="${t.sky[1]}"/><stop offset="1" stop-color="${t.sky[2]}"/></linearGradient>
      <linearGradient id="${g}g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${t.ground[0]}"/><stop offset="1" stop-color="${t.ground[1]}"/></linearGradient>
      <radialGradient id="${g}o"><stop stop-color="${t.glow}" stop-opacity=".95"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient></defs>
      <rect width="600" height="400" fill="url(#${g}s)"/>${stars}
      <circle cx="${ox}" cy="${oy}" r="80" fill="url(#${g}o)"/><circle cx="${ox}" cy="${oy}" r="30" fill="${t.orb}"/>
      <path d="M0 290Q110 230 230 275T430 262T600 280V400H0Z" fill="${t.ground[0]}" opacity=".55"/>${props}
      <ellipse cx="300" cy="352" rx="300" ry="34" fill="${t.fog}" opacity=".22"/>
      <path d="M0 330Q150 295 300 325T600 315V400H0Z" fill="url(#${g}g)"/>
      <circle cx="300" cy="215" r="112" fill="url(#${g}o)"/><circle cx="300" cy="215" r="88" fill="#fff" opacity=".14"/>
      <text x="300" y="258" font-size="128" text-anchor="middle" style="filter:drop-shadow(0 8px 14px rgba(0,0,0,.4))">${emoji}</text></svg>`;
  }
  window.LT_ART = (name, label, opts) => {
    if (!name.startsWith("e:")) return base(name, label, opts);
    const s = window.LT_STORIES.find((x) => x.art === name);
    return s ? scene(s, label) : base(name, label, opts);
  };
})();
