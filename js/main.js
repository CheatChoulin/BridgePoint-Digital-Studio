/* Fairy Tales — page behaviour */
(function () {
  "use strict";

  const STORIES = window.LT_STORIES || [];
  const CATS = window.LT_CATEGORIES || [];
  const catName = (id) => (CATS.find((c) => c.id === id) || {}).name || id;
  const byId = (id) => STORIES.find((s) => s.id === id);
  /* Free plan: only the first FREE_STORIES stories (in library order). The rest need a subscription. */
  const FREE_STORIES = (() => { try { const n = Number(JSON.parse(localStorage.getItem("lt_site")).free_stories); return Number.isInteger(n) && n >= 0 ? n : 9; } catch (e) { return 9; } })();
  window.LT_IS_LOCKED = (s) => STORIES.indexOf(s) >= FREE_STORIES && !window.LT_AUTH.canListen();
  const isLocked = (s) => STORIES.indexOf(s) >= FREE_STORIES && !window.LT_AUTH.canListen();
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (str) => String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
    magic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20 15 9M14 4v3M18.5 5.5l-2 2M20 10h-3M12 2.5 13 5"/><path d="m15 9 1.5 1.5"/></svg>',
    adventure: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/></svg>',
    kindness: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/></svg>'
  };
  const catIcon = { bedtime: ICON.moon, magic: ICON.magic, adventure: ICON.adventure, kindness: ICON.kindness,
    horror: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V10a7 7 0 0 1 14 0v11l-3.5-2-3.5 2-3.5-2ZM9 10h.01M15 10h.01"/></svg>',
    knight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6Z"/></svg>' };

  /* ---------- Story card ---------- */
  function cardHTML(s) {
    const locked = isLocked(s);
    return `
      <article class="story-card${locked ? " story-card--locked" : ""}">
        ${locked ? '<span class="lock-badge">🔒 Subscribe to unlock</span>' : ""}
        <div class="story-card__art">${window.LT_ART(s.art, s.artLabel, { card: true })}</div>
        <div class="story-card__body">
          <p class="story-card__meta">${esc(catName(s.category))}<span aria-hidden="true">·</span>${s.minutes} min</p>
          <h3 class="story-card__title"><a href="story.html?id=${encodeURIComponent(s.id)}">${esc(s.title)}</a></h3>
          <p class="story-card__desc">${esc(s.description)}</p>
          <div class="story-card__foot">
            <span class="pill">Ages ${esc(s.ages)}</span>
            <span class="read-link" aria-hidden="true">Read story ${ICON.arrow}</span>
          </div>
        </div>
      </article>`;
  }

  const allowed = (s) => !(window.LT_RESTRICTED && window.LT_RESTRICTED(s));   // child profile limits
  const renderList = (el, list) => { if (el) el.innerHTML = list.filter(allowed).map(cardHTML).join(""); };

  /* ---------- Home ---------- */
  function initHome() {
    const hero = $("[data-hero-art]");
    if (hero) hero.innerHTML = window.LT_ART("library", "A cosy storybook library with an open book glowing under a moonlit window");
    const siteFeatured = (() => { try { const f = JSON.parse(localStorage.getItem("lt_site")).featured; return Array.isArray(f) && f.length ? f : null; } catch (e) { return null; } })();
    renderList($('[data-stories="featured"]'), (siteFeatured || window.LT_FEATURED).map(byId).filter(Boolean));
    renderList($('[data-stories="popular"]'), window.LT_POPULAR.map(byId).filter(Boolean));
    const catGrid = $("[data-categories]");
    if (catGrid) {
      catGrid.innerHTML = CATS.map((c) => `
        <a class="category" href="explore.html?category=${c.id}">
          <span class="category__icon">${catIcon[c.id]}</span>
          <span class="category__name">${esc(c.name)}</span>
          <span class="category__desc">${esc(c.desc)}</span>
        </a>`).join("");
    }
  }

  /* ---------- Explore ---------- */
  function initExplore() {
    const banner = $("[data-banner]");
    if (banner) banner.innerHTML = window.LT_BANNER();

    const params = new URLSearchParams(location.search);
    const state = {
      q: params.get("q") || "",
      cat: CATS.some((c) => c.id === params.get("category")) ? params.get("category") : "all",
      time: "", diff: "", sort: ""
    };

    const input = $("#story-search");
    const searchWrap = $(".search");
    const clearBtn = $(".search__clear");
    const filtersEl = $("[data-filters]");
    const grid = $('[data-stories="results"]');
    const countEl = $("[data-count]");
    const empty = $("[data-empty]");

    filtersEl.innerHTML = [{ id: "all", name: "All stories" }, ...CATS]
      .map((c) => `<button type="button" class="filter" data-cat="${c.id}" aria-pressed="false">${esc(c.name)}</button>`).join("");

    function apply() {
      const q = state.q.trim().toLowerCase();
      const L = window.LT_LIB;
      let list = STORIES.filter((s) =>
        (state.cat === "all" || s.category === state.cat) && !(L && s.hidden) && allowed(s) &&
        (!q || (L ? L.matches(s, q, catName(s.category)) : s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q))) &&
        (!L || ((!state.time || L.timeOk(s, state.time)) && (!state.diff || s.difficulty === state.diff))));
      if (L) list = L.sort(list, state.sort);

      renderList(grid, list);
      countEl.textContent = list.length === 1 ? "1 story" : `${list.length} stories`;
      empty.classList.toggle("is-visible", list.length === 0);
      grid.hidden = list.length === 0;
      searchWrap.classList.toggle("has-value", state.q.length > 0);
      $$(".filter", filtersEl).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === state.cat)));

      const p = new URLSearchParams();
      if (state.q) p.set("q", state.q);
      if (state.cat !== "all") p.set("category", state.cat);
      const qs = p.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
    }

    // Extra filters, in the same chip style as the category buttons
    const extras = [];
    if (window.LT_LIB) {
      const bar = document.createElement("div"); bar.className = "filters"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "More filters");
      const mk = (key, label, opts) => {
        const s = document.createElement("select"); s.className = "filter"; s.setAttribute("aria-label", label);
        opts.forEach(([v, t]) => s.add(new Option(t, v)));
        s.addEventListener("change", () => { state[key] = s.value; apply(); }); extras.push(s); bar.append(s);
      };
      mk("time", "Reading time", [["", "Any length"], ["short", "Up to 4 min"], ["medium", "5–6 min"], ["long", "7+ min"]]);
      mk("diff", "Difficulty", [["", "Any difficulty"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]]);
      mk("sort", "Sort by", [["", "Sort: default"], ["newest", "Newest"], ["oldest", "Oldest"], ["popular", "Most popular"]]);
      const rnd = document.createElement("button"); rnd.type = "button"; rnd.className = "filter"; rnd.textContent = "🎲 Random story";
      rnd.addEventListener("click", () => { location.href = "story.html?id=" + encodeURIComponent(window.LT_LIB.random().id); });
      bar.append(rnd); filtersEl.after(bar);
    }
    input.value = state.q;
    input.addEventListener("input", () => { state.q = input.value; apply(); });
    clearBtn.addEventListener("click", () => { state.q = ""; input.value = ""; input.focus(); apply(); });
    filtersEl.addEventListener("click", (e) => {
      const b = e.target.closest(".filter");
      if (!b) return;
      state.cat = b.dataset.cat;
      apply();
    });
    $("[data-reset]").addEventListener("click", () => { Object.assign(state, { q: "", cat: "all", time: "", diff: "", sort: "" }); extras.forEach((s) => (s.value = "")); input.value = ""; apply(); });
    $("form.finder").addEventListener("submit", (e) => e.preventDefault());
    apply();
    if (window.LT_LIB) window.LT_LIB.showExtras(renderList);
  }

  /* ---------- Story details ---------- */
  function initStory() {
    const id = new URLSearchParams(location.search).get("id");
    const story = byId(id) || (!id ? STORIES[0] : null);
    const main = $("#main");

    if (story && !allowed(story)) { location.replace("explore.html"); return; }
    if (!story) {
      main.innerHTML = `<section class="not-found"><div class="container">
        <h1>We couldn’t find that story</h1>
        <p>It may have wandered off into the woods. Try another one from the library.</p>
        <a class="btn" href="explore.html">Explore stories ${ICON.arrow}</a></div></section>`;
      return;
    }

    document.title = `${story.title} · Fairy Tales`;
    $("[data-story-art]").innerHTML = window.LT_ART(story.art, story.artLabel);
    $("[data-story-category]").textContent = catName(story.category);
    $("[data-story-ages]").textContent = `Ages ${story.ages}`;
    $("[data-story-time]").textContent = `${story.minutes} min read`;
    $("[data-story-title]").textContent = story.title;
    $("[data-story-desc]").textContent = story.description;
    $("[data-total]").textContent = fmt(story.minutes * 60);

    const locked = isLocked(story), hide = (t) => t.replace(/\S/g, "x");
    if (locked) {
      // Locked stories show same-shaped placeholder text, so the real words are not on the page.
      const cta = document.createElement("div");
      cta.className = "unlock-card";
      cta.innerHTML = `<strong>🔒 This story is for subscribers</strong>
        <p>The first ${FREE_STORIES} stories are free. Subscribe to read and listen to all ${STORIES.length}.</p>
        <a class="btn" href="subscribe.html">Subscribe to unlock</a>`;
      $("[data-story-body]").before(cta);
      $("[data-story-body]").classList.add("reading--locked");
      $("[data-story-body]").setAttribute("aria-hidden", "true");
    }
    $("[data-story-body]").innerHTML = (locked ? story.sections.map((sec) => ({ heading: hide(sec.heading), paragraphs: sec.paragraphs.map(hide) })) : story.sections).map((sec) => `
      <section class="reading__section">
        <h2>${esc(sec.heading)}</h2>
        ${sec.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
      </section>`).join("");

    setupPlayer(story);
  }

  function fmt(sec) {
    sec = Math.max(0, Math.round(sec));
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  }

  /* ---------- Audio player (recorded narration, subscribers only) ---------- */
  function setupPlayer(story) {
    const player = $(".player"), playBtn = $(".player__play"), status = $(".player__status");
    const bar = $(".player__bar"), note = $(".player__note"), speed = $(".player__speed");
    const info = story.audioInfo || (window.LT_CUES || {})[story.id] || { duration: 0, cues: [0] };   // stories added later have no timing data
    const say = (state, text) => { player.dataset.state = state; status.textContent = text; playBtn.setAttribute("aria-label", state === "playing" ? "Pause story" : "Play story"); };
    const showNote = (html) => { note.innerHTML = html; player.classList.add("is-unsupported"); };
    $("[data-total]").textContent = fmt(info.duration);

    if (!window.LT_AUTH.user()) {
      say("locked", "Log in to listen");
      showNote('<a href="login.html">Log in or sign up</a> to listen. Reading is free.');
      note.querySelector("a").addEventListener("click", (e) => { e.preventDefault(); window.LT_AUTH.needLogin(); });
      playBtn.addEventListener("click", () => window.LT_AUTH.needLogin());
      [$("[data-back]"), $("[data-forward]"), speed, $("[data-sleep]")].forEach((el) => (el.disabled = true));
      return;
    }
    if (isLocked(story)) {
      say("locked", "Subscribers only");
      showNote(`<a href="subscribe.html">Subscribe to listen</a>. The first ${FREE_STORIES} stories are free.`);
      playBtn.addEventListener("click", () => (location.href = "subscribe.html"));
      [$("[data-back]"), $("[data-forward]"), speed, $("[data-sleep]")].forEach((el) => (el.disabled = true));
      return;
    }

    const audio = (window.LT_AUDIO = new Audio(story.audioSrc || `audio/${story.id}.mp3`));
    const me = (() => { try { return JSON.parse(localStorage.getItem("lt_user")); } catch (e) { return null; } })();
    const store = (v) => { try { const all = JSON.parse(localStorage.getItem("lt_resume")) || {}; v ? (all[me] = v) : delete all[me]; localStorage.setItem("lt_resume", JSON.stringify(all)); } catch (e) {} };
    let saved = 0;
    audio.addEventListener("loadedmetadata", () => {
      if (!info.duration && isFinite(audio.duration)) { info.duration = audio.duration; $("[data-total]").textContent = fmt(audio.duration); }
      try {
        const r = (JSON.parse(localStorage.getItem("lt_resume")) || {})[me], pref = (JSON.parse(localStorage.getItem("lt_prefs")) || {}).speed;
        if (r && r.id === story.id && r.t > 5 && r.t < audio.duration - 10) audio.currentTime = r.t;
        if (pref) { speed.value = String(pref); audio.playbackRate = audio.defaultPlaybackRate = Number(pref); }
      } catch (e) {}
    });
    audio.addEventListener("timeupdate", () => { if (audio.currentTime - saved > 5 || audio.currentTime < saved) { saved = audio.currentTime; store({ id: story.id, t: saved }); } });
    audio.addEventListener("pause", () => audio.ended || store({ id: story.id, t: audio.currentTime }));
    audio.addEventListener("ended", () => store(null));
    const els = [null];
    $$(".reading__section").forEach((s) => els.push(...$$("h2, p", s)));
    const current = () => info.cues.filter((t) => t <= audio.currentTime + 0.05).length - 1;
    const jump = (i) => { audio.currentTime = info.cues[Math.max(0, Math.min(info.cues.length - 1, i))]; };
    const update = () => {
      const pct = Math.min(100, (audio.currentTime / info.duration) * 100);
      $(".player__fill").style.width = pct + "%";
      bar.setAttribute("aria-valuenow", String(Math.round(pct)));
      $("[data-elapsed]").textContent = fmt(audio.currentTime);
      $$(".is-reading").forEach((el) => el.classList.remove("is-reading"));
      const el = els[current()];
      if (el && !audio.paused) el.classList.add("is-reading");
    };
    const fail = () => { say("paused", "Can’t play"); showNote("Audio didn’t load. Unzip the whole folder and keep the audio folder beside this page."); };
    playBtn.addEventListener("click", () => (audio.paused ? audio.play().catch(fail) : audio.pause()));
    audio.addEventListener("play", () => say("playing", "Playing"));
    audio.addEventListener("pause", () => { say("paused", "Paused"); update(); });
    audio.addEventListener("ended", () => say("finished", "Finished"));
    audio.addEventListener("timeupdate", update);
    audio.addEventListener("error", fail);
    $("[data-back]").addEventListener("click", () => jump(current() - 1));
    $("[data-forward]").addEventListener("click", () => jump(current() + 1));
    speed.addEventListener("change", () => { audio.playbackRate = audio.defaultPlaybackRate = Number(speed.value); });
    /* Sleep timer: stops the story after 10, 20 or 30 minutes with a slow fade-out. */
    const sleepSel = $("[data-sleep]"), sleepLeft = $("[data-sleep-left]");
    let sleepEnd = 0, sleepTick = null;
    const FADE = 10; // seconds of fade-out before the story stops
    const clearSleep = () => { clearInterval(sleepTick); sleepTick = null; sleepEnd = 0; sleepLeft.style.display = "none"; audio.volume = 1; };
    const tickSleep = () => {
      const left = Math.max(0, Math.round((sleepEnd - Date.now()) / 1000));
      sleepLeft.textContent = `Sleep timer: story stops in ${fmt(left)}`;
      if (left <= FADE && !audio.paused) audio.volume = Math.max(0, left / FADE);
      if (left <= 0) { audio.pause(); clearSleep(); sleepSel.value = "0"; sleepLeft.textContent = "Sleep timer finished. Sweet dreams!"; sleepLeft.style.display = "block"; }
    };
    sleepSel.addEventListener("change", () => {
      clearSleep();
      const mins = Number(sleepSel.value);
      if (!mins) return;
      sleepEnd = Date.now() + mins * 60000;
      sleepLeft.style.display = "block";
      tickSleep(); sleepTick = setInterval(tickSleep, 1000);
    });
    audio.addEventListener("play", () => { if (!sleepEnd) audio.volume = 1; });
    audio.addEventListener("ended", () => { if (sleepEnd) { clearSleep(); sleepSel.value = "0"; } });
    bar.addEventListener("click", (e) => { const r = bar.getBoundingClientRect(); audio.currentTime = ((e.clientX - r.left) / r.width) * info.duration; update(); });
    bar.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 5, ArrowLeft: -5 }[e.key];
      if (d) { e.preventDefault(); audio.currentTime += d; }
    });
  }

  /* ---------- Subscription (front-end test only) ---------- */
  function isSubscribed() { return window.LT_AUTH.canListen(); }
  function initSubscribe() {
    $("[data-plans]").hidden = isSubscribed();
    $("[data-member]").hidden = !isSubscribed();
    $("[data-cancel]").addEventListener("click", () => { window.LT_AUTH.cancel(); location.reload(); });
  }
  function initCheckout() {
    const PLANS = { weekly: "Weekly plan: $1.99 a week", monthly: "Monthly plan: $4.99 a month", yearly: "Yearly plan: $39.99 a year" };
    const asked = new URLSearchParams(location.search).get("plan");
    const plan = Object.hasOwn(PLANS, asked) ? asked : "monthly";
    $("[data-summary]").textContent = PLANS[plan];
    $("[data-pay]").addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = $("[data-paybtn]");
      btn.disabled = true;
      btn.textContent = "Processing payment…";
      setTimeout(() => {
        window.LT_AUTH.subscribe(plan);
        $("[data-pay]").hidden = true;
        $("[data-done]").hidden = false;
      }, 2200);
    });
  }

  /* ---------- Boot ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    if (page === "home") initHome();
    if (page === "explore") initExplore();
    if (page === "story") initStory();
    if (page === "subscribe") initSubscribe();
    if (page === "checkout") initCheckout();
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  });
})();