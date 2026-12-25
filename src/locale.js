const browserLanguage = () => (/^ja(?:-|$)/i.test(navigator.language || "") ? "ja" : "en");
let languageMode = "auto";
try {
  const pref = localStorage.getItem("panda-language");
  if (["ja", "en"].includes(pref)) languageMode = pref;
} catch {}
let lang = languageMode === "auto" ? browserLanguage() : languageMode;
function L(ja, en) {
  return lang === "ja" ? ja : en;
}
function languageControls(c) {
  const row = document.createElement("label");
  row.className = "language";
  row.innerHTML =
    "<b>" +
    L("言語", "Language") +
    '</b><select aria-label="' +
    L("言語", "Language") +
    '" id="language"><option value="auto">' +
    L("ブラウザに合わせる", "Match browser") +
    '</option><option value="ja" lang="ja">日本語</option><option value="en" lang="en">English</option></select>';
  const select = row.querySelector("select");
  select.value = languageMode;
  select.onchange = () => setLanguage(select.value);
  c.querySelector(".pad").prepend(row);
}
function translateDesktop() {
  holidayLabel();
  soundUI();
  document.documentElement.lang = lang;
  document.title = L("レッサーパンダOS", "Red Panda OS") + " SHA-256";
  $("meta[name=description]").content = L(
    "あなたのデータを、全力で威嚇します。最大256匹のレッサーパンダと遊べる、ドット絵の空想OS。",
    "We hiss at your data with all our might. A pretend desktop with up to 256 pixel red pandas.",
  );
  $("header .os span").textContent = L("レッサーパンダOS", "Red Panda OS");
  $("#shaBadge").setAttribute("aria-label", labels.guard);
  $("#shaBadge").title = labels.guard;
  $("[data-menu=file]").textContent = L("ファイル", "File");
  $("[data-menu=view]").textContent = L("表示", "View");
  $("header [data-do=help]").textContent = labels.help;
  $("#tray").setAttribute("aria-label", L("システム設定", "System settings"));
  $("#status .title span").textContent = labels.stats;
  $("#status .ctrl").setAttribute("aria-label", L("ようすを閉じる", "Close status"));
  $("#readings").setAttribute("aria-label", L("なかま図鑑を開く", "Open Panda Book"));
  $("#talkIcon").lastChild.textContent = labels.chat;
  $("#smallTime").textContent = "";
  tick();
}
function setLanguage(pref) {
  languageMode = pref;
  try {
    localStorage.setItem("panda-language", pref);
  } catch {
    notify(L("言語の選択を保存できません", "Could not save your language preference"));
  }
  const next = pref === "auto" ? browserLanguage() : pref;
  if (next === lang) return;
  let original = sampleNote();
  let fresh = state.notes.find(
    (a) => a.id === 1 && a.name === original.name && a.text === original.text,
  );
  const previousNames = names;
  lang = next;
  if (fresh) {
    Object.assign(fresh, sampleNote());
    save();
  }
  labels = makeLabels();
  names = makeNames();
  traits = makeTraits();
  phrases = makePhrases();
  lastEvent = eventLanguage(lastEvent, previousNames);
  translateDesktop();
  launchers();
  readings();
  if (mode === "nap") $("#dock [data-do=moon]").setAttribute("aria-label", L("起こす", "Wake up"));
  for (const p of pets) {
    p.b.setAttribute("aria-label", nameOf(p.id));
    p.b.setAttribute(
      "aria-description",
      L(
        "クリックでなでる。長押しまたはドラッグで抱っこ。",
        "Click to pet. Hold or drag to pick up.",
      ),
    );
  }
  $("#menu").hidden = true;
  $("#menu").replaceChildren();
  $(".pop").hidden = true;
  for (const w of $$(".window")) {
    const k = w.dataset.app,
      c = w.lastElementChild;
    let draft = c.querySelector("#chatForm input")?.value,
      summary = c.querySelector("#handoff")?.value;
    let addr = c.querySelector("#webForm input")?.value;
    const originalSummary = c.querySelector("#handoff")?.defaultValue;
    let selected = c.querySelector("#editor")?.selectionStart;
    w.clean?.();
    w.setAttribute("aria-label", labels[k]);
    w.querySelector(".title span").textContent = labels[k];
    w.querySelector(".ctrl").setAttribute("aria-label", L("閉じる", "Close"));
    const friend = lastFriend;
    if (k === "chat") lastFriend = Number(c.dataset.friend);
    views[k](c, w);
    lastFriend = friend;
    if (draft) c.querySelector("#chatForm input").value = draft;
    if (summary !== undefined) {
      c.querySelector("#continue").click();
      if (summary !== originalSummary) c.querySelector("#handoff").value = summary;
    }
    if (addr) c.querySelector("#webForm input").value = addr;
    if (selected !== undefined) c.querySelector("#editor").setSelectionRange(selected, selected);
    fit(w);
  }
  $("#language")?.focus();
}
addEventListener("languagechange", () => {
  if (languageMode === "auto") setLanguage("auto");
});
