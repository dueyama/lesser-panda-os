const clamp = (x, l, h) => Math.max(l, Math.min(h, x));
let z = 15,
  lastFriend = 0,
  lastEvent = L(
    "草原でとなりの子と、しっぽの長さをくらべていた。",
    "I was comparing tail lengths with my neighbor in the meadow.",
  );

function pic(id, pose = "sit", cls = "") {
  return '<img class="' + cls + '" alt="" src="' + panda(id, pose).toDataURL() + '">';
}
function fit(w, x = w.offsetLeft, y = w.offsetTop) {
  let bar = $("header").offsetHeight;
  w.style.left = clamp(x, 3, innerWidth - w.offsetWidth - 3) + "px";
  w.style.top = clamp(y, bar + 4, innerHeight - w.offsetHeight - 9) + "px";
}
function clampWindows() {
  $$(".window").forEach((w) => fit(w));
}
function bring(w) {
  if (z > 420) {
    let i = 10;
    $$(".window")
      .sort((a, b) => a.style.zIndex - b.style.zIndex)
      .forEach((el) => (el.style.zIndex = ++i));
    z = i;
  }
  w.style.zIndex = ++z;
}
function closeWin(w) {
  w.clean?.();
  w.remove();
}
function openApp(k) {
  let w = $('[data-app="' + k + '"]');
  if (w) {
    bring(w);
    inviteClimber(w);
    if (k === "chat") renderChat(w.querySelector(".content"));
    return w;
  }
  w = document.createElement("section");
  w.className = "window panel";
  w.dataset.app = k;
  w.setAttribute("aria-label", labels[k]);
  w.innerHTML =
    '<div class="title">' +
    art(k === "guard" ? "shield" : iconsList.includes(k) ? k : k === "chat" ? "heart" : "face") +
    "<span>" +
    labels[k] +
    L(
      '</span><button class="ctrl" aria-label="閉じる">×</button></div><div class="content"></div>',
      '</span><button class="ctrl" aria-label="Close">×</button></div><div class="content"></div>',
    );
  document.body.append(w);
  bring(w);
  w.querySelector(".ctrl").onclick = () => closeWin(w);
  w.onpointerdown = () => bring(w);
  let title = w.firstElementChild;
  title.onpointerdown = (e) => {
    if (e.target.closest("button")) return;
    title.setPointerCapture(e.pointerId);
    let dx = e.clientX - w.offsetLeft,
      dy = e.clientY - w.offsetTop;
    title.onpointermove = (m) => fit(w, m.clientX - dx, m.clientY - dy);
    title.onlostpointercapture = () => (title.onpointermove = null);
  };
  views[k](w.lastElementChild, w);
  let delta = ($$(".window").length - 1) * 12;
  fit(w, (innerWidth - w.offsetWidth) / 2 + delta, (innerHeight - w.offsetHeight) / 2 + delta + 14);
  inviteClimber(w);
  return w;
}
addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (grip) {
      endPickup();
      return;
    }
    if ($(".decision")) {
      $(".decision .cancel").click();
      return;
    }
    if (!$("#menu").hidden) {
      $("#menu").hidden = true;
      $$(".active").forEach((el) => el.classList.remove("active"));
      return;
    }
    let w = $$(".window").sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
    if (w) closeWin(w);
  }
});
const views = {
  guard,
  diary,
  pin,
  bowl,
  sweep,
  sol,
  about: (c) => {
    c.innerHTML =
      '<div class="pad" id="release" style="text-align:center">' +
      pic(0, "boo") +
      "<h2>" +
      document.title +
      '</h2><b class="version">' +
      L("v1.10.0　「ぼくのリンゴは？」", "v1.10.0 · Where’s my apple?") +
      "</b><p>" +
      shaMotto() +
      "</p>" +
      shaLetters() +
      "<p>" +
      L(
        "プロセッサ　笹 2本<br>メモリ　昨日のことは忘れた",
        "Processor　Two bamboo shoots<br>Memory　Yesterday is a blur",
      ) +
      '</p><div class="patrolActions"><button class="btn primary" data-do="guard">' +
      art("shield") +
      L("警備隊を呼ぶ", "Hiss Patrol") +
      '</button><button id="sniff" class="btn">' +
      L("更新を確認", "Check for updates") +
      '</button></div><div class="result" role="status"></div><small>' +
      L("文字", "Font") +
      "　DotGothic16 / Fontworks</small></div>";
    let n = 0;
    c.querySelector("#sniff").onclick = () => {
      const responses = [
        [
          "eat",
          L(
            "お弁当を確認。たまご焼きが１個減りました。",
            "Lunch checked. One piece of omelet is missing.",
          ),
        ],
        ["nap", L("更新担当が寝ています。", "The update team is asleep.")],
        ["love", L("しっぽは、すでにもふもふです。", "Tail fluff is already up to date.")],
      ];
      let [pose, text] = responses[n++ % responses.length];
      if (pose === "eat") pose = "snack-lunch";
      c.querySelector("img").src = panda(0, pose).toDataURL();
      c.querySelector(".result").textContent = text;
    };
  },
  help: (c) =>
    (c.innerHTML =
      L(
        '<div class="pad"><h2>草原の使い方</h2><p>下のゲームパッドから、レッサーパンダボーリング、レッサー3Dピンボール、レッサースイーパー、ソリティアで遊べます。</p><p>リンゴをころがすボーリングは、レッサーパンダたちが考案した遊びです。全員、本人の意思で参加しています。リンゴが手前で止まったら、ころんと回ってシートの上でおやつ。残った子は万歳！</p><p>ピンボールは発射ボタンかスペースを長押しして離し、左右キーか台の左右を押して打ちます。３匹に当てると３球に増えて得点２倍！</p><p>「日記」は日替わりの当番制。いっしょに遊ぶと今日のページに書き足します。お留守番の日は想像のお話です。読んだら肉球スタンプを押してね。</p><p>ゲームを閉じても、このページを開いている間は続きから遊べます。</p><p>最初は音がオフです。上のスピーカーで鳴き声をオンにしてみてね。設定では音量を変えたり、３つの声を聴き比べたりできます。「SHA-256」を押すと警備隊が集合。脅威を発見すると全員で威嚇します。256匹での訓練には助っ人が来るので、図鑑の数は変わりません。</p><p>クリックでなでると「くるる〜」。長押しやドラッグで抱っこすると「キュッ！」。影を目印に、草原や窓の上にそっと置いてね。ハートで全員をなでて、りんごでおやつ。中央の両手を上げた顔で一斉に威嚇します。月をもう一度押すと起きます。</p><p>８回遊ぶか、画面を開いて５分たつと、12匹まで１匹ずつ増えます。それ以上は＋の顔や図鑑から、最大256匹まで呼んでね。草原には一度に12匹まで出て、図鑑から入れ替えられます。設定や図鑑で最初の２匹に戻せます。</p><p>草原を押すと近くの子が走ってきます。窓を開いたら、上にも注目！</p><p>エディタに「お弁当」「疲れた」「眠い」などと書いてみてね。「仕事」で手を止めると、休憩に書き換えられます。「元に戻す」で直せます。笹ブラウザでは「威嚇」「寝る」を選んで場所を指定してください。</p><p>メモと図鑑はこのブラウザに保存されます。おしゃべりは定型の返事です。会話の続きは自分のChatGPTに持っていけます。</p>',
        '<div class="pad"><h2>Life in the meadow</h2><p>Use the gamepad for Red Panda Bowling, Red Panda 3D Pinball, Lesser Sweeper and Solitaire. Close and reopen a game to resume while this page is open.</p><p>The pandas invented apple bowling. Everyone volunteered to play! The apple comes to a gentle stop. The pandas who roll over for a snack get a bite, and the rest cheer!</p><p>In Pinball, hold and release Launch or Space. Use the arrow keys or tap either half of the table to flip. Hit all three pandas to unlock three balls and double points!</p><p>Open the Diary to see who’s writing today. Play together to add memories. Days away get little imaginary stories. Leave a paw stamp after reading.</p><p>Sound starts off. Tap the speaker to hear the pandas. Adjust the volume and preview all three calls in Settings. Click SHA-256 in the menu bar to call the Hiss Patrol. Everyone stands up when they spot trouble. Borrow extra pandas for a drill without changing your Panda Book.</p><p>Click to pet a panda and hear it purr. Hold or drag to pick it up with a squeak. Follow the shadow to set it down on the grass or a window. The heart pets everyone. The apple gives them a snack. Pick the face with raised paws for a standoff. Tap the moon again to wake everyone up.</p><p>A new panda arrives after eight play sessions or five minutes, up to 12. Use the + face or Panda Book to invite up to 256. The meadow fits 12 at a time. Switch groups in the Panda Book, or return to the original pair there or in Settings.</p><p>Click the grass to call a nearby panda. Open a window and watch its top edge!</p><p>Type “lunch”, “tired” or “sleepy” in the Editor. Pause after “work” and someone may sneak in a nap. Undo puts your text back. In Bamboo Web, select Paws up or Nap, then pick a spot.</p><p>Notes and pandas stay in this browser. Chat uses preset replies. You can copy the conversation to your own ChatGPT.</p>',
      ) +
      control("chat") +
      "</div>"),
  gear: (c) => {
    c.innerHTML =
      L(
        '<div class="pad"><b>草原の色</b><div id="themes">',
        '<div class="pad"><b>Meadow colors</b><div id="themes">',
      ) +
      [L("夕焼け", "Sunset"), L("ラムネ", "Soda"), L("ぶどう", "Grape")]
        .map(
          (t, i) =>
            '<button class="btn" style="background:' +
            ["#ffb6a6", "#acf0e8", "#dbb7ec"][i] +
            '">' +
            t +
            "</button>",
        )
        .join("") +
      "</div>" +
      [
        ["roam", L("自由に歩き回る", "Let pandas roam")],
        ["auto", L("仲間が自然に増える", "Let pandas join on their own")],
        ["prank", L("エディタの言葉に反応する", "React to words in the Editor")],
        ["stats", L("なかまのようすを表示", "Show panda status")],
        ["clock", L("時計を表示", "Show clock")],
      ]
        .map(
          ([k, t]) =>
            '<label class="check"><input type="checkbox" data-pref="' +
            k +
            '" ' +
            ((k in state ? state[k] : !$("#" + (k === "stats" ? "status" : k)).hidden)
              ? "checked"
              : "") +
            ">" +
            t +
            "</label>",
        )
        .join("") +
      L(
        '<p>この端末のブラウザに保存します。</p><p class="packInfo" id="gearCount">',
        '<p>Saved in this browser.</p><p class="packInfo" id="gearCount">',
      ) +
      packInfo() +
      L(
        '</p><div class="strip"><button class="btn resetPack">最初の２匹に戻す</button>',
        '</p><div class="strip"><button class="btn resetPack">Reset to two pandas</button>',
      ) +
      control("help") +
      "</div></div>";
    seasonControls(c);
    languageControls(c);
    soundControls(c);
    c.querySelector(".resetPack").onclick = () => resetPack(c);
    $$("#themes button").forEach((b, i) => {
      let theme = ["peach", "spring", "dusk"][i];
      b.classList.toggle("selected", season === "meadow" && theme === state.theme);
      b.onclick = () => {
        document.body.className = state.theme = theme;
        chooseSeason("meadow");
        views.gear(c);
      };
    });
    $$("[data-pref]").forEach(
      (b) =>
        (b.onchange = () => {
          let k = b.dataset.pref;
          if (k in state) state[k] = b.checked;
          else $("#" + (k === "stats" ? "status" : k)).hidden = !b.checked;
          save();
          if ($("#prank")) {
            $("#prank").checked = state.prank;
            $("#prank").onchange();
          }
          if (k === "auto") {
            joinNext = false;
            activeSeconds = 0;
            state.plays = 0;
            save();
            $("#gearCount").textContent = packInfo();
          }
          if (k === "roam") {
            endPickup();
            position();
            animatePets();
            inviteClimber(frontWindow());
          }
        }),
    );
  },
  book: (c) => {
    c.innerHTML =
      '<div class="strip management"><span id="bookcount"></span>' +
      control("add") +
      L(
        '<button class="btn resetPack">最初の２匹に戻す</button></div><p class="packInfo" id="capacity"></p><div id="booklist"></div>',
        '<button class="btn resetPack">Reset to two pandas</button></div><p class="packInfo" id="capacity"></p><div id="booklist"></div>',
      );
    c.querySelector(".resetPack").onclick = () => resetPack(c);
    listPandas();
  },
  file: (c) => fileList(c, false),
  trash: (c) => fileList(c, true),
  note: editor,
  web: browserApp,
  chat: renderChat,
};
const makeTraits = () => [
  L("なでられたい隊長", "Head pat captain"),
  L("お花と昼寝が好き", "Flower and nap fan"),
  L("笹のソムリエ", "Bamboo sommelier"),
  L("自称・森の番人", "Forest ranger"),
  L("威嚇されると照れる", "Shy in standoffs"),
  L("しっぽ研究家", "Tail researcher"),
  L("りんご最優先", "Apples first"),
  L("すぐ寝落ちする", "Instant napper"),
];
let traits = makeTraits();
function listPandas(page = Math.floor((state.count - 1) / 12)) {
  let q = $("#booklist");
  q.replaceChildren();
  $("#capacity").textContent = packInfo();
  let rally = $("#rally");
  if (!rally) {
    rally = document.createElement("div");
    rally.id = "rally";
    q.before(rally);
  }
  rally.innerHTML =
    "<b>" +
    state.count +
    ' / 256</b><button class="btn" id="fillBook">' +
    L("256匹まで呼ぶ", "Fill to 256") +
    '</button><button class="btn" data-do="guard">' +
    art("shield") +
    "SHA-256</button>";
  $("#fillBook").onclick = () => enlist(q.closest(".content"));
  $("#fillBook").disabled = state.count >= MAX_PANDAS;
  $("[data-app=book] [data-do=add]").disabled = state.count >= MAX_PANDAS;
  $("#bookcount").textContent = L("なかま　", "Pandas · ") + state.count + L("匹", "");
  for (let i = page * 12; i < Math.min(page * 12 + 12, state.count); i++) {
    let b = document.createElement("button");
    b.className = "card";
    b.innerHTML =
      pic(i, i % 5 === 3 ? "boo" : "sit") +
      nameOf(i) +
      "<small>" +
      traits[i % 8] +
      L("</small><small>おしゃべり</small>", "</small><small>Chat</small>");
    b.onclick = () => {
      lastFriend = i;
      openApp("chat");
    };
    q.append(b);
  }
  if (state.count > 12) {
    let bar = document.createElement("div");
    bar.style.gridColumn = "1/-1";
    bar.className = "strip paging";
    for (let [t, p] of [
      [L("前へ", "Previous"), page - 1],
      [L("草原で会う", "Meet this group"), page],
      [L("次へ", "Next"), page + 1],
    ]) {
      let b = document.createElement("button");
      b.className = "btn";
      b.textContent = t;
      b.disabled = p < 0 || p * 12 >= state.count;
      b.onclick = () => {
        if (p === page) {
          mount(Math.min(page * 12, Math.max(0, state.count - 2)));
          closeWin(q.closest(".window"));
        } else listPandas(p);
      };
      bar.append(b);
    }
    const jump = document.createElement("select");
    jump.className = "bookJump";
    jump.setAttribute("aria-label", L("ページ", "Page"));
    for (let i = 0; i < Math.ceil(state.count / 12); i++) {
      let o = document.createElement("option");
      o.value = i;
      o.textContent = i + 1 + " / " + Math.ceil(state.count / 12);
      jump.append(o);
    }
    jump.value = page;
    jump.onchange = () => listPandas(Number(jump.value));
    bar.prepend(jump);
    q.prepend(bar);
  }
  q.closest(".content").scrollTop = 0;
  fit(q.closest(".window"));
}
function fileList(c, trash) {
  let arr = state.notes.filter((x) => !!x.deleted === trash);
  c.innerHTML = trash
    ? ""
    : L(
        '<div class="toolbar"><button class="new">＋ 新しいメモ</button></div>',
        '<div class="toolbar"><button class="new">+ New note</button></div>',
      );
  if (trash) trashActions(c, arr);
  if (!trash) c.querySelector(".new").onclick = () => loadDoc();
  if (!arr.length)
    c.insertAdjacentHTML(
      "beforeend",
      '<div class="pad">' +
        (trash
          ? L("空っぽ。さっき誰かが食べたかも。", "Empty. Someone may have eaten it.")
          : L("メモはまだありません。", "No notes yet.")) +
        "</div>",
    );
  for (let a of arr) {
    let row = document.createElement("div");
    row.className = "listItem";
    row.innerHTML =
      "<button>" +
      art("note") +
      '<span></span></button><button class="btn">' +
      (trash ? L("復元", "Restore") : L("ゴミ箱へ", "Move to Trash")) +
      "</button>";
    row.querySelector("span").textContent = a.name || L("無題.txt", "Untitled.txt");
    row.firstChild.onclick = () => {
      if (trash) {
        a.deleted = false;
        save();
        updateLists();
      }
      loadDoc(a.id);
    };
    row.lastChild.onclick = () => {
      a.deleted = !trash;
      if (a.deleted && state.current === a.id) {
        let w = $("[data-app=note]");
        if (w) closeWin(w);
        state.current = null;
      }
      save();
      updateLists();
    };
    c.append(row);
  }
}
function updateLists() {
  for (let k of ["file", "trash"]) {
    let c = $("[data-app=" + k + "] .content");
    if (c) views[k](c);
  }
}
function loadDoc(id) {
  let w = $("[data-app=note]");
  if (w) closeWin(w);
  state.current = id;
  openApp("note");
}
function invader(host, id) {
  let el = document.createElement("div");
  el.className = "invader";
  el.style.left = host.clientWidth + "px";
  el.style.bottom = "4px";
  host.append(el);
  return function move(pose, x, y, text) {
    let w = Math.min(132, host.clientWidth * 0.34, host.clientHeight * 0.6);
    el.className = "invader " + pose;
    el.style.width = w + "px";
    el.innerHTML = pic(id, pose) + (text ? "<span>" + text + "</span>" : "");
    el.style.left = clamp(x - w / 2, 4, host.clientWidth - w - 4) + "px";
    el.style.bottom =
      clamp(
        host.clientHeight - y - w * 0.53,
        -6,
        host.clientHeight - w * (pose === "boo" ? 1.18 : 0.83) - 32,
      ) + "px";
    return el;
  };
}
function editor(c, w) {
  let a = state.notes.find((x) => x.id === state.current && !x.deleted);
  if (!a) {
    a = { id: Date.now(), name: L("無題.txt", "Untitled.txt"), text: "" };
    state.notes.push(a);
    state.current = a.id;
    save();
    updateLists();
  }
  c.innerHTML =
    L(
      '<div class="toolbar"><button id="new">新規</button><input aria-label="ファイル名" id="filename"><button id="download">.txt 保存</button></div><div class="paper"><textarea id="editor" placeholder="「お弁当」「疲れた」「眠い」って書いてみてね。" spellcheck="false" aria-label="本文"></textarea></div><div class="strip"><label class="check"><input id="prank" type="checkbox">ことばに反応</label><span id="count"></span><button class="btn" id="undo" disabled>元に戻す</button><button class="btn" id="scare">',
      '<div class="toolbar"><button id="new">New</button><input aria-label="File name" id="filename"><button id="download">Save .txt</button></div><div class="paper"><textarea id="editor" placeholder="Try typing “lunch”, “tired” or “sleepy”." spellcheck="false" aria-label="Note text"></textarea></div><div class="strip"><label class="check"><input id="prank" type="checkbox">Word reactions</label><span id="count"></span><button class="btn" id="undo" disabled>Undo</button><button class="btn" id="scare">',
    ) +
    art("boo") +
    L("威嚇</button></div>", "Paws up</button></div>");
  let ed = $("#editor"),
    fn = $("#filename"),
    pr = $("#prank"),
    undo = $("#undo"),
    timer,
    approach,
    exit,
    composing = false,
    back = w.undoNote,
    visitor,
    guest;
  pr.checked = state.prank;
  ed.value = a.text;
  fn.value = a.name;
  undo.disabled = !back;
  $("#new").onclick = () => loadDoc();
  fn.oninput = () => {
    a.name = fn.value;
    save();
    updateLists();
  };
  $("#download").onclick = () => {
    let l = document.createElement("a");
    l.download = (a.name || L("無題", "Untitled")).replace(/\.txt$/i, "") + ".txt";
    l.href = URL.createObjectURL(new Blob([ed.value], { type: "text/plain;charset=utf-8" }));
    l.click();
    setTimeout(() => URL.revokeObjectURL(l.href), 1000);
  };
  function cancel() {
    clearTimeout(timer);
    clearTimeout(approach);
    clearTimeout(exit);
    visitor?.remove();
    visitor = null;
    if (guest) {
      guest.b.hidden = false;
      guest = null;
    }
    c.querySelector(".reply")?.remove();
  }
  w.clean = () => {
    stopCall("note");
    cancel();
    w.undoNote = back;
  };
  pr.onchange = () => {
    state.prank = pr.checked;
    save();
    cancel();
    let other = $("[data-pref=prank]");
    if (other) other.checked = pr.checked;
  };
  function sync() {
    a.text = ed.value;
    save();
    $("#count").textContent = a.text.length + L("文字", " chars");
  }
  sync();
  function prank(manual = false) {
    cancel();
    if (composing) return;
    let pos = ed.selectionEnd,
      pre = ed.value.slice(0, pos);
    let react = manual
      ? { kind: "boo", pose: "boo", text: L("しゃーーっ！", "Rawrrr!") }
      : reactionTo(pre);
    if (!react) return;
    let candidates = pets.filter((p) => p !== grip?.a);
    guest =
      candidates.find((p) => p.trip?.ledge === w) ||
      candidates[Math.floor(Math.random() * candidates.length)];
    guest.b.hidden = true;
    let id = guest.id,
      host = $(".paper");
    let move = invader(host, id),
      x = host.clientWidth - 98,
      y = host.clientHeight - 70;
    if (ed.scrollHeight > ed.clientHeight || pre.split("\n").length * 32 > ed.clientHeight - 145)
      y = 95;
    visitor = move("walk", host.clientWidth + 80, y);
    visitor.dataset.reaction = react.kind;
    let own = visitor;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (visitor === own) move("walk", x, y);
      }),
    );
    approach = setTimeout(() => {
      if (composing || (!state.prank && !manual)) {
        cancel();
        return;
      }
      if (react.pose === "boo") {
        hiss(1, "note");
        react.text = L("SHA! シャーッ！", "SHA! Hiss!");
      }
      move(react.pose, x, y);
      let bubble = document.createElement("aside");
      bubble.className = "reply";
      bubble.setAttribute("role", "status");
      bubble.style.bottom = visitor.style.bottom;
      let caption = document.createElement("b"),
        sentence = document.createElement("span");
      caption.textContent = nameOf(id);
      sentence.textContent = react.text;
      bubble.append(caption, sentence);
      host.append(bubble);
      lastFriend = id;
      lastEvent =
        L("エディタに遊びに来た。", "I visited the Editor. ") +
        (react.food
          ? L("おすそわけをおねだりした。", "I asked for a bite.")
          : react.pose === "nap"
            ? L("文章のとなりで寝始めた。", "I fell asleep next to the words.")
            : react.pose === "love"
              ? L("そっと寄り添った。", "I snuggled up.")
              : L("書いている人に声をかけた。", "I said hi to the writer."));
      if (react.food) {
        let give = document.createElement("button"),
          later = document.createElement("button");
        give.className = "btn primary";
        give.textContent =
          react.kind === "drink"
            ? L("お水をあげる", "Give water")
            : L("ひとくちあげる", "Share a bite");
        later.className = "btn";
        later.textContent = L("あとで", "Later");
        bubble.append(give, later);
        function answer(yes) {
          clearTimeout(exit);
          give.remove();
          later.remove();
          sentence.textContent = yes
            ? shareSnack(react.kind)
            : L("じゃあ、いい子で待つね。", "Okay, I’ll be good and wait.");
          lastEvent = yes
            ? L(
                "エディタでおすそわけをもらって、にこにこしている。",
                "Someone shared a snack with me in the Editor. I’m all smiles.",
              )
            : L("おやつを待っている。", "I’m waiting for a snack.");
          move(yes ? "eat" : "sit", x, y);
          if (yes) diaryEvent(react.kind === "lunch" ? "lunch" : "share", id);
          if (yes) visitor.querySelector("img").src = panda(id, "snack-" + react.kind).toDataURL();
          exit = setTimeout(cancel, 2900);
        }
        give.onclick = () => answer(true);
        later.onclick = () => answer(false);
        exit = setTimeout(cancel, 16000);
        return;
      }
      const repl = [
        ["お仕事", "おひるね"],
        ["仕事", "おひるね"],
        ["会議", "笹パーティー"],
        ["勉強", "もふもふ"],
        ["締切", "おやつ"],
        ["パンダ", "大先生"],
        ["作業", "ごろごろ"],
        ["提出", "休憩"],
        ["です", "でしゅ"],
        ["。", "なのだ。"],
      ];
      const swaps = {
        work: "nap",
        meeting: "bamboo party",
        study: "snuggles",
        deadline: "snack time",
        chores: "lounging",
        panda: "Professor Fluff",
        homework: "nap time",
      };
      const word = pre.match(/\b(work|meeting|study|deadline|chores|panda|homework)$/i)?.[0];
      let pair = word ? [word, swaps[word.toLowerCase()]] : repl.find(([s]) => pre.endsWith(s));
      if (manual || (react.kind === "work" && pair)) {
        let old = pair?.[0] || Array.from(pre).at(-1) || "",
          fresh = pair?.[1] || old + L("（しゃーっ）", " (rawr!)");
        if (!manual) {
          move("nap", x, y);
          sentence.textContent = L("休憩に変えといたよ。すぴー…", "I penciled in a nap. Zzz…");
        }
        lastEvent = manual
          ? L(
              "エディタで文字を威嚇して書き換えた。",
              "I growled at the words in the Editor and changed them.",
            )
          : L(
              "エディタで予定を書き換えて、休憩をすすめた。",
              "I changed the plan in the Editor to make room for a break.",
            );
        let start = pos - old.length;
        diaryEvent(manual ? "swap" : "edit", id);
        ed.setRangeText(fresh, start, pos, "end");
        sync();
        undo.disabled = false;
        back = { start, old, fresh, changed: ed.value };
      }
      exit = setTimeout(cancel, 4100);
    }, 570);
  }
  $("#scare").onclick = () => prank(true);
  undo.onclick = () => {
    if (!back) return;
    cancel();
    ed.setRangeText(back.old, back.start, back.start + back.fresh.length, "end");
    sync();
    back = null;
    undo.disabled = true;
    ed.focus();
  };
  ed.oncompositionstart = () => {
    composing = true;
    cancel();
  };
  ed.oncompositionend = () => {
    composing = false;
    edited();
  };
  function edited() {
    cancel();
    sync();
    if (back) {
      let diff = ed.value.length - back.changed.length;
      if (ed.value.slice(back.start, back.start + back.fresh.length) !== back.fresh) {
        if (ed.value.slice(back.start + diff, back.start + diff + back.fresh.length) === back.fresh)
          back.start += diff;
        else {
          back = null;
          undo.disabled = true;
        }
      }
      if (back) back.changed = ed.value;
    }
    if (!composing && state.prank && ed.value && !ed.matches(":disabled"))
      timer = setTimeout(() => {
        if (state.prank && document.activeElement === ed) prank();
      }, 520);
  }
  ed.oninput = (e) => {
    edited();
    if (e.inputType?.startsWith("delete")) clearTimeout(timer);
  };
  ed.focus();
  ed.setSelectionRange(a.text.length, a.text.length);
}
function browserApp(c, w) {
  c.innerHTML =
    L(
      '<div class="toolbar"><button id="back">戻る</button><button id="next">進む</button><button id="home">ホーム</button><form id="webForm"><input aria-label="URL または検索語" placeholder="URL または検索語"><button>開く</button></form><a id="external" target="_blank" rel="noopener noreferrer">別タブで開く</a></div><div id="webview"></div><div class="strip"><button id="aim" class="btn">',
      '<div class="toolbar"><button id="back">Back</button><button id="next">Forward</button><button id="home">Home</button><form id="webForm"><input aria-label="URL or search" placeholder="URL or search"><button>Go</button></form><a id="external" target="_blank" rel="noopener noreferrer">Open in new tab</a></div><div id="webview"></div><div class="strip"><button id="aim" class="btn">',
    ) +
    art("boo") +
    L(
      '威嚇</button><button id="rest" class="btn">',
      'Paws up</button><button id="rest" class="btn">',
    ) +
    art("moon") +
    L('寝る</button><span id="hint"></span></div>', 'Nap</button><span id="hint"></span></div>');
  const view = $("#webview"),
    input = $("#webForm input"),
    hint = $("#hint"),
    ext = $("#external"),
    home = "sasa://home";
  let hist = w.historyState?.hist || [],
    index = w.historyState?.index ?? -1,
    timer,
    arrival,
    overlay,
    modeNow,
    auto,
    move;
  function clear() {
    clearTimeout(timer);
    clearTimeout(arrival);
    clearTimeout(auto);
    overlay?.remove();
    overlay = null;
    modeNow = null;
    view.querySelectorAll(".invader,.marker").forEach((x) => x.remove());
    $("#aim").classList.remove("primary");
    $("#rest").classList.remove("primary");
    hint.textContent = hist[index]?.startsWith("https:")
      ? L(
          "表示されないサイトは別タブで開いてね。",
          "If the site is blocked here, open it in a new tab.",
        )
      : L("ページの好きな場所に呼んでみよう。", "Pick where your panda should go.");
  }
  w.clean = () => {
    stopCall("web");
    clear();
  };
  function visit(x, y, m) {
    clear();
    let id = Math.floor(Math.random() * state.count);
    diaryEvent(m === "nap" ? "web" : "boo", id);
    lastFriend = id;
    lastEvent =
      m === "boo"
        ? L(
            "笹ブラウザのページに向かって、両手をあげて威嚇した。",
            "I raised my paws at a page in Bamboo Web.",
          )
        : L(
            "笹ブラウザのページの真ん中で眠りこんだ。",
            "I fell asleep in the middle of a web page.",
          );
    let a = document.createElement("b");
    a.className = "marker";
    a.style.cssText = "top:" + y + "px;left:" + x + "px";
    view.append(a);
    move = invader(view, id);
    move("sit", view.clientWidth + 60, y);
    requestAnimationFrame(() => requestAnimationFrame(() => move("wave", x + 38, y)));
    arrival = setTimeout(() => {
      if (m === "boo") hiss(1, "web");
      move(
        m,
        m === "boo" ? x + (x > view.clientWidth / 2 ? -75 : 75) : x,
        y,
        m === "boo" ? L("SHA! シャーッ！", "SHA! Hiss!") : L("すやぁ… Zzz", "Zzz…"),
      );
      if (m === "nap") {
        a.remove();
        hint.textContent = L("起こすには「寝る」をもう一度。", "Select Nap again to wake up.");
        modeNow = "nap";
        $("#rest").classList.add("primary");
      } else timer = setTimeout(clear, 3900);
    }, 680);
  }
  function aim(m) {
    let same = modeNow === m;
    clear();
    if (same) return;
    modeNow = m;
    overlay = document.createElement("button");
    overlay.id = "target";
    overlay.setAttribute("aria-label", L("ここに呼ぶ", "Come here"));
    view.append(overlay);
    $(m === "boo" ? "#aim" : "#rest").classList.add("primary");
    hint.textContent =
      m === "boo"
        ? L("威嚇する場所を選んでね。", "Pick a spot for a standoff.")
        : L("寝床にする場所を選んでね。", "Choose a nap spot.");
    overlay.onclick = (e) => visit(e.offsetX, e.offsetY, m);
  }
  $("#aim").onclick = () => aim("boo");
  $("#rest").onclick = () => aim("nap");
  function go(url, push = true) {
    if (push) {
      hist.splice(++index);
      hist.push(url);
    }
    w.historyState = { hist, index };
    clear();
    view.replaceChildren();
    input.value = url === home ? "" : url;
    $("#back").disabled = index === 0;
    $("#next").disabled = index === hist.length - 1;
    ext.hidden = !url.startsWith("https:");
    if (!ext.hidden) ext.href = url;
    if (url.startsWith("sasa:")) {
      let l = document.createElement("article");
      l.id = "localpage";
      view.append(l);
      if (url === home) {
        l.innerHTML =
          pic(2, "wave", "hero") +
          L("<h2>笹ブラウザ</h2><p>本日のおすすめ</p>", "<h2>Bamboo Web</h2><p>Today’s picks</p>");
        [
          ["leaf", L("笹ニュース", "Bamboo News"), "sasa://news"],
          ["heart", L("もふもふ占い", "Fluff Fortune"), "sasa://lucky"],
          [
            "web",
            L("レッサーパンダ図鑑", "Red pandas"),
            L(
              "https://ja.wikipedia.org/wiki/レッサーパンダ",
              "https://en.wikipedia.org/wiki/Red_panda",
            ),
          ],
        ].forEach(([ic, label, addr]) => {
          let b = document.createElement("button");
          b.innerHTML = art(ic) + label;
          b.onclick = () => go(addr);
          l.append(b);
        });
        auto = setTimeout(() => {
          let a = l.querySelector("button");
          visit(a.offsetLeft + a.offsetWidth / 2, a.offsetTop + 30, "nap");
        }, 5700);
      } else if (url === "sasa://news")
        l.innerHTML =
          L("<h2>笹ニュース　号外</h2>", "<h2>Bamboo News · Extra</h2>") +
          pic(1, "boo", "hero") +
          L(
            "<h2>威嚇の相手、鏡の自分と判明</h2><p>本日、森の広場で30分にわたるにらみ合いが発生。</p><p>両者とも、一歩も引かなかったとのことです。</p>",
            "<h2>Standoff ends as panda discovers mirror</h2><p>The forest witnessed a 30-minute staring contest today.</p><p>Witnesses say neither side gave an inch.</p>",
          );
      else
        l.innerHTML =
          L("<h2>もふもふ占い</h2>", "<h2>Fluff Fortune</h2>") +
          pic(0, "nap", "hero") +
          L(
            "<h2>本日の運勢　大吉</h2><p>ラッキーアイテムは、となりの子のしっぽ。</p><p>枕にする前に許可を取りましょう。</p>",
            "<h2>Today’s fortune · Very lucky</h2><p>Your lucky charm is your neighbor’s tail.</p><p>Ask before using it as a pillow.</p>",
          );
    } else {
      let f = document.createElement("iframe");
      f.sandbox = "allow-scripts allow-forms";
      f.referrerPolicy = "no-referrer";
      f.title = L("外部ページ", "External site");
      f.src = url;
      view.append(f);
    }
  }
  $("#back").onclick = () => go(hist[--index], false);
  $("#next").onclick = () => go(hist[++index], false);
  $("#home").onclick = () => go(home);
  $("#webForm").onsubmit = (e) => {
    e.preventDefault();
    let raw = input.value.trim();
    if (!raw || raw === home) return go(home);
    if (!/^https?:\/\//i.test(raw) && !/^([^\s.]+\.)+[^\s.]{2,}/.test(raw)) {
      window.open(
        "https://www.google.com/search?q=" + encodeURIComponent(raw),
        "_blank",
        "noopener,noreferrer",
      );
      hint.textContent = L("検索結果は別タブで開きます。", "Search results open in a new tab.");
      return;
    }
    try {
      let u = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
      if (u.username || u.password || !u.hostname || u.origin === location.origin) throw Error();
      u.protocol = "https:";
      go(u.href);
    } catch {
      hint.textContent = L("URLを確認してね。", "Check the URL and try again.");
    }
  };
  if (index >= 0) go(hist[index], false);
  else go(home);
}
const chats = new Map();
function renderChat(c) {
  let id = lastFriend,
    name = nameOf(id),
    trait = traits[id % 8],
    eventAtOpen = lastEvent;
  c.dataset.friend = id;
  c.innerHTML =
    '<div id="friend">' +
    pic(id, "wave") +
    "<span>" +
    name +
    "　" +
    trait +
    L(
      '<small>草原のことば遊び（定型返信）</small></span><button class="btn" data-do="book">図鑑</button></div><div id="log" aria-live="polite"></div><form id="chatForm"><input aria-label="話しかける" placeholder="「おやすみ」「威嚇して」など" maxlength="300" required><button class="btn">話す</button></form><div class="strip"><button id="continue" class="btn primary">ChatGPTで続きを話す</button></div>',
      '<small>Meadow chat · Preset replies</small></span><button class="btn" data-do="book">Panda Book</button></div><div id="log" aria-live="polite"></div><form id="chatForm"><input aria-label="Talk to a panda" placeholder="Try “good night” or “paws up”" maxlength="300" required><button class="btn">Send</button></form><div class="strip"><button id="continue" class="btn primary">Continue in ChatGPT</button></div>',
    );
  let log = $("#log"),
    input = $("#chatForm input"),
    form = $("#chatForm");
  if (!chats.has(id) || chats.get(id).length === 1)
    chats.set(id, [
      [
        false,
        [
          L(
            "いまの、見てた？ あれは威嚇の練習。",
            "Did you see that? Just practicing my scary face.",
          ),
          L("こんにちは。耳のお花、似合う？", "Hello! Do you like the flower by my ear?"),
          L("いちばんおいしい笹、きみにあげる。", "I saved you the tastiest bamboo."),
        ][id % 3],
      ],
    ]);
  let history = chats.get(id);
  function line(mine, t) {
    let el = document.createElement("div");
    el.className = mine ? "msg mine" : "msg";
    el.textContent = t;
    log.append(el);
    log.scrollTop = log.scrollHeight;
  }
  history.forEach((a) => line(...a));
  form.onsubmit = (e) => {
    e.preventDefault();
    let t = input.value.trim();
    if (!t) return;
    input.value = "";
    let [msg, m] = /ねむ|おやす|寝|眠/.test(t)
      ? [L("おやす……すぴー……", "Good ni… zzz…"), "nap"]
      : /威嚇して|いかくして|がおー/.test(t)
        ? [L("しゃーーっ！　……こわかった？", "Rawrrrr! Was that scary?"), "boo"]
        : /りんご|笹|ごはん|お腹/.test(t)
          ? [
              L(
                "半分こしようね。大きいほう、ぼくね。",
                "Let’s split it. I’ll take the bigger half.",
              ),
              "eat",
            ]
          : /かわい|可愛|好き|すき|なで|\b(?:cute|pat|pet|adorable)\b/i.test(t)
            ? [L("えへへ。しっぽまで照れる。", "Hehe. Even my tail is blushing."), "love"]
            : /なんで|どうして|\bwhy\b/i.test(t)
              ? [
                  L(
                    "おっきく見えたら、おやつも大きくなると思って。",
                    "I thought looking bigger would get me a bigger snack.",
                  ),
                  "sit",
                ]
              : /つかれ|疲|つら/.test(t)
                ? [
                    L(
                      "しっぽ、枕にしていいよ。ちょっと休もう。",
                      "You can use my tail as a pillow. Let’s rest.",
                    ),
                    "love",
                  ]
                : /こんにちは|おはよ|やっほ/.test(t)
                  ? [
                      L("やっほー！ いっしょに木に登ろう。", "Hi there! Want to climb a tree?"),
                      "wave",
                    ]
                  : [
                      [
                        L(
                          "ちょっと待って。いま笹で両手がふさがってる。",
                          "One sec. I’ve got both paws full of bamboo.",
                        ),
                        L(
                          "なるほど。ところで、その手、なでるのに使う？",
                          "I see. Is that hand free for head pats?",
                        ),
                        L("ふむふむ。……もういっかい言って？", "Hmm… could you say that again?"),
                        L(
                          "それ、あした森のみんなにも教えなきゃ。",
                          "I’m telling the whole forest about that tomorrow.",
                        ),
                      ][(history.length / 2) % 4 | 0],
                      "sit",
                    ];
    let match = reactionTo(t),
      shared = "";
    if (match) {
      msg = match.text;
      m = match.pose;
      form.dataset.ask = match.food ? match.kind : "";
    } else if (
      form.dataset.ask &&
      /いいよ|どうぞ|あげる|はい|おいで|分けてあげ|\b(?:yes|sure|here you go|okay|ok|take it)\b/i.test(
        t,
      )
    ) {
      shared = form.dataset.ask;
      msg = shareSnack(shared);
      diaryEvent(shared === "lunch" ? "lunch" : "share", id);
      m = "eat";
      form.dataset.ask = "";
    } else if (form.dataset.ask && /だめ|ダメ|あとで|またね|\b(?:no|later|not now)\b/i.test(t)) {
      msg = L("うん。しっぽで遊んで待ってるね。", "Okay. I’ll play with my tail while I wait.");
      m = "sit";
      form.dataset.ask = "";
    }
    if (m === "boo") msg = L("SHA! シャーーッ！ こわかった？", "SHA! Hiss! Scary enough?");
    line(true, t);
    line(false, msg);
    history.push([true, t], [false, msg]);
    if (history.length > 21) history.splice(1, 2);
    $("#friend img").src = panda(id, shared ? "snack-" + shared : m).toDataURL();
    if (shared) {
      lastFriend = id;
      lastEvent = eventAtOpen = L(
        "おすそわけをもらって大満足。",
        "Someone shared a snack and I’m very happy.",
      );
      return;
    }
    if (["nap", "boo", "eat", "love"].includes(m)) {
      lastFriend = id;
      play({ nap: "moon", boo: "boo", eat: "apple", love: "heart" }[m]);
      if (m === "nap" && mode !== "nap") {
        showPose("nap");
        lastEvent = L(
          "おやすみの返事の途中で眠った。",
          "I fell asleep halfway through saying good night.",
        );
      }
      eventAtOpen = lastEvent;
    }
  };
  $("#continue").onclick = () => {
    let txt =
      L(
        "あなたは「レッサーパンダOS SHA-256」の草原に暮らすレッサーパンダの「",
        "You are a red panda living in the meadow of Red Panda OS SHA-256. Your name is ",
      ) +
      name +
      L("」。性格は「", ". Your personality is “") +
      trait +
      L(
        "」。私の友達として、日本語の短くてかわいい言葉でおしゃべりして。たまに（両手を上げて威嚇する）など動きも書いてね。\n草原には今",
        "”. Talk to me like a friend in short, cute English sentences. Sometimes describe a gesture in parentheses, like raising both paws.\nThere are ",
      ) +
      state.count +
      L("匹いるよ。直近の出来事：", " pandas in the meadow. Recent event — ") +
      eventAtOpen +
      "\n" +
      (history.length > 1
        ? L("さっきまでの会話：\n", "Our conversation so far\n") +
          history
            .slice(-6)
            .map(([mine, t]) => (mine ? L("私", "Me") : name) + L("「", " “") + t + L("」", "”"))
            .join("\n") +
          "\n"
        : "") +
      L("それでは、", "Now, ") +
      name +
      L("として、さっきの出来事の言い分を聞かせて。", ", tell me your side of the story.");
    c.innerHTML =
      '<div class="pad"><h2>' +
      name +
      L(
        'と続きを話そう</h2><p id="chatIntro">下の文章を確認してコピーし、ChatGPTの新しいチャットに貼って送ってね。内容は編集できます。自動送信やアカウントの連携はありません。</p><textarea aria-label="引き継ぎメモ" id="handoff"></textarea><div class="strip"><button id="copy" class="btn primary">コピー</button><a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPTを開く</a><button class="btn" id="return">戻る</button></div><div id="result" role="status"></div></div>',
        ' · Continue chatting</h2><p id="chatIntro">Review and copy this message, then paste it into a new ChatGPT conversation. Edit it as you like. Nothing is sent automatically and no account is linked.</p><textarea aria-label="Chat summary" id="handoff"></textarea><div class="strip"><button id="copy" class="btn primary">Copy</button><a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT</a><button class="btn" id="return">Back</button></div><div id="result" role="status"></div></div>',
      );
    let area = $("#handoff");
    area.value = txt;
    area.defaultValue = txt;
    $("#return").onclick = () => renderChat(c);
    $("#copy").onclick = async () => {
      let ok = false;
      area.select();
      try {
        await navigator.clipboard.writeText(area.value);
        ok = true;
      } catch {
        try {
          ok = document.execCommand("copy");
        } catch {}
      }
      if ($("#result"))
        $("#result").textContent = ok
          ? L("コピーしたよ！ ChatGPTに貼り付けてね。", "Copied! Paste it into ChatGPT.")
          : L("選択した文章を手動でコピーしてね。", "Select the text and copy it manually.");
    };
    fit(c.parentElement);
  };
}
$("main").insertAdjacentHTML(
  "beforeend",
  '<button id="talkIcon" data-do="chat">' + art("face") + L("おしゃべり</button>", "Chat</button>"),
);
