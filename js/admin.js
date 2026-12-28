/* Admin dashboard. Every change goes through database functions that check the admin role on the server. */
(function () {
  const $ = (s) => document.querySelector(s);
  const el = (tag, text, props) => { const n = document.createElement(tag); if (text) n.textContent = text; return Object.assign(n, props || {}); };
  const field = "padding:8px;border:1px solid var(--line);border-radius:8px;font:inherit;background:var(--bg);color:inherit";
  const sb = window.LT_SB, gate = $("[data-gate]"), app = $("[data-app]");
  const say = (t) => gate.replaceChildren(el("p", t, { className: "results__count" }));
  const rpc = async (name, args) => { const { error } = await sb.rpc(name, args); if (error) { alert(error.message); return false; } return true; };
  const input = (value, w, label) => { const i = el("input", "", { value: value ?? "" }); i.style.cssText = field + ";width:" + w; i.setAttribute("aria-label", label); return i; };

  async function start() {
    if (!sb) return say("The database is not connected.");
    const { data: s } = await sb.auth.getSession();
    if (!s.session) return say("Log in with an admin account to open this page.");
    const r = await sb.rpc("is_admin");
    if (r.error || !r.data) return say("This page is for admins only.");
    gate.hidden = false; gate.textContent = ""; app.hidden = false;
    const site = Object.fromEntries(((await sb.from("site_settings").select("key,value")).data || []).map((x) => [x.key, x.value]));
    stats(); stories(new Set(Array.isArray(site.featured) ? site.featured : window.LT_FEATURED || [])); addForm();
  }

  async function stats() {
    const [st, top] = await Promise.all([sb.rpc("admin_stats"), sb.from("story_stats").select("story_id,views").order("views", { ascending: false }).limit(10)]);
    const box = $("[data-stats]");
    if (!st.error) box.append(el("p", `Accounts: ${st.data.accounts} · New this week: ${st.data.new_week} · Active subscribers: ${st.data.subscribers} · Admins: ${st.data.admins} · Banned: ${st.data.banned}`));
    const list = el("ol"); list.style.cssText = "padding-left:20px;line-height:1.9";
    (top.data || []).filter((x) => x.views > 0).forEach((x) => list.append(el("li", `${(window.LT_STORIES.find((s) => s.id === x.story_id) || {}).title || x.story_id}: ${x.views} views`)));
    box.append(el("p", "Most viewed stories", { className: "results__count" }), list.children.length ? list : el("p", "No views recorded yet."));
  }

  function stories(featured) {
    const box = $("[data-stories-admin]"), table = el("table"), head = table.createTHead().insertRow();
    table.style.cssText = "width:100%;border-collapse:collapse;text-align:left;min-width:900px";
    ["Featured", "Story", "Author", "Difficulty", "Characters", "Date", "Hidden", ""].forEach((h) => head.append(el("th", h, { style: "padding:6px" })));
    const body = table.createTBody(), custom = new Set(JSON.parse(localStorage.getItem("lt_custom") || "[]").map((c) => c.id));
    window.LT_STORIES.forEach((s) => {
      const tr = body.insertRow(); tr.style.borderTop = "1px solid var(--line)";
      const cells = Array.from({ length: 8 }, () => { const c = tr.insertCell(); c.style.padding = "6px"; return c; });
      const feat = el("input", "", { type: "checkbox", checked: featured.has(s.id), value: s.id }); feat.setAttribute("aria-label", "Featured: " + s.title); feat.dataset.feat = "1";
      cells[0].append(feat); cells[1].append(el("strong", s.title));
      if (custom.has(s.id)) { cells[1].append(el("div", "Custom story")); const del = el("button", "Delete", { type: "button" }); del.style.cssText = field + ";cursor:pointer;color:#b3261e";
        del.onclick = async () => { if (confirm(`Delete "${s.title}" permanently?`) && (await rpc("admin_delete_story", { p_id: s.id }))) { localStorage.removeItem("lt_custom"); location.reload(); } }; cells[7].append(del); return; }
      const author = input(s.author, "130px", "Author"), chars = input((s.characters || []).join(", "), "170px", "Characters");
      const diff = el("select"); diff.style.cssText = field; diff.setAttribute("aria-label", "Difficulty"); ["easy", "medium", "hard"].forEach((d) => diff.add(new Option(d, d))); diff.value = s.difficulty;
      const date = el("input", "", { type: "date", value: String(s.published).slice(0, 10) }); date.style.cssText = field; date.setAttribute("aria-label", "Publish date");
      const hid = el("input", "", { type: "checkbox", checked: !!s.hidden }); hid.setAttribute("aria-label", "Hide " + s.title);
      const save = el("button", "Save", { type: "button" }); save.style.cssText = field + ";cursor:pointer";
      save.onclick = async () => { if (await rpc("admin_save_story_meta", { p_id: s.id, p_author: author.value.trim(), p_difficulty: diff.value, p_characters: chars.value.split(",").map((x) => x.trim()).filter(Boolean), p_published: new Date(date.value || Date.now()).toISOString(), p_hidden: hid.checked })) { localStorage.removeItem("lt_meta"); save.textContent = "Saved ✓"; } };
      cells[2].append(author); cells[3].append(diff); cells[4].append(chars); cells[5].append(date); cells[6].append(hid); cells[7].append(save);
    });
    const saveFeat = el("button", "Save featured stories (up to 6)", { type: "button", className: "btn" });
    saveFeat.onclick = async () => { const ids = [...table.querySelectorAll("[data-feat]:checked")].map((c) => c.value); if (ids.length > 6) return alert("Choose at most 6."); if (await rpc("admin_set_setting", { setting_key: "featured", setting_value: ids })) alert("Saved. The home page shows them on the next load."); };
    const wrap = el("div"); wrap.style.overflowX = "auto"; wrap.append(table); box.append(saveFeat, wrap);
  }

  function addForm() {
    const f = $("[data-add-story]"), row = (label, c) => { const d = el("div"); d.style.margin = "10px 0"; d.append(el("label", label + " ", { style: "display:block;font-weight:600" }), c); return d; };
    const title = input("", "100%", "Title"), age = input("5–7", "100px", "Ages"), mins = input("5", "70px", "Minutes"), desc = input("", "100%", "Description"), author = input("Fairy Tales", "200px", "Author");
    const cat = el("select"); cat.style.cssText = field; ["bedtime", "magic", "adventure", "kindness", "horror", "knight"].forEach((c) => cat.add(new Option(c, c)));
    const art = el("select"); art.style.cssText = field; [...new Set(window.LT_STORIES.map((s) => s.art))].forEach((a) => art.add(new Option(a, a)));
    const text = el("textarea", "", { rows: 10, placeholder: "## A heading for the first section\nFirst paragraph.\n\nSecond paragraph.\n\n## Next section\n..." }); text.style.cssText = field + ";width:100%";
    const audio = el("input", "", { type: "file", accept: "audio/mpeg,audio/mp4,audio/wav,audio/ogg" }), pub = el("input", "", { type: "checkbox", checked: true });
    const go = el("button", "Add story", { type: "button", className: "btn" });
    f.append(row("Title", title), row("Category", cat), row("Ages", age), row("Minutes", mins), row("Short description", desc), row("Cover picture style", art), row("Author", author),
      row("Story text (## starts a section)", text), row("Audio narration (optional, MP3 up to 25 MB)", audio), row("Published", pub), go);
    go.onclick = async () => {
      const id = "c-" + title.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
      if (!title.value.trim() || id.length < 5 || !text.value.trim()) return alert("Add a title and the story text.");
      const sections = []; let cur = null;
      text.value.split(/\n\s*\n/).forEach((blk) => { const m = blk.match(/^##\s*(.+)\n?([\s\S]*)$/); if (m) { cur = { heading: m[1].trim(), paragraphs: [] }; sections.push(cur); if (m[2].trim()) cur.paragraphs.push(m[2].trim()); } else { if (!cur) { cur = { heading: "The story", paragraphs: [] }; sections.push(cur); } cur.paragraphs.push(blk.trim()); } });
      let url = "";
      if (audio.files[0]) {
        const path = `${id}-${Date.now()}.${(audio.files[0].name.split(".").pop() || "mp3").replace(/[^a-z0-9]/gi, "")}`;
        const up = await sb.storage.from("story-audio").upload(path, audio.files[0], { contentType: audio.files[0].type });
        if (up.error) return alert("Audio upload failed: " + up.error.message);
        url = sb.storage.from("story-audio").getPublicUrl(path).data.publicUrl;
      }
      if (await rpc("admin_save_story", { p_id: id, p_title: title.value.trim(), p_category: cat.value, p_ages: age.value.trim(), p_minutes: Number(mins.value) || 5, p_description: desc.value.trim(), p_art: art.value, p_author: author.value.trim(), p_audio: url, p_sections: sections, p_published: pub.checked })) { localStorage.removeItem("lt_custom"); alert("Story saved. It appears on the site after the next page load."); location.reload(); }
    };
  }
  document.addEventListener("DOMContentLoaded", () => setTimeout(start, 300));
})();
