/* Per-language story content. Drop translated stories and narration in here:
   window.LT_I18N.km["the-fox-and-the-moon"] = { title, description, sections:[{heading, paragraphs:[...]}],
     audio: "audio/km/the-fox-and-the-moon.mp3", duration: 300, cues: [0, 5.2, ...] };
   Same for "zh". Anything missing falls back to the English story and audio. */
window.LT_I18N = window.LT_I18N || { km: {}, zh: {} };
(function () {
  let lang = "en";
  try { lang = localStorage.getItem("lt_lang") || "en"; } catch (e) {}
  const pack = window.LT_I18N[lang] || {};
  window.LT_STORIES.forEach((s) => {
    const t = pack[s.id];
    if (!t) return;
    if (t.title) s.title = t.title;
    if (t.description) s.description = t.description;
    if (t.sections) s.sections = t.sections;
    if (t.audio) { s.audioSrc = t.audio; s.audioInfo = { duration: t.duration, cues: t.cues }; s.minutes = Math.max(1, Math.round(t.duration / 60)); }
  });
})();
