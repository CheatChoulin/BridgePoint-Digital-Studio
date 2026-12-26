/* Heart button on every story card and story page. Favorites are saved per account in this browser. */
(function () {
  const KEY = "lt_favs", $ = (s, r = document) => r.querySelector(s);
  const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const me = () => (window.LT_AUTH && LT_AUTH.user()) || "guest";
  const list = () => all()[me()] || [];
  const has = (id) => list().includes(id);
  const toggle = (id) => {
    const a = all(), l = a[me()] || [], i = l.indexOf(id);
    i < 0 ? l.push(id) : l.splice(i, 1); a[me()] = l;
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {}
    return i < 0;
  };
  window.LT_FAVS = { list: () => list(), has };
  const HEART = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.3-9.3C1.4 8.3 3.4 5 6.7 5c2 0 3.5 1.1 5.3 3 1.8-1.9 3.3-3 5.3-3 3.3 0 5.3 3.3 4 6.7C19.5 16.4 12 21 12 21Z" stroke-width="2" stroke-linejoin="round"/></svg>';
  const css = document.createElement("style");
  css.textContent = `.fav{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;cursor:pointer;font:inherit;font-weight:600;color:#b4344f;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(0,0,0,.25);transition:transform .15s}
.fav svg{fill:none;stroke:#b4344f}.fav[aria-pressed=true] svg{fill:#e0345a;stroke:#e0345a}.fav:hover{transform:scale(1.1)}.fav.pop{animation:favpop .35s}
.fav--card{position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:50%;z-index:3;padding:0}.fav--card svg{width:14px;height:14px}
.fav--page{margin-top:12px;padding:6px 14px;gap:6px;border-radius:999px;font-size:13px;background:#fff;border:2px solid #b4344f}.fav--page svg{width:15px;height:15px}.fav--page:hover{transform:none}
.story-card__art{position:relative}.lt-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);background:#3a2430;color:#fff;padding:12px 22px;border-radius:999px;font-weight:600;opacity:0;transition:.3s;z-index:99;pointer-events:none}.lt-toast.on{opacity:1;transform:translate(-50%,0)}
@keyframes favpop{50%{transform:scale(1.35)}}`;
  document.head.append(css);
  const toast = document.createElement("div"); toast.className = "lt-toast"; toast.setAttribute("role", "status");
  document.addEventListener("DOMContentLoaded", () => document.body.append(toast));
  let tt; const say = (m) => { toast.textContent = m; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 2200); };
  const paint = (b, id) => {
    const on = has(id); b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-label", on ? "Remove from favorites" : "Add to favorites");
    if (b.classList.contains("fav--page")) b.innerHTML = HEART + (on ? "In your favorites" : "Add to favorites");
  };
  const make = (id, cls) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "fav " + cls; b.dataset.fav = id; if (cls === "fav--card") b.innerHTML = HEART;
    paint(b, id);
    b.onclick = (e) => {
      if (window.LT_AUTH.needLogin()) { e.preventDefault(); e.stopPropagation(); return; }
      e.preventDefault(); e.stopPropagation();
      const added = toggle(id); paint(b, id); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
      say(added ? "❤ Added to your favorites" : "Removed from your favorites");
      if (favOnly) apply();
      document.dispatchEvent(new CustomEvent("lt:favchange"));
    };
    return b;
  };
  let favOnly = false;
  function apply() {
    document.querySelectorAll(".story-card").forEach((c) => {
      const id = new URL($("a", c).href).searchParams.get("id");
      c.style.display = favOnly && !has(id) ? "none" : "";
    });
  }
  function decorate() {
    document.querySelectorAll(".story-card__art").forEach((art) => {
      if ($(".fav", art)) return;
      const a = $("a", art.closest(".story-card")); if (!a) return;
      art.append(make(new URL(a.href).searchParams.get("id"), "fav--card"));
    });
    const h = $("[data-story-title]"), id = new URLSearchParams(location.search).get("id");
    if (h && id && h.textContent && !$(".fav--page")) h.after(make(id, "fav--page"));
    const f = $("[data-filters]");
    if (f && f.children.length && !$("[data-favchip]", f)) {
      const c = document.createElement("button"); c.type = "button"; c.className = "filter"; c.dataset.favchip = ""; c.setAttribute("aria-pressed", "false"); c.textContent = "♥ Favorites";
      c.onclick = (e) => {
        e.stopPropagation();
        if (!favOnly && !list().length) return say("No favorites yet. Tap the heart on a story!");
        favOnly = !favOnly; f.querySelectorAll(".filter").forEach((x) => x.setAttribute("aria-pressed", String(x === c && favOnly))); apply();
      };
      f.append(c);
      f.addEventListener("click", (e) => { if (!e.target.closest("[data-favchip]")) { favOnly = false; c.setAttribute("aria-pressed", "false"); } });
    }
    if (favOnly) apply();
  }
  let q; new MutationObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(decorate); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", decorate);
})();