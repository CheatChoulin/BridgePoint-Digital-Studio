/* Reader settings, "continue listening" and the subscription summary. Stored in this browser. */
(function () {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const user = get("lt_user", null), prefs = get("lt_prefs", {});
  const root = document.documentElement;
  const apply = () => {
    root.dataset.text = prefs.text || "normal";
    root.dataset.spacing = prefs.spacing || "normal";
    root.dataset.dys = prefs.dys ? "1" : "0";
    const liquid = prefs.glass === "liquid", glass = liquid ? 55 : Number(prefs.glass) || 0;
    root.dataset.glass = liquid ? "liquid" : String(glass);
    root.style.setProperty("--glass", (100 - glass) + "%"); // how solid the panels stay
  };
  apply();
  const el = (tag, text, attrs) => { const n = document.createElement(tag); if (text) n.textContent = text; return Object.assign(n, attrs); };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

  document.addEventListener("DOMContentLoaded", () => {
    // 0. Appearance button on every page
    const fab = el("button", "🪟", { type: "button", title: "Appearance" });
    fab.setAttribute("aria-label", "Appearance: glass effect"); fab.setAttribute("aria-expanded", "false");
    fab.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:300;width:48px;height:48px;border-radius:50%;border:1px solid var(--line);background:var(--bg);font-size:22px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.2)";
    const panel = el("div"); panel.hidden = true;
    panel.style.cssText = "position:fixed;right:16px;bottom:72px;z-index:300;padding:14px;border-radius:14px;border:1px solid var(--line);background:var(--bg);color:var(--ink,inherit);box-shadow:0 10px 30px rgba(0,0,0,.25)";
    const pick = el("select"); pick.setAttribute("aria-label", "Glass effect");
    pick.style.cssText = "padding:8px;border:1px solid var(--line);border-radius:8px;font:inherit;background:var(--bg);color:inherit";
    [["0", "Glass: Off"], ["20", "Light glass"], ["40", "Medium glass"], ["60", "Strong glass"], ["liquid", "Liquid glass"]].forEach(([v, t]) => pick.add(new Option(t, v)));
    pick.value = String(prefs.glass ?? 0);
    pick.onchange = () => { prefs.glass = isNaN(pick.value) ? pick.value : Number(pick.value); localStorage.setItem("lt_prefs", JSON.stringify(prefs)); apply(); };
    panel.append(pick);
    fab.onclick = () => { panel.hidden = !panel.hidden; fab.setAttribute("aria-expanded", String(!panel.hidden)); };
    document.body.append(panel, fab);
    // 1. Continue listening (home page)
    const grid = document.querySelector('[data-stories="featured"]'), resume = user && (get("lt_resume", {})[user] || null);
    const story = resume && (window.LT_STORIES || []).find((s) => s.id === resume.id);
    if (grid && story) {
      const a = el("a", `▶ Continue listening: ${story.title} (${fmt(resume.t)})`, { className: "btn", href: "story.html?id=" + encodeURIComponent(story.id) });
      a.style.marginBottom = "20px";
      grid.before(a);
    }
    // 2. Settings card (profile page)
    const anchor = document.getElementById("admin");
    if (!anchor) return;
    const card = el("section", "", { className: "pf-card" });
    card.append(el("h2", "Reading, listening and plan"));
    const row = (label, control) => { const l = el("label", label + " "); l.style.cssText = "display:flex;gap:12px;align-items:center;margin:10px 0"; l.append(control); return l; };
    const select = (key, options, fallback) => {
      const s = el("select"); s.style.cssText = "padding:8px;border:1px solid var(--line);border-radius:8px;font:inherit;background:var(--bg);color:inherit";
      options.forEach(([v, t]) => s.add(new Option(t, v)));
      s.value = String(prefs[key] ?? fallback);
      s.onchange = () => { prefs[key] = isNaN(s.value) ? s.value : Number(s.value); localStorage.setItem("lt_prefs", JSON.stringify(prefs)); apply(); };
      return s;
    };
    const dys = el("input", "", { type: "checkbox", checked: !!prefs.dys });
    dys.onchange = () => { prefs.dys = dys.checked; localStorage.setItem("lt_prefs", JSON.stringify(prefs)); apply(); };
    card.append(
      row("Text size", select("text", [["normal", "Normal"], ["large", "Large"], ["xl", "Extra large"]], "normal")),
      row("Line spacing", select("spacing", [["normal", "Normal"], ["loose", "Roomy"]], "normal")),
      row("Easy-to-read font", dys),
      row("Glass (transparent) effect", select("glass", [[0, "Off"], [20, "Light"], [40, "Medium"], [60, "Strong"], ["liquid", "Liquid glass"]], 0)),
      row("Default listening speed", select("speed", [[0.75, "0.75×"], [1, "1×"], [1.25, "1.25×"], [1.5, "1.5×"]], 1))
    );
    const plan = get("lt_subs", {})[user], ends = get("lt_subexp", {})[user];
    card.append(el("p", plan ? `Your plan: ${plan}${ends ? " · ends " + new Date(ends).toLocaleDateString() : ""}` : "Your plan: Free (the first stories are free). Subscribe to unlock all."));
    anchor.before(card);
  });
})();
