/* Story library helpers: author, difficulty, characters, dates, popularity, recent and recommended. */
(function () {
  const STORIES = window.LT_STORIES || [];
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  const BASE = Date.UTC(2026, 0, 1);

  // Values used when the database has nothing for a story (the database copy is seeded from these).
  function derive(s, i) {
    const min = parseInt(String(s.ages || "").match(/\d+/)?.[0] ?? "5", 10);
    const name = (String(s.artLabel || "").match(/^([A-Z][a-z]+) the /) || [])[1];
    return {
      author: "Fairy Tales",
      difficulty: min <= 4 ? "easy" : min === 5 ? "medium" : "hard",
      characters: [...new Set([name, cap(String(s.art || "").replace(/-/g, " "))].filter(Boolean))],
      published: new Date(BASE + i * 3 * 864e5).toISOString(),
      views: 0
    };
  }
  const meta = get("lt_meta", {});
  STORIES.forEach((s, i) => Object.assign(s, derive(s, i), meta[s.id] || {}));

  const sb = window.LT_SB;
  if (sb) {
    sb.from("story_meta").select("story_id,author,difficulty,characters,published_at,hidden").then(({ data }) => {
      if (!data) return;
      sb.from("story_stats").select("story_id,views").then((st) => {
        const views = Object.fromEntries((st.data || []).map((r) => [r.story_id, r.views])), m = {};
        data.forEach((r) => (m[r.story_id] = Object.fromEntries(Object.entries({ author: r.author, difficulty: r.difficulty, characters: r.characters, published: r.published_at, hidden: r.hidden }).filter(([, v]) => v !== null && v !== undefined).concat([["views", views[r.story_id] || 0]]))));
        localStorage.setItem("lt_meta", JSON.stringify(m)); // used on the next page load
      });
    });
  }

  const page = location.pathname.split("/").pop();
  const recent = () => get("lt_recent", []).map((id) => STORIES.find((s) => s.id === id)).filter(Boolean);
  if (page === "story.html") {
    const id = new URLSearchParams(location.search).get("id");
    if (STORIES.some((s) => s.id === id)) {
      localStorage.setItem("lt_recent", JSON.stringify([id, ...get("lt_recent", []).filter((x) => x !== id)].slice(0, 6)));
      try { if (sb && !sessionStorage.getItem("lt_seen_" + id)) { sessionStorage.setItem("lt_seen_" + id, "1"); sb.rpc("record_view", { story: id }); } } catch (e) {}
    }
  }

  const timeOk = (s, t) => (t === "short" ? +s.minutes <= 4 : t === "medium" ? +s.minutes >= 5 && +s.minutes <= 6 : +s.minutes >= 7);
  const matches = (s, q, catName) => [s.title, s.description, s.author, catName, ...(s.characters || [])].join(" ").toLowerCase().includes(q);
  const sort = (list, how) => {
    const key = { newest: (s) => -Date.parse(s.published), oldest: (s) => Date.parse(s.published), popular: (s) => -(s.views || 0) - ((window.LT_POPULAR || []).includes(s.id) ? 0.5 : 0) }[how];
    return key ? [...list].sort((a, b) => key(a) - key(b)) : list;
  };
  const visible = STORIES.filter((s) => !s.hidden && !(window.LT_RESTRICTED && window.LT_RESTRICTED(s)));

  function recommended() {
    const seen = new Set(get("lt_recent", [])), email = get("lt_user", null);
    const liked = (get("lt_favs", {})[email] || []).concat([...seen]).map((id) => (STORIES.find((s) => s.id === id) || {}).category).filter(Boolean);
    const top = Object.entries(liked.reduce((m, c) => ((m[c] = (m[c] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1])[0]?.[0];
    const pool = visible.filter((s) => !seen.has(s.id));
    return sort(pool.filter((s) => s.category === top), "popular").concat(sort(pool.filter((s) => s.category !== top), "popular")).slice(0, 3);
  }

  function showExtras(renderList) {
    const results = document.querySelector("section.results");
    if (!results) return;
    const make = (title, list) => {
      const sec = document.createElement("section"); sec.className = "results";
      sec.innerHTML = '<div class="container"><p class="results__count"></p><div class="story-grid"></div></div>';
      sec.querySelector("p").textContent = title; renderList(sec.querySelector(".story-grid"), list); results.before(sec);
    };
    const r = recent(); if (r.length) make("Recently viewed", r.slice(0, 3));
    const rec = recommended(); if (rec.length) make("Recommended for you", rec);
  }
  const random = () => { const pool = visible; return pool[Math.floor(Math.random() * pool.length)]; };
  window.LT_LIB = { matches, timeOk, sort, showExtras, random };
})();
