/* Demo accounts, kept in this browser only. Not real security. */
(function () {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const DEFAULT_ADMIN = "cheatchoulinn@gmail.com", ADMIN_HASH = "0cbf8d686c7eb920c75573b417300ca97ac4866a81fda49f89fbc0d6d6859463";
  // The admin can change their own sign-in email on the profile page (saved as lt_admin).
  const admin = () => get("lt_admin", DEFAULT_ADMIN);
  const hash = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, "0")).join("");
  const user = () => get("lt_user", null);
  const isAdmin = () => user() === admin() || !!get("lt_dbadmins", {})[user()];
  // A password changed on the profile page (lt_pw) wins over the original one.
  const savedHash = (email) => get("lt_pw", {})[email] || (email === admin() ? ADMIN_HASH : get("lt_users", {})[email]);
  const defaultName = (email) => (email === admin() ? "Admin" : String(email || "").split("@")[0]);
  const accounts = () => [admin(), ...Object.keys(get("lt_users", {})).filter((e) => e !== admin())];
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* ----- accounts signed in on this browser (for "Switch account") ----- */
  const sessions = () => {
    const me = user(), all = accounts(), list = [...get("lt_sessions", [])];
    if (me && !list.includes(me)) list.unshift(me);               // covers logins made before this list existed
    return list.filter((e) => e === me || all.includes(e));        // drops accounts that were deleted
  };
  const setSessions = (list) => set("lt_sessions", [...new Set(list)]);
  const signIn = (email) => { const s = sessions(); if (!s.includes(email)) s.push(email); setSessions(s); set("lt_user", email); };

  /* ----- profile look ----- */
  const BGS = [
    { id: "berry", name: "Berry", c: ["#792f42", "#b4546d"] },
    { id: "moon", name: "Moonlight", c: ["#2b2d5b", "#5a4a8a"] },
    { id: "forest", name: "Forest", c: ["#2f5d50", "#6aa384"] },
    { id: "sunset", name: "Sunset", c: ["#b8481f", "#e8975a"] },
    { id: "ocean", name: "Ocean", c: ["#1f5f8b", "#56a8c8"] },
    { id: "candy", name: "Candy", c: ["#b8407f", "#e98fbd"] },
    { id: "black", name: "Black", c: ["#050505", "#2f2f2f"] }
  ];
  const HEX = /^#[0-9a-f]{6}$/i;
  function paintBg(el, bg) {
    const p = BGS.find((x) => x.id === bg);
    if (p) { el.style.background = `linear-gradient(135deg, ${p.c[0]}, ${p.c[1]})`; return; }
    if (HEX.test(bg)) { el.style.background = bg; el.style.background = `linear-gradient(135deg, ${bg}, color-mix(in srgb, ${bg} 55%, #fff))`; }
  }
  // An avatar is the person's own photo if they uploaded one, otherwise their emoji.
  function paintAvatar(el, p) {
    el.textContent = "";
    if (p.photo) { const i = document.createElement("img"); i.src = p.photo; i.alt = ""; el.append(i); } else el.textContent = p.avatar;
  }

  const A = window.LT_AUTH = {
    user, isAdmin, get ADMIN() { return admin(); }, BGS, HEX, paintBg, paintAvatar, sessions,
    needLogin() {
      if (user()) return false;
      try { sessionStorage.setItem("lt_return", location.pathname.split("/").pop() + location.search); } catch (e) {}
      location.href = "login.html";
      return true;
    },
    afterLogin() {
      let to = "";
      try { to = sessionStorage.getItem("lt_return") || ""; sessionStorage.removeItem("lt_return"); } catch (e) {}
      return /^[\w-]+(\.html)?(\?[^#]*)?$/.test(to) ? to : "index.html";
    },
    canListen: () => isAdmin() || (!!user() && !!get("lt_subs", {})[user()]),
    subscribe(plan) { const s = get("lt_subs", {}); s[user()] = plan; set("lt_subs", s); },
    cancel() { const s = get("lt_subs", {}); delete s[user()]; set("lt_subs", s); },
    /* ----- profile ----- */
    profile(email = user()) {
      const p = get("lt_profiles", {})[email] || {};
      return { name: p.name || defaultName(email), avatar: p.avatar || "🧚", photo: p.photo || "", bg: p.bg || "berry", bio: p.bio || "" };
    },
    saveProfile(patch, email = user()) { const all = get("lt_profiles", {}); all[email] = { ...all[email], ...patch }; set("lt_profiles", all); },
    async checkPassword(plain, email = user()) { return (await hash(plain)) === savedHash(email); },
    async changePassword(plain, email = user()) { const pw = get("lt_pw", {}); pw[email] = await hash(plain); set("lt_pw", pw); },
    /* Moves everything saved under the old email to the new one. Returns an error message, or null when it worked. */
    changeEmail(next, email = user()) {
      next = String(next || "").trim().toLowerCase();
      if (!EMAIL_RE.test(next)) return "Enter a valid email address.";
      if (next === email) return "That is already your email.";
      if (accounts().includes(next)) return "That email already has an account.";
      const list = sessions().map((e) => (e === email ? next : e)), wasAdmin = email === admin(), pw = get("lt_pw", {});
      if (wasAdmin && !pw[email]) pw[email] = ADMIN_HASH;           // keep the original admin password working
      ["lt_users", "lt_pw", "lt_subs", "lt_profiles", "lt_favs"].forEach((k) => {
        const o = k === "lt_pw" ? pw : get(k, {});
        if (email in o) { o[next] = o[email]; delete o[email]; }
        set(k, o);
      });
      if (wasAdmin) set("lt_admin", next);
      setSessions(list);
      if (user() === email) set("lt_user", next);
      return null;
    },
    plan: (email = user()) => get("lt_subs", {})[email] || null,
    setPlan(email, plan) { const s = get("lt_subs", {}); plan ? (s[email] = plan) : delete s[email]; set("lt_subs", s); },
    accounts,
    deleteAccount(email = user()) {
      if (email === admin()) return false;
      setSessions(sessions().filter((e) => e !== email));
      ["lt_users", "lt_pw", "lt_subs", "lt_profiles", "lt_favs"].forEach((k) => { const o = get(k, {}); delete o[email]; set(k, o); });
      return true;
    },
    /* ----- sign out / switch ----- */
    logout() { const me = user(); setSessions(sessions().filter((e) => e !== me)); localStorage.removeItem("lt_user"); location.href = "index.html"; },
    switchTo(email, to) { if (!sessions().includes(email)) return; set("lt_user", email); to ? (location.href = to) : location.reload(); }
  };

  /* ================= Header: avatar menu, log-out door, hamburger ================= */
  const ICONS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    heart: '<path d="M12 21s-7-4.6-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 12C19 16.4 12 21 12 21Z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6Z"/><path d="M9 12l2 2 4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    door: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>'
  };
  const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[n]}</svg>`;
  const T = (s) => (window.LT_T ? window.LT_T(s) : s);
  const h = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const here = () => (location.pathname.split("/").pop() || "index.html");

  function initHeader() {
    const bar = document.querySelector(".site-header .container");
    if (!bar) return;
    const nav = bar.querySelector(".nav"), prefs = bar.querySelector(".prefs"), actions = h("div", "site-actions");
    bar.append(actions);
    if (prefs) actions.append(prefs);

    if (!user()) {                                                 // signed out: just a Log in link
      if (nav) { const a = h("a", "nav__link inline-flex items-center justify-center h-[44px] px-[14px] rounded-full text-[15px] font-medium no-underline whitespace-nowrap text-[color:var(--ink-soft)] [transition:background-color_.2s,color_.2s] hover:text-[color:var(--primary)] hover:bg-[var(--secondary-soft)] aria-[current=page]:bg-[var(--secondary)] aria-[current=page]:text-[color:var(--primary)] aria-[current=page]:font-semibold max-[1023px]:justify-start max-[1023px]:h-12 max-[1023px]:px-4 max-[1023px]:text-[16px]", "Log in"); a.href = "login.html"; nav.append(a); }
      return;
    }

    /* --- avatar button + dropdown --- */
    const root = h("div", "acct"), btn = h("button", "acct__btn"), menu = h("div", "acct__menu"), face = h("span", "avatar");
    btn.type = "button"; btn.id = "acct-btn"; btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "acct-menu");
    menu.id = "acct-menu"; menu.hidden = true;
    btn.append(face); root.append(btn, menu);

    const item = (icon, label, href, extra) => {
      const a = h("a", "acct__item"); a.href = href; a.innerHTML = svg(icon); a.append(h("span", null, label));
      if (href.split("#")[0] === here() && !href.includes("#")) a.setAttribute("aria-current", "page");
      if (extra) extra(a);
      return a;
    };
    function paintButton() {
      const p = A.profile();
      A.paintAvatar(face, p);
      btn.setAttribute("aria-label", T("Account menu") + ": " + p.name);
    }
    function renderMenu() {
      const me = user(), p = A.profile(me);
      menu.textContent = "";

      const head = h("div", "acct__head"), pic = h("span", "avatar avatar--lg"), who = h("div", "acct__who");
      A.paintBg(head, p.bg); A.paintAvatar(pic, p);
      who.append(h("strong", null, p.name), h("small", null, me), h("span", "acct__badge", isAdmin() ? "Admin" : "Reader"));
      head.append(pic, who);

      const links = h("div", "acct__sec");
      links.append(item("user", "Profile settings", "profile.html"), item("heart", "Favorites", "favorite.html"), item("star", "Manage subscription", "subscribe.html"));
      if (isAdmin()) links.append(item("shield", "Admin panel", "profile.html#admin"));

      const sw = h("div", "acct__sec"), list = h("ul", "acct__accounts");
      sw.append(h("p", "acct__label", "Switch account"), list);
      sessions().forEach((email) => {
        const q = A.profile(email), li = h("li"), b = h("button", "acct__item acct__acc"), pic2 = h("span", "avatar"), txt = h("span", "acct__acc-text");
        b.type = "button"; A.paintAvatar(pic2, q);
        txt.append(h("b", null, q.name), h("small", null, email));
        b.append(pic2, txt);
        if (email === me) { b.setAttribute("aria-current", "true"); b.insertAdjacentHTML("beforeend", svg("check")); b.disabled = true; }
        else b.onclick = () => A.switchTo(email);
        li.append(b); list.append(li);
      });
      const add = item("plus", "Add another account", "login.html?add=1");
      sw.append(add);
      menu.append(head, links, sw);
    }
    paintButton(); renderMenu();
    A.refreshAccountUI = () => { paintButton(); renderMenu(); };

    // Only the menu is rebuilt on open: redrawing the button itself would detach the element that was just clicked.
    const setMenu = (open) => { menu.hidden = !open; btn.setAttribute("aria-expanded", String(open)); if (open) renderMenu(); };
    btn.onclick = () => { const open = menu.hidden; setNav(false); setMenu(open); };
    menu.addEventListener("mousedown", (e) => { if (!e.target.closest("a,button")) e.preventDefault(); });

    /* --- door button: log out --- */
    const door = h("button", "icon-btn icon-btn--danger");
    door.type = "button"; door.innerHTML = svg("door");
    door.setAttribute("aria-label", T("Log out")); door.title = T("Log out");
    door.onclick = () => A.logout();

    actions.append(root, door);

    /* --- hamburger (phones and tablets) --- */
    let setNav = () => {};
    if (nav) {
      const toggle = h("button", "nav-toggle"), mq = matchMedia("(max-width: 1023px)"), slot = h("div", "nav__prefs");
      toggle.type = "button"; toggle.setAttribute("aria-controls", "site-nav"); toggle.setAttribute("aria-expanded", "false");
      toggle.innerHTML = '<span class="nav-toggle__bar"></span><span class="nav-toggle__bar"></span><span class="nav-toggle__bar"></span>';
      nav.id = "site-nav"; nav.append(slot); actions.append(toggle);
      setNav = (open) => {
        nav.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", T(open ? "Close menu" : "Open menu"));
      };
      setNav(false);
      toggle.onclick = () => { const open = !nav.classList.contains("is-open"); setMenu(false); setNav(open); };
      nav.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
      // Language and night mode live in the header on desktop, and inside the menu on small screens.
      const place = () => { if (prefs) (mq.matches ? slot : actions).prepend(prefs); };
      place();
      mq.addEventListener("change", () => { place(); if (!mq.matches) setNav(false); });
    }

    /* --- close on outside click, Escape, or when focus moves away --- */
    document.addEventListener("click", (e) => {
      const path = e.composedPath(), header = document.querySelector(".site-header");
      if (!path.includes(root)) setMenu(false);
      if (nav && !path.includes(header)) setNav(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!menu.hidden) { setMenu(false); btn.focus(); }
      if (nav && nav.classList.contains("is-open")) { setNav(false); const t = document.querySelector(".nav-toggle"); if (t) t.focus(); }
    });
    document.addEventListener("focusin", (e) => { if (!menu.hidden && !root.contains(e.target)) setMenu(false); });
  }

  /* ================= Login page extras ================= */
  function initLoginExtras(form) {
    const h1 = form.querySelector("h1"), others = sessions().filter((e) => e !== user());
    const adding = new URLSearchParams(location.search).get("add") === "1" && user();
    if (adding) {
      const note = h("div", "login-note");
      const cancel = h("a", null, "Cancel"); cancel.href = "index.html";
      note.append(h("strong", null, "Adding another account"), h("span", null, user()), cancel);
      h1.after(note);
    }
    if (others.length) {
      const box = h("div", "login-accounts");
      box.append(h("p", "login-accounts__label", "Signed in on this device"));
      others.forEach((email) => {
        const q = A.profile(email), b = h("button", "login-accounts__btn"), pic = h("span", "avatar"), txt = h("span", "acct__acc-text");
        b.type = "button"; A.paintAvatar(pic, q);
        txt.append(h("b", null, q.name), h("small", null, email));
        b.append(pic, txt); b.onclick = () => A.switchTo(email, "index.html");
        box.append(b);
      });
      (adding ? form.querySelector(".login-note") : h1).after(box);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    if (document.body.dataset.page === "checkout" && !user()) location.replace("login.html");
    // Another tab switched or logged out: reload so this tab never acts as the wrong account.
    window.addEventListener("storage", (e) => { if (e.key === "lt_user") location.reload(); });
    const form = document.querySelector("[data-auth]");
    if (!form) return;
    initLoginExtras(form);
    form.onsubmit = async (e) => {
      e.preventDefault();
      const email = form.email.value.trim().toLowerCase(), pw = await hash(form.password.value);
      const users = get("lt_users", {}), msg = form.querySelector("[role=alert]");
      if (e.submitter.value === "signup") {
        if (email === admin() || users[email]) return (msg.textContent = "That email already has an account. Log in instead.");
        users[email] = pw; set("lt_users", users);
      } else if (savedHash(email) !== pw) return (msg.textContent = "Email or password is wrong. Try again.");
      signIn(email); location.href = window.LT_AUTH.afterLogin();
    };
  });
})();
