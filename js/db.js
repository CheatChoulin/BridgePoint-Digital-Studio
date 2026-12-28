/* Supabase sync. localStorage stays as the page's cache. */
(function () {
  const URL_ = "https://vajtvusdlugqghcfrwew.supabase.co", KEY = "sb_publishable_cSfkAkwMGT6lHVpH2oTCFg_ZectaMos";
  if (!window.supabase) return;
  const sb = (window.LT_SB = window.supabase.createClient(URL_, KEY)), A = window.LT_AUTH;
  const raw = Storage.prototype.setItem;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const put = (k, v) => raw.call(localStorage, k, JSON.stringify(v));
  const me = async () => {
    const u = (await sb.auth.getSession()).data.session?.user;
    return u && u.email === get("lt_user", null) ? u : null;
  };
  async function push() {
    const u = await me(); if (!u) return;
    const { error } = await sb.from("user_data").upsert({
      user_id: u.id,
      profile: { ...(get("lt_profiles", {})[u.email] || {}), design: get("lt_design", {})[u.email] || {} },
      favorites: get("lt_favs", {})[u.email] || [],
      updated_at: new Date().toISOString()
    });
    if (error) console.error("Save failed:", error.message);
  }
  async function pull() {
    const u = await me(); if (!u) return;
    const d = await sb.from("user_data").select("profile,favorites").maybeSingle();
    const s = await sb.from("subscriptions").select("plan,expires_at").maybeSingle();
    if (d.error || s.error) return console.error("Load failed:", (d.error || s.error).message);
    const role = await sb.rpc("is_admin");
    if (!role.error) { const r = get("lt_dbadmins", {}); r[u.email] = role.data; put("lt_dbadmins", r); }
    const subs = get("lt_subs", {});
    const exp = get("lt_subexp", {});
    if (s.data) { subs[u.email] = s.data.plan; exp[u.email] = s.data.expires_at; }
    else { delete subs[u.email]; delete exp[u.email]; }
    put("lt_subexp", exp);
    put("lt_subs", subs);
    if (!d.data) return push();   // first login: upload what this browser has
    const dz = d.data.profile && d.data.profile.design;
    if (dz) { const x = get("lt_design", {}); x[u.email] = dz; put("lt_design", x); }
    for (const [k, v] of [["lt_profiles", d.data.profile], ["lt_favs", d.data.favorites]]) {
      const all = get(k, {}); all[u.email] = v; put(k, all);
    }
  }
  async function showAccounts() {
    const panel = document.querySelector("[data-admin]"), u = panel && (await me());
    if (!u) return;
    let rows = [];
    const el = (tag, text, css) => { const n = document.createElement(tag); if (text) n.textContent = text; if (css) n.style.cssText = css; return n; };
    const field = "padding:8px;border:1px solid var(--line);border-radius:8px;font:inherit;background:var(--bg);color:inherit";
    const select = (options, value) => {
      const n = el("select", "", field);
      for (const [v, label] of options) n.add(new Option(label, v));
      n.value = value; return n;
    };
    const box = el("div", "", "margin-top:24px"), title = el("h3", "Account board"), stats = el("p");
    const cards = el("div", "", "display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:12px 0");
    const extra = el("div", "", "margin-top:16px");
    function card(label, value) {
      const c = el("div", "", "padding:10px;border:1px solid var(--line);border-radius:10px;text-align:center");
      c.append(el("div", String(value), "font-size:22px;font-weight:700"), el("div", label, "font-size:13px"));
      return c;
    }
    async function loadExtra() {
      const [st, act] = await Promise.all([sb.rpc("admin_stats"), sb.rpc("admin_activity")]);
      cards.textContent = ""; extra.textContent = "";
      if (!st.error) {
        const d = st.data;
        cards.append(card("Accounts", d.accounts), card("New this week", d.new_week), card("Active subscribers", d.subscribers), card("Admins", d.admins), card("Banned", d.banned));
        if (d.top.length) extra.append(el("h4", "Most favorited stories"), el("p", d.top.map((t) => `${t.story} (${t.n})`).join(" · ")));
      }
      if (!act.error) {
        const list = el("ul", "", "padding-left:18px");
        for (const a of act.data) list.append(el("li", `${new Date(a.at).toLocaleString()} · ${a.admin_email} · ${a.action}${a.target_email ? " · " + a.target_email : ""}${a.detail ? " (" + a.detail + ")" : ""}`, "font-size:14px"));
        extra.append(el("h4", "Recent admin activity"), list.children.length ? list : el("p", "Nothing yet."));
      }
    }
    function exportCsv() {
      // A leading ' stops spreadsheet programs from running cells that start with = + - @.
      const cell = (v) => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
      const lines = [["Name", "Email", "Joined", "Plan", "Plan ends", "Admin", "Banned"].join(",")]
        .concat(rows.map((r) => [r.name, r.email, r.joined, r.plan || "free", r.expires || "", r.admin, r.banned].map(cell).join(",")));
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv" }));
      a.download = "accounts.csv"; a.click(); URL.revokeObjectURL(a.href);
    }
    const bar = el("div", "", "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px");
    const search = el("input", "", field + ";flex:1;min-width:180px");
    search.type = "search"; search.placeholder = "Search name or email";
    const role = select([["", "All roles"], ["admin", "Admins"], ["user", "Users"]], "");
    const table = el("table", "", "width:100%;border-collapse:collapse;text-align:left"), body = el("tbody");
    const head = table.createTHead().insertRow(), wrap = el("div", "", "overflow-x:auto");
    for (const h of ["Account", "Joined", "Plan", "Role", "Manage"]) head.append(el("th", h, "padding:8px"));

    async function call(name, args) {
      const { error } = await sb.rpc(name, args);
      if (error) alert(error.message);
      await load();
    }
    function draw() {
      const q = search.value.trim().toLowerCase();
      const shown = rows.filter((r) => `${r.name || ""} ${r.email}`.toLowerCase().includes(q) && (!role.value || (r.admin ? "admin" : "user") === role.value));
      stats.textContent = `${rows.length} accounts · ${rows.filter((r) => r.admin).length} admins · ${rows.filter((r) => r.plan).length} with a plan · ${shown.length} shown`;
      body.textContent = "";
      for (const r of shown) {
        const tr = body.insertRow(); tr.style.borderTop = "1px solid var(--line)";
        const [who, joined, plan, admin, manage] = [0, 1, 2, 3, 4].map(() => { const c = tr.insertCell(); c.style.padding = "8px"; return c; });
        who.append(el("strong", r.name || "No name"), el("div", r.email));
        if (r.banned) who.append(el("div", "Banned", "color:#b3261e;font-weight:600"));
        joined.textContent = new Date(r.joined).toLocaleDateString();
        const pick = select([["", "Free"], ["weekly", "Weekly"], ["monthly", "Monthly"], ["yearly", "Yearly"]], r.plan || "");
        pick.setAttribute("aria-label", "Plan for " + r.email);
        pick.onchange = () => call("admin_set_plan", { target: r.email, new_plan: pick.value });
        plan.append(pick);
        if (r.plan && r.expires) {
          const gone = new Date(r.expires) < new Date();
          plan.append(el("div", (gone ? "Expired " : "Ends ") + new Date(r.expires).toLocaleDateString(), "font-size:13px;margin-top:4px;" + (gone ? "color:#b3261e" : "")));
        }
        if (r.plan) {
          const more = el("button", "+30 days", field + ";cursor:pointer;margin-top:4px;padding:4px 8px");
          more.type = "button";
          more.onclick = () => call("admin_extend_plan", { target: r.email, days: 30 });
          plan.append(more);
        }
        const btn = el("button", r.admin ? "Remove admin" : "Make admin", field + ";cursor:pointer");
        btn.type = "button"; btn.disabled = r.email === u.email;
        if (btn.disabled) btn.textContent = "You";
        btn.onclick = () => confirm(`${btn.textContent}: ${r.email}?`) && call("admin_set_role", { target: r.email, make_admin: !r.admin });
        admin.append(btn);
        const protectedRow = r.admin || r.email === u.email;
        const ban = el("button", r.banned ? "Unban" : "Ban", field + ";cursor:pointer;margin-right:6px");
        const del = el("button", "Delete", field + ";cursor:pointer;color:#b3261e");
        for (const b of [ban, del]) { b.type = "button"; b.disabled = protectedRow && !(b === ban && r.banned); }
        if (protectedRow) { ban.title = del.title = "Remove admin rights first"; }
        ban.onclick = () => confirm(`${ban.textContent} ${r.email}?`) && call("admin_ban_user", { target: r.email, ban: !r.banned });
        del.onclick = () =>
          confirm(`Delete ${r.email} permanently? This cannot be undone.`) && call("admin_delete_user", { target: r.email });
        manage.append(ban, del);
      }
    }
    async function load() {
      const { data, error } = await sb.rpc("admin_list_users");
      if (error) return console.warn("Account list:", error.message);
      rows = data; draw(); loadExtra();
      // The old list and counters only know this browser: hide the list, count from the database.
      const old = panel.querySelector("[data-users]");
      if (old) old.hidden = true, old.style.display = "none";
      for (const [key, n] of [["accounts", rows.length], ["subs", rows.filter((r) => r.plan).length]]) {
        const stat = panel.querySelector(`[data-stat=${key}]`);
        if (stat) stat.textContent = n;
      }
      if (!box.isConnected) panel.append(box);
    }
    search.oninput = role.onchange = draw;
    const exportBtn = el("button", "Export CSV", field + ";cursor:pointer");
    exportBtn.type = "button"; exportBtn.onclick = exportCsv;
    bar.append(search, role, exportBtn); table.append(body); wrap.append(table);
    const site = el("div", "", "margin:16px 0;padding:12px;border:1px solid var(--line);border-radius:10px");
    const free = el("input", "", field + ";width:90px"), note = el("input", "", field + ";flex:1;min-width:200px");
    free.type = "number"; free.min = 0; free.max = 100; note.maxLength = 200; note.placeholder = "Announcement banner (empty = none)";
    const save = el("button", "Save site settings", field + ";cursor:pointer"); save.type = "button";
    sb.from("site_settings").select("key,value").then(({ data }) => (data || []).forEach((r) => (r.key === "free_stories" ? (free.value = r.value) : (note.value = r.value))));
    save.onclick = async () => {
      const a = await sb.rpc("admin_set_setting", { setting_key: "free_stories", setting_value: Number(free.value) });
      const b = await sb.rpc("admin_set_setting", { setting_key: "announcement", setting_value: note.value.trim() });
      const err = a.error || b.error;
      err ? alert(err.message) : (alert("Saved. Visitors see the change on their next page load."), loadExtra());
    };
    const line = el("div", "", "display:flex;gap:8px;flex-wrap:wrap;align-items:center");
    line.append(el("label", "Free stories"), free, note, save);
    site.append(el("h4", "Site settings"), line);
    const adminLink = el("a", "Open the admin dashboard (stories, featured, statistics)", { href: "admin.html", className: "btn" });
    box.append(title, adminLink, cards, site, stats, bar, wrap, extra);
    await load();
  }
  Storage.prototype.setItem = function (k, v) {
    raw.call(this, k, v);
    if (this === localStorage && (k === "lt_favs" || k === "lt_profiles")) push();
  };
  // Keep each account's login, so "Switch account" changes the database user too.
  sb.auth.onAuthStateChange((event, session) => {
    if (!session) return;
    const all = get("lt_tokens", {});
    all[session.user.email] = { access_token: session.access_token, refresh_token: session.refresh_token };
    put("lt_tokens", all);
  });
  async function restore(email) {
    const saved = get("lt_tokens", {})[email];
    return !!saved && !(await sb.auth.setSession(saved)).error;
  }
  function askLogin() {
    localStorage.removeItem("lt_user");
    location.href = "login.html";
  }
  A.switchTo = async (email, to) => {
    if (!(await restore(email))) {
      alert("Please log in to " + email + " again.");
      return askLogin();
    }
    put("lt_user", email);
    await pull();
    to ? (location.href = to) : location.reload();
  };
  // Name on screen and database login disagree: repair it, or ask for the password.
  async function sync() {
    const email = get("lt_user", null);
    if (email && !(await me()) && !(await restore(email))) { localStorage.removeItem("lt_user"); return location.reload(); }
    await pull();
  }
  // Site settings (anyone can read): free story count and the announcement banner.
  sb.from("site_settings").select("key,value").then(({ data }) => {
    if (!data) return;
    const m = Object.fromEntries(data.map((r) => [r.key, r.value])), old = JSON.stringify(get("lt_site", {}));
    put("lt_site", m);
    if (m.announcement && typeof m.announcement === "string") {
      const bar = document.createElement("div");
      bar.setAttribute("role", "status");
      bar.textContent = m.announcement;
      bar.style.cssText = "padding:10px 16px;text-align:center;background:var(--primary);color:#fff;font-weight:600";
      document.body.prepend(bar);
    }
    if (old !== JSON.stringify(m) && old !== "{}") location.reload();
  });
  const logout = A.logout;
  A.logout = async () => { const t = get("lt_tokens", {}); delete t[get("lt_user", null)]; await sb.auth.signOut({ scope: "local" }); put("lt_tokens", t); logout(); };
  A.checkPassword = async (password) =>
    !(await sb.auth.signInWithPassword({ email: A.user(), password })).error;
  A.changePassword = async (password) => {
    const { error } = await sb.auth.updateUser({ password });
    if (error) throw error;
  };
  document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("[data-auth]");
    if (!form) return sync().then(showAccounts);
    form.onsubmit = async (e) => {
      e.preventDefault();
      const signup = e.submitter.value === "signup", msg = form.querySelector("[role=alert]");
      const cred = { email: form.email.value.trim().toLowerCase(), password: form.password.value };
      const { data, error } = await (signup ? sb.auth.signUp(cred) : sb.auth.signInWithPassword(cred));
      if (error) return (msg.textContent = error.message);
      if (!data.session) return (msg.textContent = "Check your email to confirm your account, then log in.");
      put("lt_user", cred.email);
      put("lt_sessions", [...new Set([...get("lt_sessions", []), cred.email])]);
      const users = get("lt_users", {}); users[cred.email] ||= "supabase"; put("lt_users", users);
      await pull();
      location.href = A.afterLogin();
    };
  });
})();
