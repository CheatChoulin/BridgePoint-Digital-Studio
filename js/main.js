/* Fairy Tales — page behaviour */
(function () {
  "use strict";

  const STORIES = window.LT_STORIES || [];
  const CATS = window.LT_CATEGORIES || [];
  const catName = (id) => (CATS.find((c) => c.id === id) || {}).name || id;
  const byId = (id) => STORIES.find((s) => s.id === id);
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
    return `
      <article class="story-card">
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

  const renderList = (el, list) => { if (el) el.innerHTML = list.map(cardHTML).join(""); };

  /* ---------- Home ---------- */
  function initHome() {
    const hero = $("[data-hero-art]");
    if (hero) hero.innerHTML = window.LT_ART("library", "A cosy storybook library with an open book glowing under a moonlit window");
    renderList($('[data-stories="featured"]'), window.LT_FEATURED.map(byId).filter(Boolean));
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
      cat: CATS.some((c) => c.id === params.get("category")) ? params.get("category") : "all"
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
      const list = STORIES.filter((s) =>
        (state.cat === "all" || s.category === state.cat) &&
        (!q || s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)));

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

    input.value = state.q;
    input.addEventListener("input", () => { state.q = input.value; apply(); });
    clearBtn.addEventListener("click", () => { state.q = ""; input.value = ""; input.focus(); apply(); });
    filtersEl.addEventListener("click", (e) => {
      const b = e.target.closest(".filter");
      if (!b) return;
      state.cat = b.dataset.cat;
      apply();
    });
    $("[data-reset]").addEventListener("click", () => { state.q = ""; state.cat = "all"; input.value = ""; apply(); });
    $("form.finder").addEventListener("submit", (e) => e.preventDefault());
    apply();
  }

  /* ---------- Story details ---------- */
  function initStory() {
    const id = new URLSearchParams(location.search).get("id");
    const story = byId(id) || (!id ? STORIES[0] : null);
    const main = $("#main");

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

    $("[data-story-body]").innerHTML = story.sections.map((sec) => `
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
    const info = story.audioInfo || (window.LT_CUES || {})[story.id];
    const say = (state, text) => { player.dataset.state = state; status.textContent = text; playBtn.setAttribute("aria-label", state === "playing" ? "Pause story" : "Play story"); };
    const showNote = (html) => { note.innerHTML = html; player.classList.add("is-unsupported"); };
    $("[data-total]").textContent = fmt(info.duration);

    if (!isSubscribed()) {
      say("locked", "Subscribers only");
      showNote('<a href="subscribe.html">Subscribe to listen</a>. Reading is free.');
      playBtn.addEventListener("click", () => (location.href = "subscribe.html"));
      [$("[data-back]"), $("[data-forward]"), speed, $("[data-sleep]")].forEach((el) => (el.disabled = true));
      return;
    }

    const audio = new Audio(story.audioSrc || `audio/${story.id}.mp3`);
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