/* Profile design: accent color, banner style, avatar frame, status, pinned story, badges, card layout. */
(function () {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const email = get("lt_user", null);
  if (!email) return;
  const all = get("lt_design", {});
  const d = all[email] || {};
  const save = () => {
    all[email] = d; localStorage.setItem("lt_design", JSON.stringify(all));
    localStorage.setItem("lt_profiles", localStorage.getItem("lt_profiles") || "{}"); // lets db.js sync it
  };
  const PATTERNS = { none: "none", glow: "radial-gradient(circle at 20% 20%,rgba(255,255,255,.35),transparent 55%)",
    fade: "linear-gradient(135deg,rgba(255,255,255,.25),rgba(0,0,0,.25))", stars: "radial-gradient(rgba(255,255,255,.55) 1.5px,transparent 1.5px)" };
  const STATUS = ["", "😴", "📖", "🎧", "🌙", "✨", "🦊", "🐉", "💤", "🔥"];
  const el = (tag, text, css) => { const n = document.createElement(tag); if (text) n.textContent = text; if (css) n.style.cssText = css; return n; };
  const field = "padding:8px;border:1px solid var(--line);border-radius:8px;font:inherit;background:var(--bg);color:inherit";

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.querySelector(".pf"), banner = document.querySelector(".pf-banner"), avatar = document.querySelector(".pf-avatar");
    const grid = document.querySelector(".pf-grid"), who = document.querySelector(".pf-who");
    if (!page || !banner || !grid) return;
    // A separate layer, so it survives profile.js repainting the banner background.
    const overlay = el("div", "", "position:absolute;inset:0;z-index:0;pointer-events:none"); overlay.setAttribute("aria-hidden", "true");
    banner.prepend(overlay);
    const extra = el("p", "", "display:flex;gap:10px;flex-wrap:wrap;align-items:center"); who.append(extra);

    function apply() {
      d.accent ? page.style.setProperty("--primary", d.accent) : page.style.removeProperty("--primary");
      overlay.style.backgroundImage = PATTERNS[d.pattern || "none"];
      overlay.style.backgroundSize = d.pattern === "stars" ? "28px 28px" : "auto";
      avatar.style.boxShadow = d.frame ? `0 0 0 5px ${d.frame}` : "";
      extra.textContent = "";
      if (d.status) extra.append(el("span", d.status, "font-size:26px"));
      const story = (window.LT_STORIES || []).find((s) => s.id === d.pin);
      if (story) { const a = el("a", "📌 " + story.title, "color:inherit;font-weight:600"); a.href = "story.html?id=" + encodeURIComponent(story.id); extra.append(a); }
      document.querySelectorAll(".pf-card").forEach((c) => { c.style.display = (d.hidden || []).includes(c.dataset.cardKey) ? "none" : ""; });
    }
    // Design card
    const card = el("section", "", ""); card.className = "pf-card"; card.dataset.cardKey = "design";
    card.append(el("h2", "Design your profile"));
    const row = (label, control) => { const l = el("div", "", "display:flex;gap:12px;align-items:center;justify-content:space-between;margin:10px 0"); control.setAttribute("aria-label", label); l.append(el("span", label, "font-weight:600"), control); control.style.width = control.type === "color" ? "56px" : "auto"; control.style.maxWidth = "200px"; return l; };
    const color = (key, fallback) => { const i = el("input"); i.type = "color"; i.value = d[key] || fallback; i.oninput = () => { d[key] = i.value; save(); apply(); }; return i; };
    const select = (key, options, label) => { const s = el("select", "", field); options.forEach(([v, t]) => s.add(new Option(t, v))); s.value = d[key] || ""; s.onchange = () => { d[key] = s.value; save(); apply(); }; s.setAttribute("aria-label", label); return s; };
    card.append(
      row("Accent color", color("accent", "#792f42")),
      row("Banner style", select("pattern", [["none", "Plain"], ["glow", "Glow"], ["fade", "Fade"], ["stars", "Stars"]], "Banner style")),
      row("Avatar frame", color("frame", "#f1dfc3")),
      row("Status", select("status", STATUS.map((s) => [s, s || "None"]), "Status")),
      row("Pinned story", select("pin", [["", "None"], ...(window.LT_STORIES || []).map((s) => [s.id, s.title])], "Pinned story"))
    );
    const clearFrame = el("button", "Remove frame", field + ";cursor:pointer"); clearFrame.type = "button";
    clearFrame.onclick = () => { delete d.frame; save(); apply(); };
    const reset = el("button", "Reset design", field + ";cursor:pointer"); reset.type = "button";
    reset.onclick = () => { if (!confirm("Reset your profile design?")) return; for (const k of Object.keys(d)) delete d[k]; save(); location.reload(); };
    const layout = el("fieldset", "", "margin:12px 0;border:1px solid var(--line);border-radius:8px"); layout.append(el("legend", "Show these cards"));
    const buttons = el("div", "", "display:flex;gap:8px;flex-wrap:wrap");
    buttons.append(clearFrame, reset); card.append(layout, buttons);

    // Badges and stats card
    const favs = (get("lt_favs", {})[email] || []).length, plan = get("lt_subs", {})[email], dark = get("lt_theme", "") === "dark";
    const badges = [[favs >= 1, "💗 First favorite"], [favs >= 5, "📚 Collector (5 favorites)"], [!!get("lt_resume", {})[email], "🎧 Listener"],
      [!!plan, "⭐ Subscriber"], [dark, "🌙 Night owl"], [get("lt_lang", "en") !== "en", "🌏 Polyglot"], [!!d.pin, "📌 Curator"]];
    const stats = el("section", ""); stats.className = "pf-card"; stats.dataset.cardKey = "badges";
    stats.append(el("h2", "Badges and stats"), el("p", `Favorites: ${favs} · Plan: ${plan || "Free"} · Theme: ${dark ? "Night" : "Day"}`));
    const list = el("ul", "", "padding-left:18px;line-height:1.9");
    badges.forEach(([on, text]) => list.append(el("li", (on ? "✅ " : "🔒 ") + text.replace(/^\S+ /, (m) => m), on ? "" : "opacity:.55")));
    stats.append(list);
    grid.prepend(card, stats);

    // Cards that can be hidden (needs every card to have a key first)
    document.querySelectorAll(".pf-card").forEach((c) => { if (!c.dataset.cardKey) c.dataset.cardKey = (c.querySelector("h2")?.textContent || "").trim().toLowerCase(); });
    document.querySelectorAll(".pf-card").forEach((c) => {
      if (c === card || c.id === "admin" || !c.dataset.cardKey) return;
      const box = el("input"); box.type = "checkbox"; box.checked = !(d.hidden || []).includes(c.dataset.cardKey);
      box.onchange = () => { const h = new Set(d.hidden || []); box.checked ? h.delete(c.dataset.cardKey) : h.add(c.dataset.cardKey); d.hidden = [...h]; save(); apply(); };
      const name = c.querySelector("h2")?.textContent || c.dataset.cardKey; box.setAttribute("aria-label", "Show " + name); box.style.width = "auto"; const l = el("div", "", "display:flex;gap:10px;align-items:center;margin:6px 0"); l.append(box, el("span", name)); layout.append(l);
    });
    apply();
  });
})();
