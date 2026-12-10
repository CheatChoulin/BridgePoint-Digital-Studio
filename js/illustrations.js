/* Little Tales — original storybook illustrations drawn as inline SVG.
   Each call gets unique gradient ids so many can live on one page. */
(function () {
  let uid = 0;

  const star = (cx, cy, r, fill, rot = -90) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const rad = (rot + i * 36) * Math.PI / 180;
      const rr = i % 2 === 0 ? r : r * 0.45;
      pts.push((cx + rr * Math.cos(rad)).toFixed(1) + "," + (cy + rr * Math.sin(rad)).toFixed(1));
    }
    return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
  };

  const sparkles = (list, fill) => list.map(([x, y, r]) => star(x, y, r, fill)).join("");

  // Round, leafy autumn tree
  const tree = (x, y, s, leaf, leaf2, trunk = "#5b3a26") => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-7 0 L-5 -70 Q0 -78 5 -70 L7 0 Z" fill="${trunk}"/>
      <path d="M0 -55 L-22 -82 M0 -62 L18 -90" stroke="${trunk}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="-28" cy="-92" r="30" fill="${leaf2}"/>
      <circle cx="26" cy="-98" r="32" fill="${leaf2}"/>
      <circle cx="0" cy="-118" r="36" fill="${leaf}"/>
      <circle cx="-34" cy="-110" r="24" fill="${leaf}"/>
      <circle cx="34" cy="-122" r="22" fill="${leaf}"/>
    </g>`;

  // Pointed pine tree
  const pine = (x, y, s, fill) => `
    <g transform="translate(${x} ${y}) scale(${s})" fill="${fill}">
      <rect x="-4" y="-14" width="8" height="16"/>
      <polygon points="0,-110 -26,-60 26,-60"/>
      <polygon points="0,-88 -34,-34 34,-34"/>
      <polygon points="0,-62 -42,-10 42,-10"/>
    </g>`;

  const wrap = (label, defs, body) =>
    `<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${body}</svg>`;

  const skyGrad = (id, a, b) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const glowGrad = (id, c, o = 0.75) =>
    `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;

  /* ---------- The Fox and the Moon ---------- */
  function fox(label) {
    const p = "f" + (++uid);
    return wrap(label,
      skyGrad(p + "s", "#f6dfad", "#e3a560") + glowGrad(p + "g", "#fff6d8", 0.9),
      `<rect width="600" height="400" fill="url(#${p}s)"/>
       <circle cx="440" cy="110" r="110" fill="url(#${p}g)"/>
       <circle cx="440" cy="110" r="52" fill="#fff3cf"/>
       <circle cx="425" cy="98" r="9" fill="#f3dfae" opacity=".7"/>
       <circle cx="458" cy="124" r="6" fill="#f3dfae" opacity=".7"/>
       <path d="M0 250 Q120 200 240 235 T600 220 V400 H0Z" fill="#cf8f55"/>
       <path d="M0 280 Q160 245 320 270 T600 262 V400 H0Z" fill="#b06a3d"/>
       ${pine(330, 272, .55, "#8a4a32")}${pine(370, 270, .45, "#8a4a32")}${pine(520, 266, .6, "#8a4a32")}
       ${tree(70, 330, 1.25, "#9b2f3c", "#7c2433")}
       ${tree(565, 340, 1.1, "#a8423f", "#862f36")}
       <path d="M0 315 Q150 290 300 305 T600 300 V400 H0Z" fill="#6f4a2d"/>
       <ellipse cx="400" cy="345" rx="150" ry="28" fill="#edcf98"/>
       <ellipse cx="400" cy="345" rx="150" ry="28" fill="none" stroke="#8f5a35" stroke-width="3" opacity=".5"/>
       <ellipse cx="430" cy="343" rx="26" ry="8" fill="#fff3cf"/>
       <!-- fox -->
       <g>
         <path d="M196 322 C140 326 120 282 150 258 C160 286 186 298 214 302 Z" fill="#d9692b"/>
         <path d="M150 258 C138 270 138 288 150 300 C156 286 156 272 150 258Z" fill="#fff4e4"/>
         <ellipse cx="230" cy="300" rx="34" ry="42" fill="#d9692b"/>
         <ellipse cx="250" cy="304" rx="14" ry="28" fill="#fbe7cf"/>
         <rect x="236" y="330" width="9" height="16" rx="4" fill="#3b2620"/>
         <rect x="252" y="330" width="9" height="16" rx="4" fill="#3b2620"/>
         <polygon points="232,256 254,226 296,244 256,268" fill="#d9692b"/>
         <polygon points="256,268 296,244 270,262" fill="#fbe7cf"/>
         <polygon points="238,244 240,212 256,234" fill="#d9692b"/>
         <polygon points="243,238 244,222 251,234" fill="#3b2620"/>
         <polygon points="252,232 262,204 268,232" fill="#d9692b"/>
         <circle cx="268" cy="244" r="3.4" fill="#3b2620"/>
         <circle cx="296" cy="244" r="4" fill="#3b2620"/>
       </g>
       ${sparkles([[330, 70, 6], [520, 200, 5], [250, 120, 4], [560, 60, 5]], "#fff6dc")}`);
  }

  /* ---------- The Lantern in the Rain ---------- */
  function lantern(label) {
    const p = "l" + (++uid);
    let rain = "";
    for (let i = 0; i < 70; i++) {
      const x = (i * 53) % 620 - 10, y = (i * 97) % 380;
      rain += `<line x1="${x}" y1="${y}" x2="${x - 7}" y2="${y + 20}"/>`;
    }
    return wrap(label,
      skyGrad(p + "s", "#5b2b40", "#b8694e") + glowGrad(p + "g", "#ffd98a", 0.8),
      `<rect width="600" height="400" fill="url(#${p}s)"/>
       <path d="M0 250 L40 250 L40 215 L70 190 L100 215 L100 250 L130 250 L130 225 L160 200 L190 225 L190 250 L600 250 V400 H0Z" fill="#4a2333"/>
       <rect x="60" y="222" width="12" height="14" fill="#f3b766"/><rect x="150" y="228" width="12" height="12" fill="#f3b766"/>
       <path d="M0 290 Q200 265 600 285 V400 H0Z" fill="#6a3a3c"/>
       <path d="M220 400 Q300 300 330 290 Q360 300 440 400Z" fill="#8c5a45"/>
       <ellipse cx="300" cy="360" rx="40" ry="7" fill="#ffd98a" opacity=".45"/>
       <ellipse cx="385" cy="335" rx="26" ry="5" fill="#ffd98a" opacity=".35"/>
       <circle cx="380" cy="190" r="150" fill="url(#${p}g)"/>
       <!-- post -->
       <rect x="452" y="110" width="12" height="230" fill="#3b2620"/>
       <path d="M458 116 H390" stroke="#3b2620" stroke-width="8" stroke-linecap="round"/>
       <line x1="392" y1="118" x2="392" y2="140" stroke="#3b2620" stroke-width="3"/>
       <!-- lantern -->
       <path d="M378 148 Q392 132 406 148" fill="none" stroke="#7a4a1f" stroke-width="4"/>
       <rect x="366" y="146" width="52" height="12" rx="3" fill="#c17b34"/>
       <rect x="370" y="158" width="44" height="62" rx="6" fill="#ffe1a1"/>
       <rect x="370" y="158" width="44" height="62" rx="6" fill="none" stroke="#c17b34" stroke-width="5"/>
       <line x1="392" y1="160" x2="392" y2="218" stroke="#c17b34" stroke-width="3"/>
       <ellipse cx="392" cy="196" rx="7" ry="11" fill="#f39b3b"/>
       <rect x="364" y="220" width="56" height="10" rx="3" fill="#c17b34"/>
       <!-- mice -->
       <g fill="#d8c3ae">
         <ellipse cx="240" cy="330" rx="16" ry="11"/><circle cx="254" cy="322" r="8"/><circle cx="252" cy="314" r="4"/>
         <ellipse cx="275" cy="340" rx="14" ry="10"/><circle cx="288" cy="333" r="7"/><circle cx="287" cy="326" r="3.5"/>
         <ellipse cx="208" cy="342" rx="12" ry="9"/><circle cx="219" cy="336" r="6"/><circle cx="218" cy="330" r="3"/>
       </g>
       <path d="M224 330 q-12 6 -20 -2 M260 340 q-10 6 -18 0 M196 342 q-8 4 -14 -2" stroke="#d8c3ae" stroke-width="2" fill="none"/>
       <g stroke="#ffe9cf" stroke-width="2" stroke-linecap="round" opacity=".45">${rain}</g>`);
  }

  /* ---------- Mina and the Cloud Garden ---------- */
  function cloud(label) {
    const p = "c" + (++uid);
    const flower = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M0 0 V-26" stroke="#5f7d3e" stroke-width="3"/>
      <circle cx="-6" cy="-30" r="6" fill="${c}"/><circle cx="6" cy="-30" r="6" fill="${c}"/>
      <circle cx="0" cy="-37" r="6" fill="${c}"/><circle cx="0" cy="-24" r="6" fill="${c}"/>
      <circle cx="0" cy="-30" r="4" fill="#f6d36b"/></g>`;
    return wrap(label,
      skyGrad(p + "s", "#f9e8cf", "#e7bf97") + glowGrad(p + "g", "#fffaf0", 0.9),
      `<rect width="600" height="400" fill="url(#${p}s)"/>
       <circle cx="110" cy="90" r="90" fill="url(#${p}g)"/>
       <circle cx="110" cy="90" r="34" fill="#fff4d9"/>
       <path d="M60 400 C90 330 40 300 80 250 C110 215 90 190 120 170" fill="none" stroke="#6e8b46" stroke-width="10" stroke-linecap="round"/>
       <ellipse cx="96" cy="300" rx="16" ry="8" fill="#7f9c52" transform="rotate(-30 96 300)"/>
       <ellipse cx="70" cy="240" rx="14" ry="7" fill="#7f9c52" transform="rotate(25 70 240)"/>
       <g fill="#fffaf1">
         <circle cx="200" cy="300" r="50"/><circle cx="270" cy="270" r="66"/><circle cx="350" cy="280" r="60"/>
         <circle cx="430" cy="300" r="52"/><circle cx="490" cy="320" r="40"/><rect x="160" y="300" width="370" height="70" rx="35"/>
       </g>
       <g fill="#f3e3cf" opacity=".8"><rect x="170" y="335" width="350" height="35" rx="18"/></g>
       ${flower(220, 262, "#792f42")}${flower(250, 222, "#c17b34", 1.1)}${flower(300, 214, "#d9708a")}
       ${flower(400, 228, "#792f42", 1.1)}${flower(440, 258, "#c17b34")}${flower(470, 286, "#d9708a", .9)}
       <!-- Mina -->
       <g transform="translate(345 222)">
         <circle cx="0" cy="-58" r="18" fill="#4a2b25"/>
         <path d="M-16 -56 Q-24 -30 -14 -24 M16 -56 Q24 -30 14 -24" stroke="#4a2b25" stroke-width="7" stroke-linecap="round" fill="none"/>
         <circle cx="0" cy="-54" r="14" fill="#e7b48f"/>
         <path d="M-14 -60 Q0 -76 14 -60 Q8 -66 0 -64 Q-8 -66 -14 -60Z" fill="#4a2b25"/>
         <circle cx="-5" cy="-54" r="1.8" fill="#3b2620"/><circle cx="5" cy="-54" r="1.8" fill="#3b2620"/>
         <path d="M-4 -48 Q0 -45 4 -48" stroke="#a24b4b" stroke-width="1.6" fill="none"/>
         <path d="M-8 -40 L-22 4 H22 L8 -40Z" fill="#792f42"/>
         <path d="M8 -34 L30 -22" stroke="#e7b48f" stroke-width="6" stroke-linecap="round"/>
         <rect x="-12" y="4" width="6" height="12" rx="3" fill="#e7b48f"/><rect x="6" y="4" width="6" height="12" rx="3" fill="#e7b48f"/>
         <g transform="translate(30 -26)">
           <path d="M0 0 H20 V18 H0Z" fill="#c17b34"/><path d="M20 4 L34 -6" stroke="#c17b34" stroke-width="4"/>
           <path d="M2 0 Q10 -12 18 0" stroke="#8f5a28" stroke-width="3" fill="none"/>
           <g fill="#8fc4d6"><circle cx="38" cy="0" r="2"/><circle cx="42" cy="6" r="2"/><circle cx="36" cy="8" r="2"/></g>
         </g>
       </g>
       ${sparkles([[520, 80, 7], [470, 140, 4], [220, 120, 5], [560, 180, 4]], "#ffffff")}`);
  }

  /* ---------- The Rabbit and the River ---------- */
  function rabbit(label) {
    const p = "r" + (++uid);
    return wrap(label,
      skyGrad(p + "s", "#f7e0b0", "#eab276") + skyGrad(p + "w", "#7fa8a6", "#4f7f80"),
      `<rect width="600" height="400" fill="url(#${p}s)"/>
       <circle cx="480" cy="90" r="40" fill="#fbecc4"/>
       <path d="M0 200 Q150 150 300 190 T600 175 V400 H0Z" fill="#c58d57"/>
       ${tree(520, 230, .7, "#a8423f", "#862f36")}${tree(80, 225, .8, "#9b2f3c", "#7c2433")}
       <path d="M0 230 Q200 205 600 225 V400 H0Z" fill="#94a561"/>
       <path d="M0 268 Q300 240 600 262 V360 Q300 335 0 365Z" fill="url(#${p}w)"/>
       <g stroke="#cfe3dd" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8">
         <path d="M40 300 q15 -8 30 0 M130 320 q15 -8 30 0 M470 290 q15 -8 30 0 M520 325 q15 -8 30 0 M90 345 q12 -6 24 0"/>
       </g>
       <path d="M0 360 Q300 335 600 360 V400 H0Z" fill="#7c8f4c"/>
       <!-- raft -->
       <g transform="translate(300 312)">
         <rect x="-90" y="-12" width="180" height="14" rx="7" fill="#8a5a35"/>
         <rect x="-86" y="0" width="172" height="14" rx="7" fill="#74482a"/>
         <path d="M-60 -12 V-110" stroke="#5b3a26" stroke-width="5"/>
         <path d="M-58 -106 Q-10 -84 -58 -40Z" fill="#fff4e4" stroke="#e7d2b2" stroke-width="2"/>
         <path d="M-60 -110 L-36 -102 L-60 -94Z" fill="#792f42"/>
         <!-- Pip -->
         <ellipse cx="18" cy="-34" rx="30" ry="24" fill="#efe5d8"/>
         <circle cx="44" cy="-58" r="18" fill="#efe5d8"/>
         <ellipse cx="38" cy="-94" rx="7" ry="24" fill="#efe5d8" transform="rotate(-12 38 -94)"/>
         <ellipse cx="38" cy="-94" rx="3" ry="16" fill="#e8a7a7" transform="rotate(-12 38 -94)"/>
         <ellipse cx="54" cy="-92" rx="7" ry="22" fill="#efe5d8" transform="rotate(14 54 -92)"/>
         <ellipse cx="54" cy="-92" rx="3" ry="14" fill="#e8a7a7" transform="rotate(14 54 -92)"/>
         <circle cx="51" cy="-60" r="3" fill="#3b2620"/>
         <circle cx="61" cy="-54" r="3" fill="#d98a8a"/>
         <circle cx="-12" cy="-36" r="9" fill="#ffffff"/>
         <ellipse cx="30" cy="-12" rx="12" ry="6" fill="#e2d5c5"/>
       </g>
       ${sparkles([[380, 60, 5], [200, 90, 4]], "#fffbe9")}`);
  }

  /* ---------- The Bear Who Couldn't Sleep ---------- */
  function bear(label) {
    const p = "b" + (++uid);
    let snow = "";
    for (let i = 0; i < 40; i++) snow += `<circle cx="${(i * 71) % 600}" cy="${(i * 43) % 300}" r="${1.5 + (i % 3)}"/>`;
    return wrap(label,
      skyGrad(p + "s", "#2f1e35", "#7a3e4f") + glowGrad(p + "g", "#ffe9bf", 0.6),
      `<rect width="600" height="400" fill="url(#${p}s)"/>
       <circle cx="470" cy="85" r="80" fill="url(#${p}g)"/>
       <circle cx="470" cy="85" r="36" fill="#fff0cc"/>
       <circle cx="486" cy="74" r="32" fill="#3f2639"/>
       ${sparkles([[90, 60, 6], [180, 110, 4], [300, 50, 5], [380, 140, 3], [560, 160, 4], [40, 160, 3]], "#fff3d6")}
       ${pine(60, 290, .9, "#3d2733")}${pine(130, 300, .7, "#4a2f3a")}${pine(560, 295, .95, "#3d2733")}${pine(500, 300, .6, "#4a2f3a")}
       <path d="M0 290 Q300 255 600 285 V400 H0Z" fill="#f4e8d6"/>
       <path d="M150 300 Q240 170 360 300Z" fill="#6a4a46"/>
       <path d="M190 300 Q250 215 320 300Z" fill="#2a1a24"/>
       <path d="M0 330 Q300 300 600 325 V400 H0Z" fill="#fff8ec"/>
       <!-- Bramble -->
       <g transform="translate(380 330)">
         <ellipse cx="0" cy="-30" rx="40" ry="38" fill="#8a5a3c"/>
         <ellipse cx="0" cy="-22" rx="24" ry="24" fill="#b8865e"/>
         <circle cx="0" cy="-86" r="30" fill="#8a5a3c"/>
         <circle cx="-22" cy="-110" r="10" fill="#8a5a3c"/><circle cx="22" cy="-110" r="10" fill="#8a5a3c"/>
         <circle cx="-22" cy="-110" r="5" fill="#b8865e"/><circle cx="22" cy="-110" r="5" fill="#b8865e"/>
         <ellipse cx="0" cy="-76" rx="13" ry="10" fill="#c99c74"/>
         <ellipse cx="0" cy="-80" rx="5" ry="3.5" fill="#3b2620"/>
         <circle cx="-11" cy="-92" r="5" fill="#fff"/><circle cx="11" cy="-92" r="5" fill="#fff"/>
         <circle cx="-11" cy="-92" r="2.6" fill="#3b2620"/><circle cx="11" cy="-92" r="2.6" fill="#3b2620"/>
         <ellipse cx="-26" cy="0" rx="14" ry="9" fill="#7a4d32"/><ellipse cx="26" cy="0" rx="14" ry="9" fill="#7a4d32"/>
         <path d="M-40 -40 Q-60 -20 -30 -12" stroke="#7a4d32" stroke-width="14" stroke-linecap="round" fill="none"/>
         <path d="M38 -44 Q58 -64 46 -80" stroke="#7a4d32" stroke-width="14" stroke-linecap="round" fill="none"/>
       </g>
       <g fill="#ffffff" opacity=".8">${snow}</g>`);
  }

  /* ---------- The Dragon's Pocket ---------- */
  function dragon(label) {
    const p = "d" + (++uid);
    return wrap(label,
      skyGrad(p + "s", "#f3d6a4", "#d98d5c") + glowGrad(p + "g", "#ffe08a", 0.95),
      `<rect width="600" height="400" fill="url(#${p}s)"/>
       <g fill="#b26a45" opacity=".75">
         <rect x="70" y="160" width="26" height="70"/><polygon points="66,160 83,128 100,160"/>
         <rect x="96" y="185" width="60" height="45"/><rect x="150" y="150" width="26" height="80"/><polygon points="146,150 163,116 180,150"/>
         <rect x="104" y="176" width="8" height="9"/><rect x="122" y="176" width="8" height="9"/><rect x="140" y="176" width="8" height="9"/>
       </g>
       <path d="M0 230 L120 150 L220 220 L330 120 L460 210 L540 160 L600 200 V400 H0Z" fill="#a85f3d"/>
       <path d="M330 120 L360 145 L340 150 L320 140Z" fill="#fff1dc"/>
       <path d="M0 300 Q300 250 600 290 V400 H0Z" fill="#7d4a33"/>
       ${pine(40, 320, .6, "#5b3329")}${pine(560, 315, .7, "#5b3329")}
       <!-- Ember -->
       <g transform="translate(320 300)">
         <path d="M-40 -10 C-110 0 -130 -40 -100 -60 C-110 -30 -80 -24 -50 -30Z" fill="#6e8b57"/>
         <polygon points="-104,-58 -118,-74 -96,-68" fill="#792f42"/>
         <path d="M-10 -80 C-60 -150 -110 -120 -120 -90 C-90 -100 -70 -86 -60 -70 C-50 -90 -30 -90 -10 -70Z" fill="#9e3d4e"/>
         <ellipse cx="0" cy="-40" rx="48" ry="50" fill="#6e8b57"/>
         <ellipse cx="6" cy="-30" rx="30" ry="36" fill="#ecd59f"/>
         <g stroke="#d6bb7d" stroke-width="2"><line x1="-20" y1="-50" x2="30" y2="-50"/><line x1="-22" y1="-36" x2="34" y2="-36"/></g>
         <circle cx="20" cy="-108" r="32" fill="#6e8b57"/>
         <ellipse cx="44" cy="-98" rx="20" ry="14" fill="#7f9c66"/>
         <circle cx="50" cy="-102" r="2.4" fill="#3b2620"/><circle cx="58" cy="-98" r="2.4" fill="#3b2620"/>
         <polygon points="2,-134 -6,-158 12,-138" fill="#c17b34"/><polygon points="24,-138 26,-162 36,-136" fill="#c17b34"/>
         <circle cx="22" cy="-112" r="7" fill="#fff"/><circle cx="24" cy="-112" r="4" fill="#3b2620"/>
         <path d="M40 -88 Q50 -84 60 -90" stroke="#3b2620" stroke-width="2" fill="none"/>
         <ellipse cx="-24" cy="6" rx="16" ry="10" fill="#5c7748"/><ellipse cx="26" cy="6" rx="16" ry="10" fill="#5c7748"/>
         <circle cx="20" cy="-30" r="60" fill="url(#${p}g)"/>
         <path d="M-6 -22 H38 V0 Q16 10 -6 0Z" fill="#c17b34"/>
         <path d="M-6 -22 H38" stroke="#8f5a28" stroke-width="3"/>
         ${star(16, -30, 15, "#fff3b8")}
       </g>
       ${sparkles([[360, 200, 4], [300, 190, 3], [420, 170, 5], [500, 80, 5], [240, 60, 4]], "#fff6c9")}`);
  }

  /* ---------- Hero: storybook library ---------- */
  function library(label) {
    const p = "h" + (++uid);
    const books = (x, y, list) => {
      let out = "", cx = x;
      list.forEach(([w, h, c]) => { out += `<rect x="${cx}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${cx + 2}" y="${y - h + 8}" width="${w - 4}" height="3" fill="#fff3dd" opacity=".55"/>`; cx += w + 2; });
      return out;
    };
    const shelf = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="10" rx="2" fill="#7a4a2c"/>`;
    const A = ["#792f42", "#c17b34", "#5f7d3e", "#a8423f", "#e7b26b", "#6c4a7a", "#8a5a35"];
    const row = (seed) => Array.from({ length: 7 }, (_, i) => [14 + ((i + seed) * 7) % 10, 54 + ((i * 13 + seed * 5) % 22), A[(i + seed) % A.length]]);
    return wrap(label,
      skyGrad(p + "w", "#e9c491", "#f6e3c0") + skyGrad(p + "n", "#3a2240", "#7a3e55") + glowGrad(p + "g", "#ffe7a8", 0.9),
      `<rect width="600" height="400" fill="url(#${p}w)"/>
       <!-- window -->
       <path d="M215 300 V130 Q300 40 385 130 V300Z" fill="url(#${p}n)"/>
       <circle cx="330" cy="125" r="28" fill="#fff0cc"/>
       ${sparkles([[255, 150, 6], [290, 95, 4], [355, 200, 5], [250, 230, 3], [370, 165, 3]], "#fff3d6")}
       <path d="M215 300 V130 Q300 40 385 130 V300Z" fill="none" stroke="#7a4a2c" stroke-width="10"/>
       <line x1="300" y1="72" x2="300" y2="300" stroke="#7a4a2c" stroke-width="6"/>
       <line x1="215" y1="190" x2="385" y2="190" stroke="#7a4a2c" stroke-width="6"/>
       <!-- shelves left -->
       <rect x="20" y="40" width="170" height="320" rx="6" fill="#a8693f"/>
       <rect x="30" y="50" width="150" height="300" fill="#8a5233"/>
       ${books(36, 130, row(0))}${shelf(30, 130, 150)}
       ${books(36, 220, row(2))}${shelf(30, 220, 150)}
       ${books(36, 310, row(4))}${shelf(30, 310, 150)}
       <!-- shelves right -->
       <rect x="410" y="40" width="170" height="320" rx="6" fill="#a8693f"/>
       <rect x="420" y="50" width="150" height="300" fill="#8a5233"/>
       ${books(426, 130, row(1))}${shelf(420, 130, 150)}
       ${books(426, 220, row(3))}${shelf(420, 220, 150)}
       ${books(426, 310, row(5))}${shelf(420, 310, 150)}
       <!-- floor & rug -->
       <rect x="0" y="355" width="600" height="45" fill="#b9814f"/>
       <ellipse cx="300" cy="372" rx="190" ry="22" fill="#792f42"/>
       <ellipse cx="300" cy="372" rx="170" ry="16" fill="none" stroke="#c17b34" stroke-width="3" stroke-dasharray="8 6"/>
       <!-- open book -->
       <circle cx="300" cy="300" r="120" fill="url(#${p}g)"/>
       <path d="M300 352 Q250 330 200 342 V292 Q250 280 300 302Z" fill="#fff8ea"/>
       <path d="M300 352 Q350 330 400 342 V292 Q350 280 300 302Z" fill="#fdf0d8"/>
       <path d="M300 302 V352" stroke="#c9a77a" stroke-width="2"/>
       <path d="M200 342 Q250 330 300 352 Q350 330 400 342 V350 Q350 340 300 360 Q250 340 200 350Z" fill="#792f42"/>
       <g stroke="#d9bf98" stroke-width="2"><line x1="216" y1="306" x2="284" y2="314"/><line x1="216" y1="316" x2="284" y2="324"/><line x1="316" y1="314" x2="384" y2="306"/><line x1="316" y1="324" x2="384" y2="316"/></g>
       ${sparkles([[300, 255, 9], [262, 235, 5], [338, 222, 6], [300, 200, 4], [355, 262, 4], [245, 270, 4]], "#fff1b8")}`);
  }

  /* ---------- Explore banner stars ---------- */
  function bannerStars() {
    return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <circle cx="330" cy="70" r="34" fill="#f6dca8" opacity=".9"/>
      <circle cx="346" cy="60" r="30" fill="#792f42"/>
      ${sparkles([[220, 50, 7], [270, 130, 5], [380, 150, 6], [160, 120, 4], [300, 30, 4], [200, 170, 3], [370, 20, 3]], "#f0c48e")}
      <path d="M100 200 Q180 150 260 175 T400 160 V200Z" fill="#6a2839"/>
    </svg>`;
  }

  const MAP = { fox, lantern, cloud, rabbit, bear, dragon, library };

  // Card thumbnails are wide and short, so frame each scene on its character.
  const CARD_CROP = { fox: 80, lantern: 90, cloud: 40, rabbit: 90, bear: 72, dragon: 96 };

  window.LT_ART = function (name, label, opts) {
    let svg = (MAP[name] || library)(label || "");
    if (opts && opts.card && name in CARD_CROP) {
      svg = svg.replace('viewBox="0 0 600 400"', `viewBox="0 ${CARD_CROP[name]} 600 270"`);
    }
    return svg;
  };
  window.LT_BANNER = bannerStars;
})();
