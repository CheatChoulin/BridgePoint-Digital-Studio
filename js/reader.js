/* Story reader tools: progress, resume, bookmarks, sections, text size, themes, full screen, volume, auto-next. */
(function () {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const user = window.LT_PROFILE_KEY || get("lt_user", null) || "guest", id = new URLSearchParams(location.search).get("id");
  const prefs = get("lt_prefs", {});
  const savePrefs = () => localStorage.setItem("lt_prefs", JSON.stringify(prefs));
  const keyed = (k) => { const all = get(k, {}); return { all, mine: all[user] || {} }; };
  const store = (k, mine) => { const { all } = keyed(k); all[user] = mine; localStorage.setItem(k, JSON.stringify(all)); };
  const el = (tag, text, props) => { const n = document.createElement(tag); if (text) n.textContent = text; return Object.assign(n, props || {}); };
  let tries = 0;

  function init() {
    const body = document.querySelector("[data-story-body]"), secs = body ? [...body.querySelectorAll(".reading__section")] : [];
    if (!secs.length) return tries++ < 20 ? setTimeout(init, 100) : null;
    if (body.classList.contains("reading--locked")) return;           // locked story: no reader tools
    const story = (window.LT_STORIES || []).find((s) => s.id === id);
    const root = document.documentElement;

    // Toolbar, in the same chip style as the explore filters
    const bar = el("div", "", { className: "filters" });
    bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Reading tools");
    const chip = (text, label, fn) => { const b = el("button", text, { type: "button", className: "filter" }); b.setAttribute("aria-label", label); b.onclick = fn; bar.append(b); return b; };
    const words = body.innerText.trim().split(/\s+/).length, status = el("p", "", { className: "results__count" });
    const sizes = ["normal", "large", "xl"];
    const bump = (d) => { const i = Math.min(2, Math.max(0, sizes.indexOf(prefs.text || "normal") + d)); prefs.text = sizes[i]; root.dataset.text = prefs.text; savePrefs(); };
    chip("A−", "Smaller text", () => bump(-1)); chip("A+", "Larger text", () => bump(1));
    const select = (label, opts, value, onchange) => {
      const s = el("select", "", { className: "filter" }); s.setAttribute("aria-label", label);
      opts.forEach(([v, t]) => s.add(new Option(t, v))); s.value = value; s.onchange = () => onchange(s.value); bar.append(s); return s;
    };
    const theme = (v) => { v ? (body.dataset.reading = v) : delete body.dataset.reading; };
    theme(prefs.reading || "");
    select("Reading theme", [["", "Theme: default"], ["sepia", "Sepia"], ["night", "Night"]], prefs.reading || "", (v) => { prefs.reading = v; savePrefs(); theme(v); });
    chip("⛶ Full screen", "Full-screen reading", () => (document.fullscreenElement ? document.exitFullscreen() : body.requestFullscreen && body.requestFullscreen()));
    const marks = () => new Set(keyed("lt_bookmarks").mine[id] || []);
    const jump = select("Go to section", [["", "Go to section…"]], "", (v) => { secs[+v].scrollIntoView({ behavior: "smooth", block: "start" }); jump.value = ""; });
    const auto = chip("", "Play the next story automatically", () => { prefs.autonext = !prefs.autonext; savePrefs(); paint(); });
    const paint = () => { auto.textContent = "Auto-next: " + (prefs.autonext ? "on" : "off"); auto.setAttribute("aria-pressed", String(!!prefs.autonext)); }; paint();
    const vol = el("input", "", { type: "range", min: 0, max: 1, step: 0.05, value: prefs.volume ?? 1, className: "filter" });
    vol.setAttribute("aria-label", "Audio volume"); vol.style.width = "110px"; bar.append(vol);
    vol.oninput = () => { prefs.volume = Number(vol.value); savePrefs(); if (window.LT_AUDIO) window.LT_AUDIO.volume = prefs.volume; };
    body.before(status, bar);

    // Bookmarks: one per section
    secs.forEach((sec, i) => {
      const h = sec.querySelector("h2"), b = el("button", "🔖", { type: "button" });
      b.style.cssText = "margin-left:10px;border:0;background:none;cursor:pointer;font-size:.7em;vertical-align:middle";
      const paintMark = () => { const on = marks().has(i); b.style.opacity = on ? 1 : 0.35; b.setAttribute("aria-pressed", String(on)); b.setAttribute("aria-label", (on ? "Remove bookmark: " : "Bookmark: ") + h.firstChild.textContent); };
      b.onclick = () => { const m = marks(); m.has(i) ? m.delete(i) : m.add(i); const mine = keyed("lt_bookmarks").mine; mine[id] = [...m]; store("lt_bookmarks", mine); paintMark(); labelsRefresh(); };
      paintMark(); h.append(b);
    });
    const labelsRefresh = () => { const m = marks(); [...jump.options].forEach((o) => o.remove()); jump.add(new Option("Go to section…", "")); secs.forEach((s, i) => jump.add(new Option(`${i + 1}. ${s.querySelector("h2").firstChild.textContent}${m.has(i) ? " ★" : ""}`, String(i)))); jump.value = ""; };
    labelsRefresh();

    // Progress: save while reading, offer to resume
    const progress = () => { const r = body.getBoundingClientRect(), total = r.height || 1; return Math.min(1, Math.max(0, (innerHeight - r.top) / (total + innerHeight * 0.3))); };
    const saved = (keyed("lt_read").mine[id] || {}).p || 0;
    const show = (p) => (status.textContent = `About ${Math.max(1, Math.round(words / 200))} min read · ${Math.round(p * 100)}% read`);
    show(saved);
    if (saved > 0.03 && saved < 0.97) {
      const resume = el("button", `↩ Resume reading (${Math.round(saved * 100)}%)`, { type: "button", className: "filter" });
      resume.onclick = () => { scrollTo({ top: scrollY + body.getBoundingClientRect().top + saved * (body.offsetHeight + innerHeight * 0.3) - innerHeight, behavior: "smooth" }); resume.remove(); };
      bar.prepend(resume);
    }
    let best = saved, timer;
    addEventListener("scroll", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const p = progress(); show(Math.max(p, best));
        if (p > best) {
          best = p; const mine = keyed("lt_read").mine; mine[id] = { p: Math.round(p * 100) / 100, t: Date.now() }; store("lt_read", mine);
          if (p >= 0.95) { const done = keyed("lt_done").mine; if (!done[id]) { done[id] = Date.now(); store("lt_done", done); } }
        }
      }, 250);
    }, { passive: true });

    // Audio: volume, auto-next, autoplay when arriving from auto-next
    let a = 0;
    (function hook() {
      const audio = window.LT_AUDIO;
      if (!audio) return a++ < 30 ? setTimeout(hook, 100) : null;
      audio.volume = prefs.volume ?? 1;
      audio.addEventListener("ended", () => { const done = keyed("lt_done").mine; if (!done[id]) { done[id] = Date.now(); store("lt_done", done); } });
      audio.addEventListener("ended", () => {
        if (!prefs.autonext) return;
        const list = window.LT_STORIES || [], i = list.findIndex((s) => s.id === id);
        const next = list.slice(i + 1).find((s) => !s.hidden && !(window.LT_IS_LOCKED && window.LT_IS_LOCKED(s)));
        if (next) setTimeout(() => (location.href = "story.html?id=" + encodeURIComponent(next.id) + "&autoplay=1"), 2000);
      });
      if (new URLSearchParams(location.search).get("autoplay") === "1") audio.play().catch(() => {}); // the browser may require a click
    })();
  }
  document.addEventListener("DOMContentLoaded", init);
})();
