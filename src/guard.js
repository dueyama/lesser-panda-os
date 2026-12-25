// SHA is a pretend meadow patrol. It only picks from the props below.
function shaMotto() {
  return L("あなたのデータを、全力で威嚇します。", "We hiss at your data with all our might.");
}
function shaLetters() {
  const words = L(["すごく", "はりきって", "あまり怖くない"], ["Super", "Hyped", "Almost scary"]);
  return (
    '<div class="shaLetters">' +
    words.map((t, i) => "<span><b>" + "SHA"[i] + "</b>" + t + "</span>").join("") +
    "</div>"
  );
}
function suspects() {
  return [
    [
      "leaf",
      L("風に舞う葉っぱ", "A leaf in the wind"),
      L("葉っぱはそのまま飛んでいきました。", "The leaf kept drifting."),
    ],
    [
      "tail",
      L("しましまの不審物", "A suspicious striped object"),
      L("自分のしっぽでした。", "It was my own tail."),
    ],
    [
      "apple",
      L("赤くて丸い物体", "A round red object"),
      L("証拠品はおいしくいただきました。", "The evidence was delicious."),
    ],
    [
      "face",
      L("こちらをにらむ何者か", "A stranger staring back"),
      L("鏡の中の自分でした。", "It was my reflection."),
    ],
    [
      "note",
      L("明日の予定表", "Tomorrow’s to-do list"),
      L("明日もお昼寝に決まりました。", "Tomorrow is now reserved for naps."),
    ],
  ];
}
function patrolField() {
  const scene = canvas(400, 206),
    { r, e } = pen(scene);
  if (season === "newyear") {
    dawnLandscape(scene, 400, 206, true);
    return scene;
  }
  if (season === "christmas") {
    winterScenePatrol(scene);
    return scene;
  }
  r("#ffcfb4", 0, 0, 400, 206);
  for (let i = 0; i < 19; i++) {
    let x = i * 24;
    e("#ffecd1", x, 60 + Math.round(12 * Math.sin(i)), 33, 20);
    e("#c3d972", x, 80 + Math.round(9 * Math.sin(i * 1.7)), 31, 18);
    e("#8fbd5e", x + 5, 93 + Math.round(7 * Math.sin(i * 2.1)), 33, 19);
  }
  r("#cae780", 0, 93, 400, 113);
  r("#b2db73", 0, 132, 400, 74);
  for (let j = 0; j < 77; j++) {
    let x = (j * 97) % 399,
      y = 97 + ((j * 31) % 109);
    r(j % 2 ? "#a1cf60" : "#e3eb82", x, y, 5);
    if (j % 6 === 0) flower(r, x, y, j % 12 ? "#ffa58d" : "#fff8de");
  }
  return scene;
}
function drawPatrol(c, scene, count, phase, elapsed) {
  const g = c.getContext("2d"),
    t = reduced.matches ? 0 : Math.floor(elapsed / 110);
  g.imageSmoothingEnabled = false;
  g.drawImage(scene, 0, 0, c.width, c.height);
  const cols = Math.min(count, Math.ceil(Math.sqrt(count * 2.12)));
  const rows = Math.ceil(count / cols),
    cell = Math.min(1170 / cols, 441 / (0.95 * (rows - 1) + 1.18), 365);
  const size = Math.floor(cell * 0.96),
    stride = cell * 0.95;
  const base = rows === 1 ? 565 : 582;
  let standing = 0;
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols),
      col = i % cols,
      wide = Math.min(cols, count - row * cols);
    let x = Math.round(600 + (col - (wide - 1) / 2) * cell);
    let y = Math.round(base - (rows - 1 - row) * stride);
    const delay = reduced.matches ? 0 : 480 * (row / rows) + 70 * (i % 3);
    const up = phase === "hiss" && elapsed >= delay;
    const pose = up ? "boo" : phase === "done" ? "love" : "sit";
    if (up) standing++;
    const im = panda(i, pose, !up && (t + i * 11) % 36 === 34, ((t + i) % 5) - 2);
    const height = Math.round((size * im.height) / 108);
    g.fillStyle = season !== "meadow" ? "#91b1d9" : "#80b45e";
    g.fillRect(
      x - Math.round(size * 0.38),
      y - 3,
      Math.round(size * 0.76),
      Math.max(3, Math.round(size * 0.035)),
    );
    const hop = reduced.matches
      ? 0
      : up
        ? ((t + i) % 2) * Math.ceil(size * 0.029)
        : phase === "done"
          ? Math.round(Math.abs(Math.sin(t * 0.53 + i)) * size * 0.052)
          : 0;
    g.save();
    g.translate(x, y - hop);
    if (col < wide / 2) g.scale(-1, 1);
    g.drawImage(im, -Math.round(size / 2), -height, size, height);
    g.restore();
  }
  c.dataset.standing = standing;
  c.dataset.count = count;
}
function guard(c, w) {
  const roster = suspects();
  let scene = patrolField();
  c.innerHTML =
    '<div class="patrol"><div class="patrolName">' +
    art("shield") +
    '<div><h2>SHA-256 <button class="btn" id="guardAudio"></button></h2><b>' +
    shaMotto() +
    "</b></div></div>" +
    shaLetters() +
    '<div class="patrolView"><canvas id="squad" width="1200" height="618" role="img"></canvas><div class="patrolTarget"></div></div>' +
    '<div class="patrolReadout" role="status" aria-live="polite"></div><div class="patrolActions"><button class="btn primary" id="lookout">' +
    art("shield") +
    L("脅威をさがす", "Look for trouble") +
    '</button><button class="btn" id="drill">' +
    art("boo") +
    L("256匹で訓練", "256-panda drill") +
    "</button></div>" +
    "<small>" +
    L(
      "セキュリティごっこです。実際の検査や保護はしません。",
      "Just for fun. No real scanning or protection.",
    ) +
    "</small></div>";
  $("#guardAudio").onclick = $("#soundToggle").onclick;
  soundUI();
  const squad = c.querySelector("#squad"),
    target = c.querySelector(".patrolTarget"),
    log = c.querySelector(".patrolReadout");
  const scan = c.querySelector("#lookout"),
    drill = c.querySelector("#drill");
  let current = "ready",
    start = performance.now(),
    count = state.count,
    scenario,
    clock,
    training = false;
  function show(phase) {
    current = phase;
    c.dataset.phase = phase;
    const busy = phase === "looking" || phase === "hiss";
    scan.disabled = drill.disabled = busy;
    const total = L(count + "匹", count + " pandas");
    let text = "",
      label = "";
    if (phase === "ready") {
      label = L("全員、待機中", "All paws on standby");
      text = L(
        "警備隊 " + total + "　｜　今のところ平和です。",
        total + " on duty. All quiet in the meadow.",
      );
    } else if (phase === "looking") {
      label = L("くんくん……", "Sniff sniff…");
      text = training
        ? L(
            "助っ人も集合！ 図鑑の数は変わりません。",
            "Extra paws on loan! Your Panda Book stays the same.",
          )
        : L("草原のにおいを確認中……", "Checking the meadow for suspicious smells…");
    } else if (phase === "hiss") {
      label = art(scenario[0]) + L("脅威発見！ ", "Spotted! ") + scenario[1];
      text = L(total + "で、シャーーーッ！", total + " go SHAAAA!");
      lastEvent =
        L("警備隊みんなで「", "Our whole patrol hissed at ") +
        scenario[1] +
        L("」に威嚇した。", ".");
      if (!grip && mode === "sit") showPose("boo", 2900);
      diaryEvent("drill", null, count);
      chorusLabels(c, count);
      hiss(count, "guard");
    } else {
      c.querySelector(".shoutLayer")?.remove();
      label = art("heart") + L("威嚇力 0　かわいさ " + count, "Scare 0 · Cuteness " + count);
      text = scenario[2];
      lastEvent += " " + text;
    }
    target.innerHTML = label;
    log.textContent = text;
    squad.setAttribute("aria-label", total + " · " + target.textContent);
  }
  function paint() {
    let elapsed = performance.now() - start;
    if (current === "looking" && elapsed >= 1150) {
      show("hiss");
      start = performance.now();
      elapsed = 0;
    } else if (current === "hiss" && elapsed >= 3200) {
      show("done");
      start = performance.now();
      elapsed = 0;
      clearInterval(clock);
    }
    drawPatrol(squad, scene, count, current, elapsed);
  }
  squad.refreshSeason = () => {
    scene = patrolField();
    paint();
  };
  function begin(all) {
    if (scan.disabled) return;
    training = all;
    count = all ? MAX_PANDAS : state.count;
    scenario = roster[(w.nextThreat || 0) % roster.length];
    w.nextThreat = (w.nextThreat || 0) + 1;
    start = performance.now();
    show("looking");
    paint();
    clearInterval(clock);
    clock = setInterval(paint, 100);
  }
  w.refreshGuard = () => {
    if (!scan.disabled) {
      count = state.count;
      show("ready");
      paint();
    }
  };
  w.clean = () => {
    stopCall("guard");
    clearInterval(clock);
    delete w.refreshGuard;
  };
  scan.onclick = () => begin(false);
  drill.onclick = () => begin(true);
  show("ready");
  paint();
}
function enlist(c) {
  if (state.count >= MAX_PANDAS) return;
  const n = MAX_PANDAS - state.count;
  confirmAction(
    c,
    L("256匹まで一気に呼ぶ？", "Fill the Panda Book?"),
    L(
      "あと" + n + "匹を図鑑に迎えます。普段の草原には最大12匹が出ます。",
      "Invite " + n + " more pandas. Up to 12 will roam the meadow at once.",
    ),
    L("全員呼ぶ", "Invite them all"),
    () => addPet(n),
  );
}
