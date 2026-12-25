function confirmAction(host, question, detail, label, confirm) {
  const windowBox = host.closest(".window");
  let box = document.createElement("section");
  box.className = "decision pad";
  box.setAttribute("role", "alertdialog");
  box.setAttribute("aria-label", question);
  box.innerHTML = L(
    '<strong></strong><p></p><div><button class="btn cancel">キャンセル</button><button class="btn primary accept"></button></div>',
    '<strong></strong><p></p><div><button class="btn cancel">Cancel</button><button class="btn primary accept"></button></div>',
  );
  box.querySelector("strong").textContent = question;
  box.querySelector("p").textContent = detail;
  box.querySelector(".accept").textContent = label;
  host.prepend(box);
  for (let child of host.children) if (child !== box) child.inert = true;
  function dismiss() {
    box.remove();
    for (let child of host.children) child.inert = false;
    fit(windowBox);
  }
  box.querySelector(".cancel").onclick = dismiss;
  box.querySelector(".accept").onclick = () => {
    dismiss();
    confirm();
  };
  host.scrollTop = 0;
  fit(windowBox);
  box.querySelector(".cancel").focus();
}
function resetPack(host) {
  let detail =
    L(
      "増えた",
      "Remove the extra pandas and their chats from the Panda Book. Pandas to remove — ",
    ) +
    Math.max(0, state.count - 2) +
    L(
      "匹の図鑑とその子たちのおしゃべりを消します。メモ、ゴミ箱、設定は残ります。",
      ". Notes, Trash and settings will stay.",
    );
  if (state.count === 2)
    detail = L(
      "もみじとあんずを草原の真ん中に呼び戻します。メモ、ゴミ箱、設定は残ります。",
      "Bring Momiji and Anzu back to the center of the meadow. Notes, Trash and settings will stay.",
    );
  confirmAction(
    host,
    L("最初の２匹に戻す？", "Return to the first two pandas?"),
    detail,
    L("２匹に戻す", "Reset to two"),
    () => {
      endPickup();
      for (let win of $$(".window"))
        if (["chat", "book", "gear", "guard"].includes(win.dataset.app)) closeWin(win);
      $("[data-app=note]")?.clean?.();
      for (let id of chats.keys()) if (id >= 2) chats.delete(id);
      state.count = 2;
      state.plays = 0;
      joinNext = false;
      activeSeconds = 0;
      clearTimeout(stopTimer);
      mode = "sit";
      lastFriend = 0;
      lastEvent = L(
        "もみじとあんずが草原の真ん中で再会した。",
        "Momiji and Anzu reunited in the meadow.",
      );
      save();
      mount();
      readings();
      notify(L("もみじとあんずが帰ってきた！", "Momiji and Anzu are back!"));
    },
  );
}
function trashActions(host, list) {
  let toolbar = document.createElement("div");
  toolbar.className = "strip management";
  let n = list.length;
  toolbar.innerHTML =
    L("<span>メモ ", "<span>Notes · ") +
    n +
    L(
      '件</span><button class="btn emptyBin">ゴミ箱を空にする</button>',
      '</span><button class="btn emptyBin">Empty Trash</button>',
    );
  const empty = toolbar.querySelector("button");
  empty.disabled = n === 0;
  empty.onclick = () =>
    confirmAction(
      host,
      L("ゴミ箱を空にする？", "Empty Trash?"),
      n +
        L(
          "件のメモを完全に削除します。この操作は元に戻せません。",
          (n === 1 ? " note" : " notes") + " will be permanently deleted. This cannot be undone.",
        ),
      L("完全に削除", "Delete permanently"),
      () => {
        const keep = state.notes;
        state.notes = state.notes.filter((note) => !note.deleted || !list.includes(note));
        if (!save()) {
          state.notes = keep;
          return;
        }
        updateLists();
        notify(n + L("件のメモを削除しました。", n === 1 ? " note deleted." : " notes deleted."));
        fit(host.closest(".window"));
      },
    );
  host.append(toolbar);
}
function packInfo() {
  let n = state.count;
  return (
    (n > 12
      ? L("全", "Total pandas · ") +
        n +
        L("匹のうち草原には", ". In the meadow · ") +
        pets.length +
        L("匹。ほかの子は図鑑で休憩中。", ". The rest are in the Panda Book. ")
      : n === 12
        ? L("草原は満員。", "The meadow is full. ")
        : "") +
    (n >= MAX_PANDAS
      ? L("256匹、全員集合！", "All 256 pandas are here!")
      : n >= 12
        ? L("新しい子は「＋」で呼べます。", "Use + to invite more.")
        : state.auto
          ? L(
              "８回遊ぶか５分たつと、１匹増えます。",
              "A new panda arrives after eight play sessions or five minutes.",
            )
          : L("自動で増えるのはお休み中。", "New arrivals are paused."))
  );
}

soundInit();
translateDesktop();
const requestedApp = new URLSearchParams(location.search).get("app");
const startupApp = new Map([
  ["bowling", "bowl"],
  ["pinball", "pin"],
  ["diary", "diary"],
  ["sweeper", "sweep"],
  ["solitaire", "sol"],
]).get(requestedApp);
if (startupApp) openApp(startupApp);
