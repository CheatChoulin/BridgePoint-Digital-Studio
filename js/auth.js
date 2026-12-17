/* Demo accounts, kept in this browser only. Not real security. */
(function () {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const ADMIN = "cheatchoulinn@gmail.com", ADMIN_HASH = "0cbf8d686c7eb920c75573b417300ca97ac4866a81fda49f89fbc0d6d6859463";
  const hash = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, "0")).join("");
  const user = () => get("lt_user", null);
  const isAdmin = () => user() === ADMIN;
  window.LT_AUTH = {
    user, isAdmin,
    canListen: () => isAdmin() || (!!user() && !!get("lt_subs", {})[user()]),
    subscribe(plan) { const s = get("lt_subs", {}); s[user()] = plan; set("lt_subs", s); },
    cancel() { const s = get("lt_subs", {}); delete s[user()]; set("lt_subs", s); }
  };
  document.addEventListener("DOMContentLoaded", () => {
    const nav = document.querySelector(".site-header .nav");
    const a = document.createElement("a");
    a.className = "nav__link"; a.href = "login.html";
    a.textContent = user() ? (isAdmin() ? "Log out (admin)" : "Log out") : "Log in";
    if (user()) a.onclick = (e) => { e.preventDefault(); localStorage.removeItem("lt_user"); location.href = "login.html"; };
    if (nav) nav.append(a);
    if (document.body.dataset.page === "checkout" && !user()) location.replace("login.html");
    const form = document.querySelector("[data-auth]");
    if (!form) return;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const email = form.email.value.trim().toLowerCase(), h = await hash(form.password.value);
      const users = get("lt_users", {}), msg = form.querySelector("[role=alert]");
      if (e.submitter.value === "signup") {
        if (email === ADMIN || users[email]) return (msg.textContent = "That email already has an account. Log in instead.");
        users[email] = h; set("lt_users", users);
      } else if ((email === ADMIN ? ADMIN_HASH : users[email]) !== h) return (msg.textContent = "Email or password is wrong. Try again.");
      set("lt_user", email); location.href = "index.html";
    };
  });
})();
