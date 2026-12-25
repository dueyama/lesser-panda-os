// Shared desktop volume, original mechanical sounds, and the pandas' voice bank.
function bowlSpeaker() {
  let active = new Set(),
    lastTap = -1;
  function cue(name, n = 0) {
    if (!actualLevel() || !mixer || document.hidden) return;
    if (name === "guard") {
      hiss(n, "bowl");
      return;
    }
    const now = mixer.currentTime;
    function pipe(node, at, volume, duration) {
      const amp = mixer.createGain();
      amp.gain.setValueAtTime(0.0001, at);
      amp.gain.exponentialRampToValueAtTime(volume, at + 0.007);
      amp.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      node.connect(amp);
      amp.connect(gain);
      active.add(node);
      node.onended = () => {
        node.disconnect();
        amp.disconnect();
        active.delete(node);
      };
      node.start(at);
      node.stop(at + duration + 0.01);
    }
    function thud(delay, hz, end, vol, len) {
      const voice = mixer.createOscillator();
      voice.type = "triangle";
      voice.frequency.setValueAtTime(hz, now + delay);
      voice.frequency.exponentialRampToValueAtTime(end, now + delay + len);
      pipe(voice, now + delay, vol, len);
    }
    function noise(delay, clap) {
      const len = clap ? 0.113 : 2.32;
      const buf = mixer.createBuffer(1, Math.ceil(mixer.sampleRate * len), mixer.sampleRate);
      const data = buf.getChannelData(0);
      let y = 0;
      for (let i = 0; i < data.length; i++) {
        y += (Math.random() * 2 - 1 - y) * (clap ? 0.46 : 0.026);
        data[i] = y * (clap ? 1 : 0.8 + 0.2 * Math.cos((i / mixer.sampleRate) * 21));
      }
      const node = mixer.createBufferSource();
      node.buffer = buf;
      pipe(node, now + delay, clap ? (name === "munch" ? 0.115 : 0.35) : 0.42, len);
    }
    if (name === "roll") {
      thud(0, 220, 135, 0.095, 0.21);
      noise(0, false);
    }
    if (name === "munch") {
      for (const delay of [0.09, 0.38, 0.74]) {
        noise(delay, true);
        noise(delay + 0.032, true);
      }
    }
    if (name === "hop" && now - lastTap > 0.07) {
      thud(0, 320 + 16 * n, 890 + 30 * n, 0.105, 0.14);
      lastTap = now;
    }
    if (name === "gutter") thud(0, 420, 59, 0.18, 0.46);
    if (name === "clap")
      for (let i = 0; i < 7; i++) {
        noise(0.15 * i, true);
        noise(0.15 * i + 0.028, true);
      }
    if (name === "winner") playCall("lift", "bowl", 1.27);
    if (name === "droop") playCall("lift", "bowl", 0.76);
    if (name === "strike" || name === "spare")
      playCall("pet", "bowl", name === "strike" ? 1.21 : 1.07);
  }
  cue.off = () => {
    stopCall("bowl");
    for (const node of active)
      try {
        node.stop();
      } catch {}
    active.clear();
  };
  return cue;
}
let bowlSession;
function bowl(c, w) {
  const storage = "panda-bowling-best";
  let best = 0;
  try {
    best = clamp(Number(localStorage.getItem(storage)) || 0, 0, 300);
  } catch {}
  let s = (bowlSession ??= bowlStart(best));
  s.best = Math.max(best, s.best);
  const action = L("ころがす", "Roll");
  c.innerHTML =
    '<div class="bowlStats">' +
    "<div><small>" +
    L("フレーム", "FRAME") +
    "</small><b></b></div>" +
    "<div><small>" +
    L("スコア", "SCORE") +
    "</small><b></b></div>" +
    "<div><small>" +
    L("ベスト", "BEST") +
    "</small><b></b></div>" +
    '<button class="bowlTable" aria-expanded="false">' +
    L("スコア表", "Scores") +
    "</button></div>" +
    '<div class="bowlLane"><canvas width="960" height="1230" role="img"></canvas></div>' +
    '<div class="bowlControls"><button class="bowlLeft">◀</button><button class="bowlGo"></button><button class="bowlRight">▶</button></div>' +
    '<div class="bowlSheet" hidden></div><div class="bowlLive" role="status"></div>';
  const get = (q) => c.querySelector(q),
    lane = get(".bowlLane"),
    sheet = get(".bowlSheet"),
    table = get(".bowlTable"),
    go = get(".bowlGo"),
    left = get(".bowlLeft"),
    right = get(".bowlRight");
  const [frame, score, record] = c.querySelectorAll(".bowlStats b");
  const paint = bowlPainter(get("canvas")),
    fx = bowlSpeaker();
  get("canvas").setAttribute(
    "aria-label",
    L(
      "リンゴを上にスワイプ。左右キーで狙い、スペースでころがそう。",
      "Swipe the apple up, or aim with the arrow keys and press Space to roll.",
    ),
  );
  left.setAttribute("aria-label", L("左を狙う", "Aim left"));
  right.setAttribute("aria-label", L("右を狙う", "Aim right"));
  const signal = new AbortController(),
    on = (el, k, fn) => el.addEventListener(k, fn, { signal: signal.signal });
  let raf,
    last = 0,
    acc = 0,
    drag = null,
    resetArmed = false,
    rendered = 0,
    dirty = true;
  const focus = () => !document.hidden && frontWindow() === w && $("#menu").hidden;
  function update() {
    const frames = s.frames,
      round = frames.length,
      r = frames.at(-1);
    frame.textContent = String(round).padStart(2, "0") + "/10";
    const total = bowlTotal(frames);
    score.textContent = String(total).padStart(3, "0");
    record.textContent = String(s.best).padStart(3, "0");
    const marks = bowlMarks(r).join(" ");
    go.disabled = s.mode === "rolling";
    left.disabled = right.disabled = s.mode !== "aim";
    let title =
      s.mode === "done"
        ? L("もう一度", "Replay")
        : s.mode === "rolling"
          ? L("ころころ…", "Rolling…")
          : s.mode === "result"
            ? s.finished
              ? L("結果を見る", "Finish")
              : L("次へ", "Next")
            : action;
    if (marks && s.mode !== "done") title = marks + "  " + title;
    go.textContent = title;
    get(".bowlLive").textContent =
      L(
        round + "フレーム目　" + total + "点　" + marks,
        "Frame " + round + ", score " + total + " " + marks,
      ) +
      (bowlLastStanding(s) ? L("　", " ") + bowlSoloLines(bowlSoloPose(s)).join(L("", " ")) : "");
    dirty = true;
  }
  function openScores() {
    sheet.hidden = false;
    table.setAttribute("aria-expanded", "true");
    drag = null;
    s.dragging = false;
    fx.off();
    const sums = bowlScores(s.frames);
    let grid = "";
    for (let i = 0; i < 10; i++) {
      const n = sums[i],
        v = s.frames[i] || [];
      grid +=
        "<div " +
        (s.frames.length === i + 1 ? 'class="cur"' : "") +
        "><small>" +
        (i + 1) +
        "</small><span>" +
        bowlMarks(v).join(" ") +
        "</span><b>" +
        (n ?? "·") +
        "</b></div>";
    }
    sheet.innerHTML =
      '<div class="bowlCard"><h2>' +
      L("スコア表", "Scorecard") +
      '</h2><div class="bowlGrid">' +
      grid +
      "</div><p>" +
      bowlStory().join(" ") +
      "</p><p>" +
      L(
        "X はストライク、/ はスペア。ボーナスは次の投球後に確定します。",
        "X means strike, / means spare. Bonus points wait for the next rolls.",
      ) +
      "</p><p>" +
      L(
        "リンゴを上にスワイプ。長さで強さを変えても、みんなの手前でそっと止まります。タップや左右キーで狙って「ころがす」でもOK。",
        "Swipe up to roll. A longer swipe adds power, but the apple always stops gently for a picnic. Or aim with a tap or the arrow keys, then press Roll or Space.",
      ) +
      "</p>" +
      '<div><button class="bowlReset">' +
      L("最初から", "Restart") +
      '</button><button class="bowlBack">' +
      L("戻る", "Back") +
      "</button></div></div>";
    get(".bowlBack").onclick = closeScores;
    get(".bowlReset").onclick = () => {
      if (!resetArmed && !s.finished && (s.frames.flat().length || s.mode === "rolling")) {
        resetArmed = true;
        get(".bowlReset").textContent = L("リセットする？", "Reset game?");
        return;
      }
      s = bowlSession = bowlStart(s.best);
      closeScores();
    };
    get(".bowlBack").focus({ preventScroll: true });
  }
  function closeScores() {
    sheet.hidden = true;
    resetArmed = false;
    sheet.replaceChildren();
    table.setAttribute("aria-expanded", "false");
    last = 0;
    update();
  }
  table.onclick = () => (sheet.hidden ? openScores() : closeScores());
  function send() {
    if (!sheet.hidden || s.mode === "rolling") return;
    if (s.mode === "result") {
      fx.off();
      bowlNext(s);
    } else if (s.mode === "done") {
      fx.off();
      s = bowlSession = bowlStart(s.best);
    } else {
      startMixer();
      fx.off();
      s.dragging = false;
      drag = null;
      bowlRoll(s, s.power);
      fx("roll");
    }
    update();
  }
  const aimStep = 0.14;
  function changeAim(delta) {
    if (s.mode !== "aim" || !sheet.hidden) return;
    if (s.autoAim) s.aim = 0;
    s.autoAim = false;
    s.aim = clamp(s.aim + delta, -5.35, 5.35);
    dirty = true;
  }
  go.onclick = send;
  left.onclick = () => changeAim(-aimStep);
  right.onclick = () => changeAim(aimStep);
  function point(e) {
    let rect = lane.getBoundingClientRect();
    const k = Math.min(rect.width / 640, rect.height / 820) || 1;
    return [
      (e.clientX - rect.left - rect.width / 2) / k,
      (e.clientY - rect.top - rect.height / 2) / k + 410,
    ];
  }
  on(lane, "pointerdown", (e) => {
    if (e.button !== 0 || drag || s.mode === "rolling" || !sheet.hidden) return;
    e.preventDefault();
    bring(w);
    if (s.mode !== "aim") {
      send();
      return;
    }
    startMixer();
    const [x, y] = point(e);
    drag = { x, y, id: e.pointerId, aim: s.aim, auto: s.autoAim, power: s.power };
    lane.setPointerCapture?.(e.pointerId);
    s.autoAim = false;
  });
  function adjust(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const [x, y] = point(e),
      dx = x - drag.x,
      dy = drag.y - y;
    const dist = Math.max(165, dy);
    s.dragging = dy > 26;
    s.aim = clamp(
      ((s.dragging ? dx / dist : x / Math.max(215, 746 - y)) * headPin * 50.5) / 72,
      -5.35,
      5.35,
    );
    s.power = s.dragging ? clamp(0.17 + dy / 430, 0.19, 1) : 0.85;
    dirty = true;
  }
  on(lane, "pointermove", adjust);
  on(lane, "pointerup", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    adjust(e);
    drag = null;
    if (s.dragging) send();
  });
  function cancel(e) {
    if (!drag || (e?.pointerId != null && e.pointerId !== drag.id)) return;
    s.aim = drag.aim;
    s.autoAim = drag.auto;
    s.power = drag.power;
    s.dragging = false;
    drag = null;
    dirty = true;
  }
  on(lane, "pointercancel", cancel);
  on(lane, "lostpointercapture", cancel);
  on(lane, "contextmenu", (e) => e.preventDefault());
  on(window, "keydown", (e) => {
    if (
      !focus() ||
      e.isComposing ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.closest?.("input,textarea,select,[contenteditable]")
    )
      return;
    if (!sheet.hidden) return;
    if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
      e.preventDefault();
      changeAim(e.code === "ArrowLeft" ? -aimStep : aimStep);
    } else if (e.code === "Space" || (e.code === "Enter" && !e.target.closest?.("button"))) {
      e.preventDefault();
      if (!e.repeat) send();
    }
  });
  on(document, "keydown", (e) => {
    if (e.key === "Escape" && !sheet.hidden && focus()) {
      e.stopPropagation();
      closeScores();
    }
  });
  on(window, "blur", () => {
    cancel();
    fx.off();
    last = 0;
  });
  on(document, "visibilitychange", () => {
    if (document.hidden) {
      cancel();
      fx.off();
      last = 0;
    }
  });
  function finishRoll() {
    if (s.result === "strike") diaryEvent("strike");
    else if (s.last) diaryEvent("picnic", null, s.last);
    if (s.result === "gutter") diaryEvent("gutter");
    if (bowlLastStanding(s)) diaryEvent("lastpin", s.rack.find((p) => !p.down).id);
    if (s.finished) {
      try {
        localStorage.setItem(storage, String(s.best));
      } catch {}
      diaryEvent("bowl", null, bowlTotal(s.frames), s.record);
    }
  }
  function draw(t) {
    raf = requestAnimationFrame(draw);
    if (!focus() || !sheet.hidden) {
      if (last) fx.off();
      cancel();
      last = 0;
      return;
    }
    const dt = last ? clamp((t - last) / 1000, 0, 0.08) : 0;
    last = t;
    acc += dt;
    const old = s.mode,
      solo = bowlSoloPose(s);
    while (acc >= bowlStep) {
      bowlPhysics(s, fx);
      acc -= bowlStep;
    }
    if (s.mode !== old) {
      if (s.mode === "result") finishRoll();
      update();
    } else if (solo !== "droop" && bowlSoloPose(s) === "droop") update();
    if (
      !dirty &&
      (s.mode === "done" ||
        (s.mode === "aim" && (!s.autoAim || reduced.matches) && t - rendered < 100))
    )
      return;
    paint(s, s.clock);
    dirty = false;
    rendered = t;
  }
  w.clean = () => {
    cancelAnimationFrame(raf);
    signal.abort();
    cancel();
    fx.off();
  };
  update();
  paint(s, s.clock);
  raf = requestAnimationFrame(draw);
}
