// Session state lives outside the windows so closing a window or switching languages keeps the game.
function shuffled(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
function gameCheer(owner) {
  diaryEvent(owner);
  playCall("pet", owner);
  const a = pets[0];
  if (a) burst(a.px, a.py - a.width * 0.8, "heart");
}
function newField(size = 9) {
  return {
    size,
    total: { 6: 5, 9: 10, 12: 24 }[size],
    stage: "ready",
    seconds: 0,
    flagMode: false,
    hit: -1,
    cells: Array.from({ length: size * size }, () => ({
      nap: false,
      open: false,
      flag: false,
      n: 0,
    })),
  };
}
function nearTiles(f, k) {
  const s = f.size,
    x = k % s,
    y = Math.floor(k / s),
    list = [];
  for (let j = Math.max(0, y - 1); j <= Math.min(s - 1, y + 1); j++)
    for (let i = Math.max(0, x - 1); i <= Math.min(s - 1, x + 1); i++)
      if (j * s + i !== k) list.push(j * s + i);
  return list;
}
function dig(f, k, flag = false) {
  const cells = f.cells,
    q = cells[k];
  if (!q || ["lost", "won"].includes(f.stage)) return;
  if (flag) {
    if (!q.open) q.flag = !q.flag;
    return;
  }
  if (q.flag) return;
  if (f.stage === "ready") {
    const safe = [k, ...nearTiles(f, k)];
    const options = shuffled(cells.map((_, i) => i).filter((i) => !safe.includes(i)));
    for (const i of options.slice(0, f.total)) cells[i].nap = true;
    cells.forEach((c, i) => (c.n = nearTiles(f, i).filter((j) => cells[j].nap).length));
    f.stage = "playing";
  }
  let todo = [k];
  if (q.open) {
    const around = nearTiles(f, k);
    if (around.filter((i) => cells[i].flag).length !== q.n) return;
    todo = around;
  }
  while (todo.length) {
    const i = todo.pop(),
      c = cells[i];
    if (c.open || c.flag) continue;
    if (c.nap) {
      f.stage = "lost";
      f.hit = i;
      return;
    }
    c.open = true;
    if (!c.n) todo.push(...nearTiles(f, i));
  }
  if (cells.every((c) => c.nap || c.open)) {
    f.stage = "won";
    cells.forEach((c) => (c.flag = c.nap));
  }
}
let meadowGame = newField();
function sweep(c, w) {
  let f = meadowGame;
  c.innerHTML =
    '<div class="meadowGame"><div class="gameLine"><select class="difficulty" aria-label="' +
    L("広さ", "Board size") +
    '">' +
    [6, 9, 12].map((n) => '<option value="' + n + '">' + n + " × " + n + "</option>").join("") +
    '</select><button class="btn replay">' +
    L("もう一度", "Restart") +
    '</button><button class="btn flags">' +
    art("sweep") +
    L("旗", "Flag") +
    '</button><button class="btn rules" aria-label="' +
    L("遊び方", "How to play") +
    '">?</button></div><div class="sweepBar"><b class="naps"></b><span class="sweepFace"></span><time></time></div><div class="tiles"></div><div class="gameHint" role="status"></div></div>';
  const get = (q) => c.querySelector(q),
    board = get(".tiles"),
    size = get(".difficulty"),
    hint = get(".gameHint");
  const time = () =>
    (get("time").textContent =
      String(Math.floor(f.seconds / 60)).padStart(2, "0") +
      ":" +
      String(f.seconds % 60).padStart(2, "0"));
  const tick = setInterval(() => {
    if (f.stage === "playing" && !document.hidden) {
      f.seconds++;
      time();
    }
  }, 1000);
  w.clean = () => {
    clearInterval(tick);
    stopCall("sweep");
  };
  const rules = L(
    "数字はまわり８マスで寝ている子の数。右クリックか旗ボタンで印をつけよう。旗の数が合った数字を押すと周囲が開くよ。",
    "Numbers count sleeping neighbors. Right-click or use Flag to mark a tile. Tap a number with enough flags to open its neighbors.",
  );
  function draw() {
    const over = f.stage === "lost",
      won = f.stage === "won";
    size.value = f.size;
    get(".flags").setAttribute("aria-pressed", String(f.flagMode));
    get(".flags").disabled = over || won;
    get(".naps").innerHTML = art("sweep") + (f.total - f.cells.filter((a) => a.flag).length);
    get(".sweepFace").innerHTML = pic(1, over ? "boo" : won ? "love" : "nap");
    time();
    board.style.setProperty("--cols", f.size);
    if (board.children.length !== f.cells.length) {
      board.innerHTML = f.cells
        .map((_, i) => '<button class="tile" data-tile="' + i + '"></button>')
        .join("");
    }
    f.cells.forEach((a, i) => {
      let b = board.children[i],
        show = over && a.nap,
        wrong = over && a.flag && !a.nap;
      b.className =
        "tile " +
        (show
          ? i === f.hit
            ? "awake"
            : "sleeping"
          : a.open
            ? "dug n" + a.n
            : wrong
              ? "mistake"
              : a.flag
                ? "marked"
                : "grass g" + ((i * 53 + Math.floor(i / f.size) * 7) % 11));
      b.innerHTML = show
        ? pic(i % 12, i === f.hit ? "boo" : "nap")
        : a.open
          ? String(a.n || "")
          : wrong
            ? "×"
            : a.flag
              ? art("sweep")
              : "";
      b.setAttribute(
        "aria-label",
        Math.floor(i / f.size) +
          1 +
          ", " +
          ((i % f.size) + 1) +
          " " +
          (show
            ? L("レッサーパンダ", "Panda")
            : wrong
              ? L("旗の間違い", "Wrong flag")
              : a.open
                ? a.n
                : a.flag
                  ? L("旗", "Flag")
                  : L("草むら", "Grass")),
      );
    });
    hint.textContent = over
      ? L("シャーッ！ 起こしちゃった！", "SHA! You woke one up!")
      : won
        ? L("全員すやすや。お昼寝を守った！", "All safe. You saved nap time!")
        : f.flagMode
          ? L("旗を立てるよ。もう一度「旗」で掘るよ。", "Flag mode. Press Flag again to dig.")
          : L(
              f.total + "匹のお昼寝中。起こさずに草を刈ろう！",
              "Clear the grass around " + f.total + " sleepy pandas!",
            );
  }
  function fresh(n) {
    stopCall("sweep");
    meadowGame = f = newField(n);
    draw();
    fit(w);
  }
  size.onchange = () => fresh(Number(size.value));
  get(".replay").onclick = () => fresh(f.size);
  get(".flags").onclick = () => {
    f.flagMode = !f.flagMode;
    draw();
  };
  get(".rules").onclick = () => {
    if (hint.textContent === rules) draw();
    else hint.textContent = rules;
    fit(w);
  };
  function turn(e, flag) {
    const btn = e.target.closest("[data-tile]");
    if (!btn || !["ready", "playing"].includes(f.stage)) return;
    dig(f, +btn.dataset.tile, flag);
    draw();
    if (f.stage === "lost") hiss(1, "sweep");
    if (f.stage === "won") gameCheer("sweep");
  }
  board.onclick = (e) => turn(e, f.flagMode);
  board.oncontextmenu = (e) => {
    e.preventDefault();
    turn(e, true);
  };
  board.onkeydown = (e) => {
    if (e.key.toLowerCase() === "f") {
      e.preventDefault();
      turn(e, true);
    }
  };
  draw();
}

// Each card is suit * 13 + rank - 1. All pile arrays run from bottom to top.
const faces = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const suits = ["♠", "♥", "♣", "♦"];
const suit = (id) => Math.floor(id / 13),
  rank = (id) => (id % 13) + 1;
const tables = Array.from({ length: 7 }, (_, i) => "t" + i),
  homes = ["f0", "f1", "f2", "f3"];
function dealCards() {
  const deck = shuffled(Array.from({ length: 52 }, (_, i) => i)),
    piles = { deck, w: [], f0: [], f1: [], f2: [], f3: [] };
  const down = {};
  tables.forEach((key, i) => {
    piles[key] = deck.splice(-i - 1);
    down[key] = i;
  });
  return { piles, down, moves: 0 };
}
function canPick(s, k, index) {
  const a = s.piles[k];
  if (!a || k === "deck" || index < 0 || index >= a.length) return false;
  return k.startsWith("t") ? index >= s.down[k] : index === a.length - 1;
}
function canPlay(s, k, index, to) {
  if (to === k || !canPick(s, k, index)) return false;
  const pile = s.piles[k],
    card = pile[index],
    dest = s.piles[to];
  if (homes.includes(to))
    return index === pile.length - 1 && to === "f" + suit(card) && rank(card) === dest.length + 1;
  if (!tables.includes(to)) return false;
  const top = dest.at(-1);
  return top === undefined
    ? rank(card) === 13
    : suit(card) % 2 !== suit(top) % 2 && rank(card) + 1 === rank(top);
}
function moveCards(s, k, index, to) {
  if (!canPlay(s, k, index, to)) return false;
  s.piles[to].push(...s.piles[k].splice(index));
  if (s.down[k] > 0 && s.down[k] === index) s.down[k]--;
  s.moves++;
  return true;
}
function drawCard(s) {
  const p = s.piles;
  if (p.deck.length) p.w.push(p.deck.pop());
  else if (p.w.length) p.deck = p.w.splice(0).reverse();
  else return false;
  s.moves++;
  return true;
}
function solWon(s) {
  return homes.every((k) => s.piles[k].length === 13);
}
function solHint(s) {
  for (const k of ["w", ...tables]) {
    const i = s.piles[k].length - 1;
    if (i >= 0 && canPlay(s, k, i, "f" + suit(s.piles[k][i])))
      return [k, i, "f" + suit(s.piles[k][i])];
  }
  for (const k of [...tables, "w"]) {
    const a = s.piles[k];
    for (let i = s.down[k] ?? a.length - 1; i < a.length; i++) {
      for (const to of tables) {
        if (i === 0 && k !== "w" && !s.piles[to].length) continue;
        if (canPlay(s, k, i, to)) return [k, i, to];
      }
    }
  }
  return null;
}
const cardPaint = new Map();
function portrait(id) {
  if (cardPaint.has(id)) return cardPaint.get(id);
  const c = canvas(112, 112),
    { g, r, e, p } = pen(c);
  const n = rank(id),
    s = suit(id);
  const poses = [
    "wave",
    "sit",
    "love",
    "nap",
    "eat",
    "sit",
    "wave",
    "love",
    "snack-leaf",
    "snack-rice",
    "wave",
    "love",
    "sit",
  ];
  const coat = (id * 7 + s * 2) % 12;
  g.drawImage(panda(coat, poses[n - 1], false, (n % 5) - 2, false), 2, 21);
  const x = 46;
  if (n === 13 || n === 1) {
    let color = n === 13 ? "#ffb32f" : "#64c5bc";
    p(ink, x - 20, 6, x - 8, 14, x, 1, x + 8, 14, x + 20, 6, x + 16, 30, x - 16, 30);
    p(color, x - 17, 11, x - 7, 18, x, 6, x + 7, 18, x + 17, 11, x + 14, 27, x - 14, 27);
    r("#fff09b", x - 14, 23, 29, 3);
    e("#df4150", x, 20, 4, 4);
    r(cream, x - 1, 18, 2, 2);
  } else if (n === 12) {
    const col = s % 2 ? "#f65882" : "#8177d8";
    for (const j of [-1, 1]) {
      e(ink, x + j * 12, 28, 12, 10);
      e(col, x + j * 12, 28, 10, 8);
      r(cream, x + j * 12 - 4, 23, 6, 3);
    }
    e(ink, x, 28, 7);
    e("#ffca46", x, 28, 5);
  } else if (n === 11) {
    p(ink, 18, 30, 38, 9, 66, 6, 78, 19, 59, 20, 58, 30);
    p("#50a26b", 24, 27, 40, 12, 64, 9, 71, 16, 56, 17, 55, 27);
    e("#ffc347", 74, 17, 6);
  }
  const url = c.toDataURL();
  cardPaint.set(id, url);
  return url;
}
function cardName(id) {
  return faces[rank(id) - 1] + suits[suit(id)];
}
function front(id) {
  return (
    '<span class="corner">' +
    faces[rank(id) - 1] +
    "<i>" +
    suits[suit(id)] +
    '</i></span><img src="' +
    portrait(id) +
    '" alt="" draggable="false"><i class="stamp">' +
    suits[suit(id)] +
    "</i>"
  );
}
const patience = { s: null, undo: [] };
function sol(c, w) {
  if (!patience.s) patience.s = dealCards();
  let s = patience.s,
    pick = null,
    drag = null,
    ignoreClick = false,
    help = false;
  const get = (q) => c.querySelector(q);
  c.innerHTML =
    '<div class="solGame"><div class="gameLine"><button class="btn again">' +
    L("新しく配る", "New deal") +
    '</button><button class="btn backMove">' +
    L("戻す", "Undo") +
    '</button><button class="btn suggestion">' +
    L("ヒント", "Hint") +
    '</button><button class="btn rules" aria-label="' +
    L("遊び方", "Rules") +
    '">?</button><b class="score"></b></div><div class="felt"><div class="cardsTop"></div><div class="stacks"></div></div><div class="gameHint" role="status"></div></div>';
  const felt = get(".felt"),
    info = get(".gameHint");
  const short = L(
    "札を選んで移動先を押すか、ドラッグしてね。",
    "Tap a card and its destination, or drag it.",
  );
  const rules = L(
    "場札は赤と黒を交互に、１つずつ小さく。空いた列にはＫ。右上は同じマークでＡからＫまで。左上の山は１枚ずつ何周でも。札を２回押すと右上へ。",
    "Build down in alternating colors. Only kings fill empty columns. Build each suit from ace to king at the top right. Draw one, redeal freely. Tap a card twice to send it home.",
  );
  const hint = (msg) => {
    help = false;
    info.textContent = msg;
  };
  function light() {
    felt.querySelectorAll(".chosen,.legal").forEach((n) => n.classList.remove("chosen", "legal"));
    if (!pick) return;
    const [k, i] = pick;
    for (let el of felt.querySelectorAll('[data-pile="' + k + '"] [data-index]'))
      if (+el.dataset.index >= i) el.classList.add("chosen");
    for (let j of [...homes, ...tables])
      if (canPlay(s, k, i, j)) get('[data-pile="' + j + '"]').classList.add("legal");
  }
  function render() {
    const p = s.piles;
    get(".score").textContent = s.moves + L(" 手", " moves");
    get(".backMove").disabled = !patience.undo.length;
    get(".suggestion").disabled = solWon(s);
    const back = '<span class="weave">' + art("face") + "</span>";
    function pile(k) {
      const a = p[k],
        tab = k[0] === "t",
        home = k[0] === "f",
        deck = k === "deck";
      const blank = tab ? "K" : home ? suits[+k[1]] : deck ? "↻" : "";
      const label = tab
        ? L("空き列", "Empty column")
        : home
          ? blank + L(" 組札", " foundation")
          : deck
            ? L("山札をめくる", "Draw or recycle")
            : L("捨て札", "Waste");
      let body = "",
        y = 0;
      const gap = tab
        ? Math.max(4, Math.min(6.6, (43 - 2.4 * s.down[k]) / Math.max(1, a.length - 1 - s.down[k])))
        : 0;
      for (let i = tab ? 0 : Math.max(0, a.length - 1); i < a.length; i++) {
        const id = a[i],
          hidden = deck || i < s.down[k];
        body +=
          '<button class="playingCard ' +
          (hidden ? "reverse" : suit(id) % 2 ? "redSuit" : "blackSuit") +
          '" style="top:' +
          y +
          'cqw" data-index="' +
          i +
          '" aria-label="' +
          (hidden ? (deck ? label : L("裏向き", "Face down")) : cardName(id)) +
          '"' +
          (hidden && !deck ? " disabled" : "") +
          ">" +
          (hidden ? back : front(id)) +
          "</button>";
        if (tab && i < a.length - 1) y += hidden ? 2.4 : gap;
      }
      return (
        '<div class="pile" data-pile="' +
        k +
        '" style="height:calc(17.1cqw + ' +
        y +
        'cqw)">' +
        (a.length
          ? body
          : '<button class="playingCard slot" aria-label="' + label + '">' + blank + "</button>") +
        (deck ? '<span class="leftCount">' + a.length + "</span>" : "") +
        "</div>"
      );
    }
    get(".cardsTop").innerHTML =
      pile("deck") +
      pile("w") +
      '<div class="tablePaw">' +
      art("paw") +
      "</div>" +
      homes.map(pile).join("");
    get(".stacks").innerHTML = tables.map(pile).join("");
    hint(solWon(s) ? L("52匹、全員集合！ クリア！", "All 52 together! You win!") : short);
    if (solWon(s))
      info.innerHTML = pic(2, "love") + "<b>" + info.textContent + "</b>" + pic(1, "love");
    light();
  }
  function commit(action) {
    const copy = JSON.stringify(s);
    if (!action()) return false;
    patience.undo.push(copy);
    if (patience.undo.length > 250) patience.undo.shift();
    pick = null;
    render();
    if (solWon(s)) gameCheer("sol");
    return true;
  }
  function move(k, i, to) {
    return commit(() => moveCards(s, k, i, to));
  }
  function choose(k, i) {
    if (k === "deck") {
      commit(() => drawCard(s));
      return;
    }
    if (pick) {
      const [from, j] = pick;
      if (k === from && j === i) {
        if (!move(k, i, "f" + suit(s.piles[k][i]))) {
          pick = null;
          light();
          hint(short);
        }
        return;
      }
      if (move(from, j, k)) return;
    }
    if (canPick(s, k, i)) {
      pick = [k, i];
      light();
      hint(
        felt.querySelector(".legal")
          ? L("光っているところに置けるよ。", "Choose a glowing pile.")
          : L("この札の行き先はまだないよ。", "No available moves for this card."),
      );
    } else {
      pick = null;
      light();
      hint(short);
    }
  }
  function find(el) {
    return [
      el?.closest("[data-pile]")?.dataset.pile,
      Number(el?.closest("[data-index]")?.dataset.index),
    ];
  }
  felt.onclick = (e) => {
    if (ignoreClick && e.detail) {
      ignoreClick = false;
      return;
    }
    const [k, i] = find(e.target);
    if (k) choose(k, i);
    else {
      pick = null;
      light();
      hint(short);
    }
  };
  function endDrag() {
    if (!drag) return;
    drag.ghost?.remove();
    if (felt.hasPointerCapture?.(drag.id)) felt.releasePointerCapture(drag.id);
    drag = null;
  }
  felt.onpointerdown = (e) => {
    if (e.button !== 0 || e.isPrimary === false) return;
    ignoreClick = false;
    const [k, i] = find(e.target);
    if (!k || !canPick(s, k, i)) return;
    let card = e.target.closest("[data-index]");
    drag = { id: e.pointerId, k, i, x: e.clientX, y: e.clientY, card };
  };
  felt.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { k, i, card, x, y } = drag;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - x, e.clientY - y) < 7) return;
      felt.setPointerCapture(e.pointerId);
      pick = [k, i];
      light();
      let box = card.getBoundingClientRect(),
        ghost = (drag.ghost = document.createElement("div"));
      ghost.className = "cardGhost";
      ghost.style.cssText =
        "left:" + box.left + "px;top:" + box.top + "px;width:" + felt.clientWidth + "px";
      for (let node = card; node; node = node.nextElementSibling) {
        let copy = node.cloneNode(true);
        copy.classList.remove("chosen");
        copy.style.top = node.getBoundingClientRect().top - box.top + "px";
        ghost.append(copy);
      }
      document.body.append(ghost);
    }
    drag.ghost.style.transform = "translate(" + (e.clientX - x) + "px," + (e.clientY - y) + "px)";
  };
  felt.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { k, i, ghost } = drag;
    endDrag();
    if (!ghost) return;
    ignoreClick = true;
    const [to] = find(document.elementFromPoint(e.clientX, e.clientY));
    if (!move(k, i, to)) {
      pick = null;
      light();
      hint(short);
    }
  };
  felt.onpointercancel = endDrag;
  felt.onlostpointercapture = (e) => {
    if (e.target === felt) endDrag();
  };
  get(".again").onclick = () => {
    function reset() {
      s = patience.s = dealCards();
      patience.undo.length = 0;
      pick = null;
      render();
      fit(w);
    }
    if (s.moves && !solWon(s))
      confirmAction(
        c,
        L("配り直す？", "Deal again?"),
        L("今の札は片付けます。", "This will end the current hand."),
        L("配る", "Deal"),
        reset,
      );
    else reset();
  };
  get(".backMove").onclick = () => {
    if (patience.undo.length) {
      s = patience.s = JSON.parse(patience.undo.pop());
      pick = null;
      render();
    }
  };
  get(".rules").onclick = () => {
    help = !help;
    info.textContent = help ? rules : short;
    fit(w);
  };
  get(".suggestion").onclick = () => {
    const m = solHint(s);
    pick = m?.slice(0, 2) || null;
    light();
    hint(
      m
        ? cardName(s.piles[m[0]][m[1]]) + L(" を光る場所へ。", " → glowing pile")
        : s.piles.deck.length || s.piles.w.length
          ? L("左上の山札をめくってみて。", "Try the stock at top left.")
          : L("少し戻してみよう。", "Try undoing a move."),
    );
  };
  w.clean = () => {
    endDrag();
    stopCall("sol");
  };
  render();
}
