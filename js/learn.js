/* Learning Center and Reading Adventure. Results are kept in this browser, per account. */
(function () {
  const DATA = window.LT_LEARN || {}, STORIES = (window.LT_STORIES || []).filter((s) => DATA[s.id]);
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const user = window.LT_PROFILE_KEY || get("lt_user", null) || "guest";
  const mine = (k) => get(k, {})[user] ?? (k === "lt_game" ? 0 : {});
  const save = (k, v) => { const all = get(k, {}); all[user] = v; localStorage.setItem(k, JSON.stringify(all)); };
  const el = (tag, text, props) => { const n = document.createElement(tag); if (text) n.textContent = text; return Object.assign(n, props || {}); };
  const $ = (s) => document.querySelector(s);
  const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);

  function quiz() {
    const box = $("[data-quiz]"), pick = el("select", "", { className: "filter" }); pick.setAttribute("aria-label", "Choose a story");
    STORIES.forEach((s) => pick.add(new Option(s.title, s.id)));
    const start = el("button", "Start quiz", { type: "button", className: "btn" }), stage = el("div"), past = el("p", "", { className: "results__count" });
    box.append(pick, " ", start, stage, past);
    const showPast = () => { const r = mine("lt_quiz")[pick.value]; past.textContent = r ? `Your best score: ${r.score} of ${r.total}` : "You haven't taken this quiz yet."; };
    pick.onchange = () => { stage.textContent = ""; showPast(); render(); }; showPast();
    start.onclick = () => {
      const qs = DATA[pick.value].quiz; let i = 0, score = 0;
      const ask = () => {
        stage.textContent = "";
        if (i >= qs.length) {
          const all = mine("lt_quiz"), old = all[pick.value];
          if (!old || score >= old.score) all[pick.value] = { score, total: qs.length, t: Date.now() };
          save("lt_quiz", all); showPast(); render();
          return stage.append(el("h3", `You scored ${score} of ${qs.length}${score === qs.length ? " 🌟" : ""}`));
        }
        const q = qs[i], fb = el("p", "", { className: "results__count" }); fb.setAttribute("aria-live", "polite");
        const opts = el("div", "", { className: "filters" });
        q.o.forEach((text, n) => { const b = el("button", text, { type: "button", className: "filter" });
          b.onclick = () => { opts.querySelectorAll("button").forEach((x) => (x.disabled = true)); const ok = n === q.a; if (ok) score++;
            b.setAttribute("aria-pressed", "true"); fb.textContent = ok ? "✅ Correct!" : "Not quite. The answer is: " + q.o[q.a];
            const next = el("button", i + 1 < qs.length ? "Next question" : "See my score", { type: "button", className: "btn" }); next.onclick = () => { i++; ask(); }; stage.append(next); next.focus(); };
          opts.append(b); });
        stage.append(el("p", `Question ${i + 1} of ${qs.length}`, { className: "results__count" }), el("h3", q.q), opts, fb);
      };
      ask();
    };
    // Vocabulary for the chosen story
    const vocab = $("[data-vocab]"), vlist = el("dl");
    const drawVocab = () => { vlist.textContent = ""; DATA[pick.value].vocab.forEach(([w, m]) => vlist.append(el("dt", w, { style: "font-weight:700;margin-top:8px" }), el("dd", m))); };
    vocab.append(vlist); pick.addEventListener("change", drawVocab); drawVocab();
  }

  function game() {
    const box = $("[data-game]"), words = STORIES.flatMap((s) => DATA[s.id].vocab), best = el("p", "", { className: "results__count" });
    const stage = el("div"), start = el("button", "Play word match", { type: "button", className: "btn" });
    const showBest = () => (best.textContent = `Best score: ${mine("lt_game")} of 5`); showBest();
    box.append(start, best, stage);
    start.onclick = () => {
      const rounds = shuffle(words).slice(0, 5); let i = 0, score = 0;
      const next = () => {
        stage.textContent = "";
        if (i >= 5) { if (score > mine("lt_game")) save("lt_game", score); showBest(); return stage.append(el("h3", `You matched ${score} of 5${score === 5 ? " 🌟" : ""}`)); }
        const [word, meaning] = rounds[i], opts = shuffle([word, ...shuffle(words.map((w) => w[0]).filter((w) => w !== word)).slice(0, 2)]);
        const row = el("div", "", { className: "filters" }), fb = el("p", "", { className: "results__count" }); fb.setAttribute("aria-live", "polite");
        opts.forEach((o) => { const b = el("button", o, { type: "button", className: "filter" });
          b.onclick = () => { row.querySelectorAll("button").forEach((x) => (x.disabled = true)); const ok = o === word; if (ok) score++; fb.textContent = ok ? "✅ Yes!" : "It was: " + word;
            const n = el("button", i < 4 ? "Next" : "Finish", { type: "button", className: "btn" }); n.onclick = () => { i++; next(); }; stage.append(n); n.focus(); };
          row.append(b); });
        stage.append(el("p", `Round ${i + 1} of 5`, { className: "results__count" }), el("h3", "Which word means: " + meaning + "?"), row, fb);
      };
      next();
    };
  }

  function render() {
    const quizzes = mine("lt_quiz"), done = Object.keys(mine("lt_done")), bestGame = mine("lt_game");
    const doneIn = (cat) => done.filter((id) => (window.LT_STORIES.find((s) => s.id === id) || {}).category === cat).length;
    const badges = [
      [Object.keys(quizzes).length >= 1, "🧠 First quiz"], [Object.values(quizzes).some((r) => r.score === r.total), "🌟 Perfect score"],
      [Object.keys(quizzes).length >= STORIES.length, "🎓 Quiz master (all quizzes taken)"], [bestGame === 5, "🔤 Word wizard"],
      [done.length >= 1, "📖 First story finished"], [done.length >= 3, "📚 Bookworm (3 finished)"], [done.length >= 10, "🏆 Story champion (10 finished)"]];
    const list = $("[data-badges]"); list.textContent = "";
    badges.forEach(([on, t]) => list.append(el("li", (on ? "✅ " : "🔒 ") + t, { style: on ? "" : "opacity:.55" })));
    // Adventure map: places unlock as you finish stories
    const places = [["🌙", "Moon Pond", "bedtime", 0, 90, 230], ["🏮", "Lantern Village", "kindness", 1, 230, 90], ["☁️", "Cloud Garden", "magic", 2, 370, 220], ["🌊", "River Valley", "adventure", 3, 480, 90], ["🏰", "Haunted Hollow", "horror", 5, 540, 230]];
    const map = $("[data-map]");
    const pts = places.map((p) => `${p[4]},${p[5]}`).join(" ");
    map.innerHTML = `<polyline points="${pts}" fill="none" stroke="var(--primary)" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round" opacity=".5"/>` +
      places.map(([icon, name, cat, need, x, y]) => { const open = done.length >= need;
        return `<a href="${open ? "explore.html?category=" + cat : "#"}" aria-label="${name}${open ? "" : ", locked"}" ${open ? "" : 'aria-disabled="true"'}>
          <g opacity="${open ? 1 : 0.4}"><circle cx="${x}" cy="${y}" r="30" fill="var(--secondary)" stroke="var(--primary)" stroke-width="2"/>
          <text x="${x}" y="${y + 9}" font-size="28" text-anchor="middle">${open ? icon : "🔒"}</text>
          <text x="${x}" y="${y + 52}" font-size="14" font-weight="700" text-anchor="middle" fill="currentColor">${name}</text>
          ${open ? "" : `<text x="${x}" y="${y + 69}" font-size="11" text-anchor="middle" fill="currentColor">finish ${need} stor${need === 1 ? "y" : "ies"}</text>`}</g></a>`; }).join("");
    const miles = [1, 3, 5, 10], next = miles.find((m) => done.length < m);
    const n = (k) => `${k} ${k === 1 ? "story" : "stories"}`;
    $("[data-progress]").textContent = `Stories finished: ${done.length}. ` + (next ? `Next milestone: ${n(next)}.` : "You reached every milestone! 🏆") + " Finishing stories opens new places on the map.";
    // Reading comprehension summary by category
    $("[data-cats]").textContent = ["bedtime", "kindness", "magic", "adventure", "horror"].map((c) => `${c}: ${doneIn(c)}`).join(" · ");
  }
  document.addEventListener("DOMContentLoaded", () => { quiz(); game(); render(); });
})();
