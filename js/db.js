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
    const panel = document.querySelector("[data-admin]");
    if (!panel || !(await me())) return;
    const { data, error } = await sb.rpc("admin_list_users");
    if (error) return console.warn("Account list:", error.message);
    const box = document.createElement("div"), title = document.createElement("h3"), list = document.createElement("ul");
    title.textContent = `All registered accounts (${data.length})`;
    for (const r of data) {
      const li = document.createElement("li");
      li.textContent = [r.name || "No name", r.email, r.plan || "Free", "joined " + new Date(r.joined).toLocaleDateString()].join(" · ");
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = r.admin ? "Remove admin" : "Make admin";
      b.style.marginLeft = "8px";
      b.onclick = async () => {
        if (!confirm(`${b.textContent}: ${r.email}?`)) return;
        const res = await sb.rpc("admin_set_role", { target: r.email, make_admin: !r.admin });
        res.error ? alert(res.error.message) : location.reload();
      };
      li.append(b);
      list.append(li);
    }
    box.append(title, list);
    panel.append(box);
  }
  Storage.prototype.setItem = function (k, v) {
    raw.call(this, k, v);
    if (this === localStorage && (k === "lt_favs" || k === "lt_profiles")) push();
  };
  const logout = A.logout;
  A.logout = async () => { await sb.auth.signOut({ scope: "local" }); logout(); };
  A.checkPassword = async (password) =>
    !(await sb.auth.signInWithPassword({ email: A.user(), password })).error;
  A.changePassword = async (password) => {
    const { error } = await sb.auth.updateUser({ password });
    if (error) throw error;
  };
  document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("[data-auth]");
    if (!form) return pull().then(showAccounts);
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
