/* Parent dashboard: PIN, child profiles, progress and settings. Everything is kept in this browser for now. */
(function () {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const email = get("lt_user", null);
  const $ = (s) => document.querySelector(s);
  const el = (tag, text, props) => { const n = document.createElement(tag); if (text) n.textContent = text; return Object.assign(n, props || {}); };
  const field = "padding:10px;border:1px solid var(--line);border-radius:10px;font:inherit;background:var(--bg);color:inherit";
  const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const mine = (k, d) => get(k, {})[email] ?? d;
  const put = (k, v) => { const a = get(k, {}); a[email] = v; set(k, a); };
  const byId = (id) => (window.LT_STORIES || []).find((s) => s.id === id);

  async function main() {
    if (!email) return;
    const gate = $("[data-gate]"), app = $("[data-app]"), pinHash = mine("lt_pin", null);
    // A child profile is active: the parent must enter the PIN to get back in.
    if (get("lt_child", {})[email] && pinHash) {
      app.hidden = true;
      const pin = el("input", "", { type: "password", inputMode: "numeric", maxLength: 4, placeholder: "Parent PIN" }); pin.style.cssText = field; pin.setAttribute("aria-label", "Parent PIN");
      const go = el("button", "Unlock", { type: "button", className: "btn" }), msg = el("p", "", { className: "results__count" });
      go.onclick = async () => { if ((await sha(email + pin.value)) === pinHash) { const c = get("lt_child", {}); delete c[email]; set("lt_child", c); location.reload(); } else msg.textContent = "That PIN is not right."; };
      gate.append(el("p", "A child profile is active. Enter the parent PIN to open the dashboard.", { className: "results__count" }), pin, " ", go, msg);
      return;
    }
    gate.hidden = true; draw();
  }

  function draw() {
    const kids = mine("lt_children", []);
    // 1. PIN
    const pinBox = $("[data-pin]"), pin = el("input", "", { type: "password", inputMode: "numeric", maxLength: 4, placeholder: "4 digits" }); pin.style.cssText = field; pin.setAttribute("aria-label", "New parent PIN");
    const savePin = el("button", mine("lt_pin", null) ? "Change PIN" : "Save PIN", { type: "button", className: "btn" }), pmsg = el("p", "", { className: "results__count" });
    savePin.onclick = async () => { if (!/^\d{4}$/.test(pin.value)) return (pmsg.textContent = "Use exactly 4 digits."); put("lt_pin", await sha(email + pin.value)); location.reload(); };
    pinBox.append(el("p", mine("lt_pin", null) ? "A PIN is set. It protects this dashboard while a child profile is in use." : "Set a 4-digit PIN first. It keeps children out of this dashboard.", { className: "results__count" }), pin, " ", savePin, pmsg);

    // 2. Child profiles
    const list = $("[data-kids]");
    const paintKids = () => {
      list.textContent = "";
      kids.forEach((k) => {
        const row = el("div", "", { className: "filters" });
        row.append(el("span", `${k.avatar} ${k.name} (age ${k.age})${k.noHorror ? " · no scary stories" : ""}${k.maxDiff ? " · up to " + k.maxDiff : ""}`));
        const use = el("button", "Use this profile", { type: "button", className: "filter" }); use.disabled = !mine("lt_pin", null);
        use.onclick = () => { const c = get("lt_child", {}); c[email] = k.id; set("lt_child", c); location.href = "index.html"; };
        const del = el("button", "Remove", { type: "button", className: "filter" });
        del.onclick = () => { if (!confirm("Remove " + k.name + " and their reading history?")) return; put("lt_children", kids.filter((x) => x.id !== k.id)); location.reload(); };
        row.append(use, del); list.append(row);
      });
      if (!kids.length) list.append(el("p", "No child profiles yet."));
    };
    paintKids();
    const name = el("input", "", { placeholder: "Child's name", maxLength: 30 }); name.style.cssText = field; name.setAttribute("aria-label", "Child's name");
    const sel = (label, opts) => { const s = el("select", "", { className: "filter" }); s.setAttribute("aria-label", label); opts.forEach(([v, t]) => s.add(new Option(t, v))); return s; };
    const avatar = sel("Avatar", ["🦊", "🐻", "🐰", "🦉", "🐉", "🦄", "🐸", "🧚"].map((a) => [a, a]));
    const age = sel("Age", Array.from({ length: 10 }, (_, i) => [String(i + 3), "Age " + (i + 3)]));
    const diff = sel("Hardest stories allowed", [["", "All difficulties"], ["easy", "Easy stories only"], ["medium", "Up to medium"]]);
    const horror = el("input", "", { type: "checkbox", checked: true }); horror.setAttribute("aria-label", "Hide scary stories");
    const add = el("button", "Add child profile", { type: "button", className: "btn" });
    add.onclick = () => {
      if (!name.value.trim()) return name.focus();
      kids.push({ id: "k" + Date.now().toString(36), name: name.value.trim(), avatar: avatar.value, age: Number(age.value), noHorror: horror.checked, maxDiff: diff.value });
      put("lt_children", kids); location.reload();
    };
    const hl = el("label", " Hide scary (Horror) stories"); hl.prepend(horror);
    $("[data-add]").append(name, " ", avatar, " ", age, " ", diff, " ", hl, " ", add);

    // 3. Progress per profile
    const sel2 = el("select", "", { className: "filter" }); sel2.setAttribute("aria-label", "Show progress for");
    sel2.add(new Option("My own progress", email)); kids.forEach((k) => sel2.add(new Option(k.name, email + "#" + k.id)));
    const out = $("[data-report]"); $("[data-who]").append(sel2);
    const report = () => {
      const key = sel2.value, data = (k) => get(k, {})[key] || {};
      const done = data("lt_done"), reading = data("lt_read"), quizzes = data("lt_quiz"), game = get("lt_game", {})[key] || 0;
      out.textContent = "";
      const section = (title, rows, empty) => { out.append(el("h3", title)); const ul = el("ul"); ul.style.cssText = "padding-left:18px;line-height:1.9"; rows.forEach((r) => ul.append(el("li", r))); if (!rows.length) ul.append(el("li", empty)); out.append(ul); };
      section(`Completed stories (${Object.keys(done).length})`, Object.entries(done).map(([id, t]) => `${(byId(id) || {}).title || id} · ${new Date(t).toLocaleDateString()}`), "No finished stories yet.");
      section("In progress", Object.entries(reading).filter(([id]) => !done[id]).map(([id, r]) => `${(byId(id) || {}).title || id} · ${Math.round(r.p * 100)}% read`), "Nothing in progress.");
      section("Learning progress", Object.entries(quizzes).map(([id, r]) => `Quiz: ${(byId(id) || {}).title || id} · ${r.score} of ${r.total}`).concat(game ? [`Word match best score: ${game} of 5`] : []), "No quizzes taken yet.");
    };
    sel2.onchange = report; report();
  }
  document.addEventListener("DOMContentLoaded", main);
})();
