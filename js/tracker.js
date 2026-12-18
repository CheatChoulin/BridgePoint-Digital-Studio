/* Visitor tracker: sends one fetch() to the backend (/api/track) on every page load. */
(function () {
  var API = "/api/track";
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 3) | 8).toString(16);
    });
  }
  var vid, sid, newSession = false, email = "";
  try {
    vid = localStorage.getItem("lt_vid");
    if (!vid) { vid = uuid(); localStorage.setItem("lt_vid", vid); }
    sid = sessionStorage.getItem("lt_sid");
    if (!sid) { sid = uuid(); sessionStorage.setItem("lt_sid", sid); newSession = true; }
    email = JSON.parse(localStorage.getItem("lt_user")) || "";
  } catch (e) { vid = vid || uuid(); }

  var payload = {
    visitorId: vid,
    newSession: newSession,
    path: location.pathname + location.search,
    title: document.title,
    referrer: document.referrer,
    email: typeof email === "string" ? email : "",
    language: navigator.language,
    timezone: (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone,
    screen: screen.width + "x" + screen.height
  };

  try {
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(function () {});
  } catch (e) {}
})();
