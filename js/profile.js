/* Profile page: display name, avatar (emoji or your own photo), banner, sign-in email, password, account, and an admin panel. Saved in this browser only. */
(function () {
  "use strict";
  if (document.body.dataset.page !== "profile") return;
  const A = window.LT_AUTH, $ = (s, r = document) => r.querySelector(s);
  const { BGS, HEX, paintBg } = A;
  // Built-in defaults. data/profile-options.json (loaded with fetch) overrides them when it is available.
  const OPTIONS = {
    avatars: ["🧚", "🦊", "🐻", "🐰", "🦉", "🐉", "🦄", "🐸", "🌙", "⭐", "🏰", "📖"],
    plans: { weekly: "Weekly", monthly: "Monthly", yearly: "Yearly" },
    photo: { size: 256, quality: 0.85 }
  };
  async function loadOptions() {
    try {
      const res = await fetch("data/profile-options.json", { cache: "no-cache" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const j = await res.json();
      if (Array.isArray(j.avatars) && j.avatars.length) OPTIONS.avatars = j.avatars.map(String);
      if (j.plans && typeof j.plans === "object") OPTIONS.plans = j.plans;
      if (j.photo) OPTIONS.photo = { ...OPTIONS.photo, ...j.photo };
    } catch (e) { /* opened from a file, or offline: keep the built-in defaults */ }
  }

  const say = (key, text, ok) => { const m = $(`[data-msg="${key}"]`); m.textContent = text; m.className = "pf-msg " + (text ? (ok ? "ok" : "err") : ""); };
  const favCount = () => { try { return ((JSON.parse(localStorage.getItem("lt_favs")) || {})[A.user()] || []).length; } catch (e) { return 0; } };
  const planText = (email) => (A.isAdmin() && email === A.ADMIN ? "All access" : A.plan(email) ? (OPTIONS.plans[A.plan(email)] || A.plan(email)) + " plan" : "Free");

  // Crop to a centered square and shrink, so the saved photo stays small (about 20 KB).
  function readPhoto(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const S = OPTIONS.photo.size, c = document.createElement("canvas"), g = c.getContext("2d"), side = Math.min(img.width, img.height);
        c.width = c.height = S; g.fillStyle = "#fff"; g.fillRect(0, 0, S, S);
        g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, S, S);
        URL.revokeObjectURL(url); resolve(c.toDataURL("image/jpeg", OPTIONS.photo.quality));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
      img.src = url;
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (!A || !A.user()) return;
    await loadOptions();
    const me = A.user(), isAdmin = A.isAdmin();
    let draft = { ...A.profile() };            // what the banner shows right now (saved on submit)
    let renderAdmin = () => {};                // filled in below for the admin

    const pickBtn = $("[data-photo-pick]"), removeBtn = $("[data-photo-remove]");
    const fill = () => {
      const saved = A.profile();
      $("[data-name]").textContent = draft.name || saved.name;
      A.paintAvatar($("[data-avatar]"), draft);
      $("[data-bio]").textContent = draft.bio || "";
      paintBg($("[data-panel]"), draft.bg);
      const label = draft.photo ? "Change photo" : "Upload photo";
      if (pickBtn.dataset.k !== label) { pickBtn.dataset.k = label; pickBtn.textContent = label; }
      removeBtn.hidden = !draft.photo;
      document.querySelectorAll("[data-avatars] button").forEach((b) => b.setAttribute("aria-pressed", String(!draft.photo && b.dataset.v === draft.avatar)));
      document.querySelectorAll("[data-bgs] button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === draft.bg)));
    };

    // Saves what is in the draft right away, so a picked photo is never lost.
    const persist = (okText) => {
      try { A.saveProfile({ name: draft.name || A.profile().name, bio: draft.bio || "", avatar: draft.avatar, photo: draft.photo || "", bg: draft.bg }); }
      catch (err) { say("profile", "Couldn’t save. This browser’s storage is full."); return false; }
      if (A.refreshAccountUI) A.refreshAccountUI();
      say("profile", okText, true); return true;
    };

    // header info
    $("[data-email]").textContent = me;
    $("[data-role]").textContent = isAdmin ? "Admin" : "Reader";
    $("[data-plan]").textContent = isAdmin ? "All access" : A.plan() ? "Subscriber" : "Free reader";
    $("[data-row-email]").textContent = me;
    $("[data-row-plan]").textContent = planText(me);
    $("[data-row-favs]").textContent = String(favCount());

    // choices
    const av = $("[data-avatars]"), bgs = $("[data-bgs]");
    OPTIONS.avatars.forEach((a) => { const b = document.createElement("button"); b.type = "button"; b.className = "pf-choice"; b.dataset.v = a; b.textContent = a; b.setAttribute("aria-label", "Avatar " + a); b.onclick = () => { draft.avatar = a; draft.photo = ""; fill(); persist("Avatar saved."); }; av.append(b); });
    BGS.forEach((p) => { const b = document.createElement("button"); b.type = "button"; b.className = "pf-choice pf-choice--bg"; b.dataset.v = p.id; b.title = p.name; b.setAttribute("aria-label", "Background " + p.name); paintBg(b, p.id); b.onclick = () => { draft.bg = p.id; fill(); }; bgs.append(b); });

    // your own photo
    const file = $("[data-photo]");
    pickBtn.onclick = () => file.click();
    removeBtn.onclick = () => { draft.photo = ""; fill(); persist("Photo removed."); };
    file.onchange = async () => {
      const f = file.files[0]; file.value = "";
      if (!f) return;
      if (!f.type.startsWith("image/")) return say("profile", "Please choose an image file.");
      try { const old = draft.photo; draft.photo = await readPhoto(f); fill(); if (!persist("Photo saved.")) { draft.photo = old; fill(); } }
      catch (e) { say("profile", "That image couldn’t be read. Try a JPG or PNG."); }
    };

    // profile form
    const pf = $("[data-form-profile]"), pe = pf.elements; // pf.name would be the form's own name, so use elements
    pe.name.value = draft.name; pe.bio.value = draft.bio; if (HEX.test(draft.bg)) pe.custom.value = draft.bg;
    pe.name.oninput = () => { draft.name = pe.name.value.trim(); fill(); };
    pe.bio.oninput = () => { draft.bio = pe.bio.value.trim(); fill(); };
    pe.custom.oninput = () => { draft.bg = pe.custom.value; fill(); };
    pf.onsubmit = (e) => {
      e.preventDefault();
      const name = pe.name.value.trim();
      if (!name) return say("profile", "Please enter a display name.");
      draft = { name, bio: pe.bio.value.trim(), avatar: draft.avatar, photo: draft.photo || "", bg: draft.bg };
      try { A.saveProfile(draft); } catch (err) { return say("profile", "Couldn’t save. This browser’s storage is full."); }
      fill(); renderAdmin(); if (A.refreshAccountUI) A.refreshAccountUI(); say("profile", "Profile saved.", true);
    };

    // export / import the profile as a JSON file
    $("[data-export]").onclick = () => {
      const blob = new Blob([JSON.stringify({ app: "little-tales", ...A.profile() }, null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "my-profile.json"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      say("profile", "Profile exported.", true);
    };
    const imp = $("[data-import-file]");
    $("[data-import]").onclick = () => imp.click();
    imp.onchange = async () => {
      const f = imp.files[0]; imp.value = "";
      if (!f) return;
      try {
        const j = await new Response(f).json();                       // reads the file and parses the JSON
        if (!j || typeof j !== "object" || Array.isArray(j)) throw new Error("not a profile");
        const next = { ...draft };
        if (typeof j.name === "string" && j.name.trim()) next.name = j.name.trim().slice(0, 30);
        if (typeof j.bio === "string") next.bio = j.bio.trim().slice(0, 120);
        if (typeof j.avatar === "string" && j.avatar) next.avatar = j.avatar;
        if (typeof j.photo === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(j.photo)) next.photo = j.photo;
        if (typeof j.bg === "string" && (BGS.some((x) => x.id === j.bg) || HEX.test(j.bg))) next.bg = j.bg;
        const old = draft; draft = next;
        pe.name.value = draft.name; pe.bio.value = draft.bio; if (HEX.test(draft.bg)) pe.custom.value = draft.bg;
        fill();
        if (!persist("Profile imported and saved.")) { draft = old; fill(); }
      } catch (e) { say("profile", "That file isn’t a valid profile JSON."); }
    };

    // admin: change your own sign-in email
    const ef = $("[data-form-email]");
    if (isAdmin) {
      ef.hidden = false;
      ef.onsubmit = async (e) => {
        e.preventDefault();
        const w = ef.elements;
        if (!(await A.checkPassword(w.current.value))) return say("email", "Your current password is wrong.");
        const problem = A.changeEmail(w.email.value);
        if (problem) return say("email", problem);
        say("email", "Email updated. Use it next time you log in.", true);
        setTimeout(() => location.reload(), 900);
      };
    }

    // password form
    const pw = $("[data-form-password]"), we = pw.elements;
    pw.onsubmit = async (e) => {
      e.preventDefault();
      if (!(await A.checkPassword(we.current.value))) return say("password", "Your current password is wrong.");
      if (we.next.value.length < 6) return say("password", "Use at least 6 characters.");
      if (we.next.value !== we.confirm.value) return say("password", "The new passwords don’t match.");
      await A.changePassword(we.next.value); pw.reset(); say("password", "Password updated. Use it next time you log in.", true);
    };

    // account actions
    $("[data-logout]").onclick = () => A.logout();
    const del = $("[data-delete]");
    if (isAdmin) del.hidden = true;
    del.onclick = () => {
      if (!confirm("Delete your account? Your favorites, profile and subscription will be removed.")) return;
      A.deleteAccount(me); A.logout();
    };

    // admin panel
    if (isAdmin) {
      const panel = $("[data-admin]");
      panel.hidden = false;
      const list = $("[data-users]");
      const render = () => {
        const accts = A.accounts();
        $("[data-stat=accounts]").textContent = accts.length;
        $("[data-stat=subs]").textContent = accts.filter((x) => A.plan(x)).length;
        list.textContent = "";
        accts.forEach((email) => {
          const li = document.createElement("li"), who = document.createElement("div"), n = document.createElement("b"), s = document.createElement("small"), acts = document.createElement("div");
          who.className = "who"; acts.className = "pf-actions";
          n.textContent = A.profile(email).name + (email === A.ADMIN ? " (admin)" : ""); s.textContent = email + " · " + planText(email);
          who.append(n, s); li.append(who, acts);
          if (email !== A.ADMIN) {
            const g = document.createElement("button"); g.type = "button"; g.className = "btn btn--line btn--small";
            g.textContent = A.plan(email) ? "Cancel plan" : "Give monthly plan";
            g.onclick = () => { A.setPlan(email, A.plan(email) ? null : "monthly"); say("admin", "Updated " + email + ".", true); render(); };
            const d = document.createElement("button"); d.type = "button"; d.className = "btn btn--danger btn--small"; d.textContent = "Delete";
            d.onclick = () => { if (!confirm("Delete the account " + email + "?")) return; A.deleteAccount(email); say("admin", "Deleted " + email + ".", true); render(); if (A.refreshAccountUI) A.refreshAccountUI(); };
            acts.append(g, d);
          }
          list.append(li);
        });
      };
      render(); renderAdmin = render;
      if (location.hash === "#admin") panel.scrollIntoView();
    }
    fill();
  });
})();
