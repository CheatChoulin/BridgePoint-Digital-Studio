/* Supabase sync. localStorage stays as the page's cache. */
(function () {
  const URL_ = "https://vajtvusdlugqghcfrwew.supabase.co", KEY = "sb_publishable_cSfkAkwMGT6lHVpH2oTCFg_ZectaMos";
  if (!window.supabase) return;
  const sb = window.supabase.createClient(URL_, KEY), A = window.LT_AUTH;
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
      profile: get("lt_profiles", {})[u.email] || {},
      favorites: get("lt_favs", {})[u.email] || [],
      updated_at: new Date().toISOString()
    });
    if (error) console.error("Save failed:", error.message);
  }
  async function pull() {
    const u = await me(); if (!u) return;
    const d = await sb.from("user_data").select("profile,favorites").maybeSingle();
    const s = await sb.from("subscriptions").select("plan").maybeSingle();
    if (d.error || s.error) return console.error("Load failed:", (d.error || s.error).message);
    const role = await sb.rpc("is_admin");
    if (!role.error) { const r = get("lt_dbadmins", {}); r[u.email] = role.data; put("lt_dbadmins", r); }
    const subs = get("lt_subs", {});
    s.data ? (subs[u.email] = s.data.plan) : delete subs[u.email];
    put("lt_subs", subs);
    if (!d.data) return push();   // first login: upload what this browser has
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
    const bar = el("div", "", "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px");
    const search = el("input", "", field + ";flex:1;min-width:180px");
    search.type = "search"; search.placeholder = "Search name or email";
    const role = select([["", "All roles"], ["admin", "Admins"], ["user", "Users"]], "");
    const table = el("table", "", "width:100%;border-collapse:collapse;text-align:left"), body = el("tbody");
    const head = table.createTHead().insertRow(), wrap = el("div", "", "overflow-x:auto");
    for (const h of ["Account", "Joined", "Plan", "Role"]) head.append(el("th", h, "padding:8px"));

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
        const [who, joined, plan, admin] = [0, 1, 2, 3].map(() => { const c = tr.insertCell(); c.style.padding = "8px"; return c; });
        who.append(el("strong", r.name || "No name"), el("div", r.email));
        joined.textContent = new Date(r.joined).toLocaleDateString();
        const pick = select([["", "Free"], ["weekly", "Weekly"], ["monthly", "Monthly"], ["yearly", "Yearly"]], r.plan || "");
        pick.setAttribute("aria-label", "Plan for " + r.email);
        pick.onchange = () => call("admin_set_plan", { target: r.email, new_plan: pick.value });
        plan.append(pick);
        const btn = el("button", r.admin ? "Remove admin" : "Make admin", field + ";cursor:pointer");
        btn.type = "button"; btn.disabled = r.email === u.email;
        if (btn.disabled) btn.textContent = "You";
        btn.onclick = () => confirm(`${btn.textContent}: ${r.email}?`) && call("admin_set_role", { target: r.email, make_admin: !r.admin });
        admin.append(btn);
      }
    }
    async function load() {
      const { data, error } = await sb.rpc("admin_list_users");
      if (error) return console.warn("Account list:", error.message);
      rows = data; draw();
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
    bar.append(search, role); table.append(body); wrap.append(table);
    box.append(title, stats, bar, wrap);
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
    if (email && !(await me()) && !(await restore(email))) return askLogin();
    await pull();
  }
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
      location.href = "index.html";
    };
  });
})();
