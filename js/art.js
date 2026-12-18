/* Storybook scenes for every story: layered sky, hills, glow, patterns and a hero character. Each story gets its own palette and layout. */
(function () {
  const base = window.LT_ART, HERO = { fox: "🦊", lantern: "🏮", cloud: "☁️", rabbit: "🐰", bear: "🐻", dragon: "🐲" };
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAL = { // sky top, sky bottom, far hill, mid hill, near hill, accent
    bedtime: [["#2b2d6e", "#8a6fc7", "#5b4a9e", "#463a86", "#32296b", "#ffe9a8"], ["#1f3b73", "#6aa5d9", "#4a7fb8", "#3a68a0", "#2b5086", "#fff3c4"], ["#40306e", "#e59ac0", "#9a6bb0", "#7a5398", "#5a3d80", "#ffe1f0"]],
    magic: [["#5b2a9e", "#f08ad0", "#9b5fd0", "#7d45b8", "#5e2f9a", "#fff1a6"], ["#2a5fa8", "#9de3e0", "#4fb5b5", "#3a9a9f", "#2a7f88", "#fff7c2"], ["#7a2f8f", "#ffb36b", "#c86bb0", "#a8509a", "#843a82", "#fff0b8"]],
    adventure: [["#3a9bdc", "#bfeec9", "#6fcf8f", "#4fb877", "#379f62", "#fff2a0"], ["#f4a259", "#fde7a0", "#e9c46a", "#d9a441", "#b9832d", "#ffffff"], ["#2a9d8f", "#ffe3a3", "#72c7a8", "#4faf93", "#3a9680", "#fff5c0"]],
    kindness: [["#ff9aa8", "#ffe3b8", "#f7b7a3", "#ee9c8f", "#de8478", "#ffffff"], ["#f6c453", "#ffeec2", "#f0a35e", "#e48a4b", "#cf7340", "#fff8e0"], ["#ff8fb1", "#ffd9c0", "#f5a5b8", "#e888a0", "#d66f8a", "#fffbe8"]],
    horror: [["#2a1a3d", "#c76b4a", "#5a3a66", "#432a55", "#2e1c40", "#ffd27a"], ["#1d2a4a", "#a45c8f", "#4a4a80", "#383a6c", "#282a58", "#ffe7a0"], ["#3a1f4a", "#e8905a", "#6c4a78", "#523662", "#3b2548", "#fff0b0"]],
    knight: [["#8a2f4f", "#f5b45e", "#c9714a", "#a9573f", "#864233", "#ffe9b0"], ["#3d4f9e", "#f0c27a", "#6e7fc4", "#5667ac", "#3f4f92", "#fff1c8"], ["#5b3a8c", "#ffa8a0", "#9a6fc0", "#7d55a8", "#623f8c", "#ffe6c0"]]
  };
  const COMP = { bedtime: "🌙⭐🧸💤☁️", magic: "✨🪄🦄🔮🌈", adventure: "🧭🗺️🌊🦋🍃", kindness: "💛🌸🤝🐝🌼", horror: "🕸️🦇🕯️🌕🍂", knight: "🏰🛡️⚔️🚩🌟" };
  const MOTIF = { bedtime: "star", magic: "star", adventure: "leaf", kindness: "heart", horror: "dot", knight: "star" };
  let uid = 0;
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const star = (x, y, r, f, o = 1) => { const p = []; for (let i = 0; i < 8; i++) { const a = (i * 45 - 90) * Math.PI / 180, d = i % 2 ? r * 0.35 : r; p.push((x + d * Math.cos(a)).toFixed(1) + "," + (y + d * Math.sin(a)).toFixed(1)); } return `<polygon points="${p.join(" ")}" fill="${f}" opacity="${o}">${reduce ? "" : `<animate attributeName="opacity" values="${o};.25;${o}" dur="${2 + (x % 3)}s" repeatCount="indefinite"/>`}</polygon>`; };
  const heart = (x, y, r, f, o) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 8C-14-2-6-12 0-4 6-12 14-2 0 8Z" fill="${f}" opacity="${o}"/>`;
  const leaf = (x, y, r, f, o, rot) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${r / 10})" d="M0-10C10-4 10 6 0 10-10 6-10-4 0-10Z" fill="${f}" opacity="${o}"/>`;
  const hill = (y, amp, ph, fill, R, dots) => {
    let d = `M0 ${y}`; for (let x = 0; x <= 600; x += 20) d += `L${x} ${(y + amp * Math.sin(x / 95 + ph)).toFixed(1)}`;
    let g = `<path d="${d}V400H0Z" fill="${fill}"/>`;
    for (let i = 0; i < dots; i++) { const x = R() * 600, yy = y + amp * Math.sin(x / 95 + ph) + 14 + R() * 60; g += `<circle cx="${x.toFixed(0)}" cy="${yy.toFixed(0)}" r="${(2 + R() * 3).toFixed(1)}" fill="#fff" opacity=".18"/>`; }
    return g;
  };
  function scene(s, label, opts) {
    const R = rng(hash(s.id)), cat = PAL[s.category] ? s.category : "bedtime", pal = PAL[cat][hash(s.id) % 3], [t, b, h1, h2, h3, ac] = pal;
    const hero = HERO[s.art] || s.art.slice(2), id = "a" + ++uid, night = cat === "bedtime" || cat === "horror", moonX = 90 + R() * 420;
    let o = `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${t}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="${id}g"><stop stop-color="${ac}" stop-opacity=".95"/><stop offset=".55" stop-color="${ac}" stop-opacity=".35"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient></defs><rect width="600" height="400" fill="url(#${id}s)"/>`;
    for (let i = 0; i < 34; i++) o += star(R() * 600, R() * 230, 2 + R() * (night ? 5 : 3), "#fff", night ? 0.9 : 0.5);
    o += `<circle cx="${moonX}" cy="78" r="95" fill="url(#${id}g)"/><circle cx="${moonX}" cy="78" r="34" fill="${ac}"/>` + (night ? `<circle cx="${moonX + 13}" cy="70" r="30" fill="${t}" opacity=".35"/>` : "");
    for (let i = 0; i < 4; i++) { const x = R() * 560, y = 40 + R() * 120; o += `<g opacity=".8" fill="#fff"><ellipse cx="${x}" cy="${y}" rx="46" ry="14"/><ellipse cx="${x + 24}" cy="${y - 10}" rx="26" ry="14"/><ellipse cx="${x - 20}" cy="${y - 6}" rx="20" ry="10"/></g>`; }
    o += hill(255, 22, R() * 6, h1, R, 6) + hill(300, 18, R() * 6, h2, R, 8) + hill(340, 14, R() * 6, h3, R, 10);
    const m = MOTIF[cat];
    for (let i = 0; i < 26; i++) { const x = R() * 600, y = 20 + R() * 360, r = 4 + R() * 7, f = i % 3 ? "#fff" : ac, op = 0.25 + R() * 0.4; o += m === "heart" ? heart(x, y, r * 1.2, f, op) : m === "leaf" ? leaf(x, y, r * 1.4, f, op, R() * 360) : m === "dot" ? `<circle cx="${x}" cy="${y}" r="${r / 2}" fill="${f}" opacity="${op}"/>` : star(x, y, r, f, op); }
    o += `<circle cx="300" cy="196" r="128" fill="url(#${id}g)"/><circle cx="300" cy="196" r="92" fill="#fff" opacity=".16"/><circle cx="300" cy="196" r="92" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round" opacity=".7"/><ellipse cx="300" cy="300" rx="70" ry="10" fill="#000" opacity=".2"/>`;
    o += `<text x="300" y="200" font-size="124" text-anchor="middle" dominant-baseline="central" style="font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${hero}${reduce ? "" : `<animateTransform attributeName="transform" type="translate" values="0 0;0 -9;0 0" dur="${3 + R()}s" repeatCount="indefinite"/>`}</text>`;
    const comp = [...COMP[cat].matchAll(/\P{M}\p{M}*(?:\u200d\P{M}\p{M}*)*/gu)].map((x) => x[0]).slice(0, 5), spots = [[92, 172], [508, 168], [140, 268], [462, 262], [520, 96]];
    comp.forEach((e, i) => { const [x, y] = spots[i], rot = (R() * 30 - 15).toFixed(0); o += `<text x="${x}" y="${y}" font-size="${46 + (i % 2) * 8}" text-anchor="middle" dominant-baseline="central" transform="rotate(${rot} ${x} ${y})" style="font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${e}</text>`; });
    for (let x = 6; x < 620; x += 28) o += `<circle cx="${x}" cy="400" r="17" fill="#fff" opacity=".9"/>`;
    o += `<rect x="9" y="9" width="582" height="382" rx="22" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>`;
    return `<svg viewBox="${opts && opts.card ? "0 50 600 300" : "0 0 600 400"}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${(label || s.title).replace(/"/g, "&quot;")}">${o}</svg>`;
  }
  window.LT_ART = (name, label, opts) => {
    const s = window.LT_STORIES.find((x) => x.art === name);
    return s ? scene(s, label, opts) : base(name, label, opts);
  };
})();