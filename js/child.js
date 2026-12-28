/* Child profiles: which profile is active, and which stories it may see. Set up in parent.html. */
(function () {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const email = get("lt_user", null), kids = get("lt_children", {})[email] || [], active = get("lt_child", {})[email];
  const child = kids.find((k) => k.id === active) || null, rank = { easy: 1, medium: 2, hard: 3 };
  // Stories added in the admin dashboard (cached from the database, refreshed on each page load)
  const STORIES = window.LT_STORIES || [];
  get("lt_custom", []).forEach((c) => {
    if (!STORIES.some((s) => s.id === c.id)) STORIES.push({ id: c.id, title: c.title, category: c.category, ages: c.ages, minutes: String(c.minutes), art: c.art, artLabel: c.title,
      description: c.description, sections: c.sections, audioSrc: c.audio_url || undefined, author: c.author });
  });
  if (window.LT_SB) window.LT_SB.from("custom_stories").select("*").then(({ data }) => { if (data) localStorage.setItem("lt_custom", JSON.stringify(data)); });
  window.LT_CHILD = child;
  window.LT_PROFILE_KEY = (email || "guest") + (child ? "#" + child.id : "");   // reading data is kept per profile
  window.LT_RESTRICTED = (s) => {
    if (!child) return false;
    if (child.noHorror && s.category === "horror") return true;
    if (child.maxDiff) {
      const min = parseInt(String(s.ages || "").match(/\d+/)?.[0] ?? "5", 10);
      if (rank[min <= 4 ? "easy" : min === 5 ? "medium" : "hard"] > rank[child.maxDiff]) return true;
    }
    return false;
  };
})();
