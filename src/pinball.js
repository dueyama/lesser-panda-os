// The board uses table coordinates. X is across the glass, Y points downhill,
// Z is height above the playfield. Physics runs at a fixed 240 Hz.
const pinStep = 1 / 240,
  pinRadius = 12;
const pinBumpers = [
  [118, 275],
  [228, 145],
  [338, 275],
];
const pinPosts = [
  [51, 399],
  [405, 399],
];
const pinSwitches = [
  [113, 109],
  [228, 269],
  [343, 109],
];
const pinArch = Array.from({ length: 37 }, (_, i) => {
  const a = (Math.PI * i) / 36;
  return [250 - 238 * Math.cos(a), 185 - 169 * Math.sin(a)];
});
const pinSides = [-1, 1].map((dir) => {
  const mirror = ([x, y]) => [228 + dir * (228 - x), y];
  return {
    dir,
    pivot: mirror([113, 674]),
    rail: [
      [12, 185],
      [12, 532],
      [15, 553],
      [23, 572],
      [38, 592],
      [113, 674],
    ].map(mirror),
    sling: [
      [84, 476],
      [143, 611],
      [81, 550],
      [84, 476],
    ].map(mirror),
  };
});
const pinLane = [
    [444, 800],
    [444, 185],
  ],
  pinGate = [
    [444, 185],
    [488, 164],
  ];
const pinEdges = [
  pinArch,
  [
    [488, 185],
    [488, 800],
  ],
  pinLane,
  ...pinSides.map((s) => s.rail),
];
const pinSegments = (lines) =>
  lines.flatMap((points) => points.slice(1).map((b, i) => [points[i], b]));
const pinWalls = pinSegments([
    ...pinEdges,
    [
      [113, 674],
      [180, 750],
      [180, 819],
    ],
    [
      [343, 674],
      [276, 750],
      [276, 819],
    ],
  ]),
  pinSlings = pinSegments(pinSides.map((s) => s.sling));
function pinSphere(x, y, vx, vy, lane = false) {
  return { x, y, vx, vy, z: 0, vz: 0, lane, rotation: 0, tail: [] };
}
function pinRound(best = 0) {
  return {
    mode: "ready",
    left: 3,
    score: 0,
    best,
    time: 0,
    charge: 0,
    charging: false,
    balls: [],
    lit: 0,
    move: [0, 0],
    down: [false, false],
    flashes: [0, 0, 0],
    kicks: [0, 0],
    switches: [0, 0, 0],
    messages: [],
    multi: 0,
    saved: false,
    saveUntil: 0,
    flash: 0,
  };
}
function pinLaunch(s) {
  if (s.mode !== "ready") return;
  const speed = 1440 + Math.min(1, s.charge) * 385;
  s.mode = "play";
  s.balls = [pinSphere(466, 689, 0, -speed, true)];
  s.saveUntil = s.saved ? 0 : s.time + 4.25;
  s.charge = 0;
  s.charging = false;
  s.saved = false;
}
function pinBat(i, u) {
  const { dir, pivot } = pinSides[i],
    a = 0.46 - u * 1.04;
  return [pivot, [pivot[0] - dir * 92 * Math.cos(a), pivot[1] + 92 * Math.sin(a)]];
}
// Resolve a moving, tapered capsule in the contact point's frame of reference.
function pinContact(b, [x, y], [u, v], rad, bounce, omega = 0, taper = 0) {
  const margin = pinRadius + rad;
  if (
    (b.x < x - margin && b.x < u - margin) ||
    (b.x > x + margin && b.x > u + margin) ||
    (b.y < y - margin && b.y < v - margin) ||
    (b.y > y + margin && b.y > v + margin)
  )
    return false;
  const dx = u - x,
    dy = v - y;
  const t = Math.max(0, Math.min(1, ((b.x - x) * dx + (b.y - y) * dy) / (dx * dx + dy * dy || 1)));
  const ax = b.x - x - dx * t,
    ay = b.y - y - dy * t;
  const r = pinRadius + rad - taper * t;
  if (ax * ax + ay * ay >= r * r) return false;
  const d = Math.hypot(ax, ay) || 0.00001,
    nx = ax / d,
    ny = ay / d;
  b.x += nx * (r - d + 0.01);
  b.y += ny * (r - d + 0.01);
  const approach = (b.vx + omega * dy * t) * nx + (b.vy - omega * dx * t) * ny;
  if (approach >= 0) return false;
  const force = -(1 + bounce) * approach;
  b.vx += nx * force;
  b.vy += ny * force;
  return { nx, ny, force };
}
function pinTick(s, sound = () => {}) {
  const dt = pinStep;
  if (s.mode === "paused" || s.mode === "over") return;
  if (s.charging) s.charge = Math.min(1, s.charge + dt * 1.35);
  const flippers = s.move.map((old, i) => {
    const u = (s.move[i] = clamp(old + dt * (s.down[i] ? 15 : -9), 0, 1));
    return { ends: pinBat(i, u), omega: ((u - old) * 1.04 * pinSides[i].dir) / dt };
  });
  if (s.mode !== "play") return;
  s.time += dt;
  s.messages = s.messages.filter((m) => m.until > s.time);
  function points(value, x, y, kind = "") {
    const n = value * (s.balls.length > 1 ? 2 : 1);
    s.score += n;
    s.best = Math.max(s.best, s.score);
    s.messages.push({ x, y, kind, n, until: s.time + 0.75 });
    if (s.messages.length > 8) s.messages.shift();
  }
  let unleash = false;
  for (const b of s.balls) {
    b.vy += 935 * dt;
    const friction = 1 - 0.068 * dt;
    b.vx *= friction;
    b.vy *= friction;
    const k = Math.min(1, 1850 / (Math.hypot(b.vx, b.vy) || 1));
    b.vx *= k;
    b.vy *= k;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vz -= 2800 * dt;
    b.z += b.vz * dt;
    if (b.z > 16) {
      b.z = 16;
      b.vz = -Math.abs(b.vz) * 0.38;
    }
    if (b.z < 0) {
      b.z = 0;
      b.vz = b.vz < -80 ? -b.vz * 0.34 : 0;
    }
    b.rotation += (b.vx * dt) / pinRadius;
    if (b.lane && b.y < 132) b.lane = false;
    if (b.lane && b.vy > 0 && b.y > 520) b.vy = -1480;
    for (const [a, c] of pinWalls) {
      const hit = pinContact(b, a, c, 6, 0.68);
      if (hit && hit.force > 500) sound("rail");
    }
    if (!b.lane) pinContact(b, ...pinGate, 4, 0.64);
    for (const f of flippers) {
      const hit = pinContact(b, ...f.ends, 15, 0.64, f.omega, 5);
      if (hit && hit.force > 360) {
        // Limit tangential speed at the tips so a full stroke is controllable.
        if (f.omega && hit.ny < -0.25) {
          b.vy = Math.max(-1620, b.vy);
          b.vz = 175;
        }
        sound("bat");
      }
    }
    for (const [a, c] of pinSlings) {
      const hit = pinContact(b, a, c, 6, 0.81);
      if (!hit) continue;
      const i = b.x < 228 ? 0 : 1;
      if (hit.force > 65 && s.kicks[i] <= s.time) {
        s.kicks[i] = s.time + 0.16;
        b.vx += hit.nx * 345;
        b.vy += hit.ny * 345 - 70;
        points(30, b.x, b.y);
        sound("sling");
      }
    }
    pinPosts.forEach((a, i) => {
      const hit = pinContact(b, a, a, 20, 0.86);
      if (!hit) return;
      b.vx += hit.nx * 210;
      b.vy += hit.ny * 210;
      if (hit.force > 45) {
        points(50, ...a);
        sound("bell", i);
      }
    });
    pinSwitches.forEach(([x, y], i) => {
      if (s.switches[i] <= s.time && Math.hypot(x - b.x, y - b.y) < 26) {
        s.switches[i] = s.time + 2;
        points(100, x, y);
        sound("star", i);
      }
    });
    pinBumpers.forEach((a, i) => {
      const hit = pinContact(b, a, a, 45, 0.78);
      if (!hit || s.flashes[i] > s.time + 0.47) return;
      const punch = Math.max(330, 790 - (b.vx * hit.nx + b.vy * hit.ny));
      b.vx += hit.nx * punch;
      b.vy += hit.ny * punch;
      b.vz = 245;
      const fresh = !(s.lit & (1 << i));
      points(fresh ? 256 : 120, ...a, "hiss");
      s.flashes[i] = s.time + 0.65;
      if (s.balls.length === 1) s.lit |= 1 << i;
      if (s.lit === 7 && s.balls.length === 1) unleash = true;
      else sound("hiss", i);
    });
  }
  for (let i = 0; i < s.balls.length; i++)
    for (let j = i + 1; j < s.balls.length; j++) {
      const a = s.balls[i],
        b = s.balls[j],
        x = b.x - a.x,
        y = b.y - a.y,
        z = b.z - a.z,
        d = Math.hypot(x, y, z);
      if (!d || d >= 2 * pinRadius) continue;
      const nx = x / d,
        ny = y / d,
        nz = z / d,
        p = pinRadius - d * 0.5;
      const impulse =
        0.94 * Math.max(0, (a.vx - b.vx) * nx + (a.vy - b.vy) * ny + (a.vz - b.vz) * nz);
      a.x -= nx * p;
      a.y -= ny * p;
      b.x += nx * p;
      b.y += ny * p;
      a.vx -= nx * impulse;
      a.vy -= ny * impulse;
      b.vx += nx * impulse;
      b.vy += ny * impulse;
      a.vz -= nz * impulse;
      b.vz += nz * impulse;
    }
  if (unleash) {
    points(2560, 228, 440, "multi");
    s.balls.push(pinSphere(84, 130, 420, -175), pinSphere(372, 130, -420, -175));
    s.multi++;
    s.flash = s.time + 1.35;
    sound("multi");
  }
  const prev = s.balls.length;
  s.balls = s.balls.filter((b) => b.y < 806);
  if (prev > 1 && s.balls.length <= 1) s.lit = 0;
  if (!s.balls.length) {
    s.saved = s.time < s.saveUntil;
    if (!s.saved) s.left--;
    s.mode = s.left > 0 ? "ready" : "over";
    s.messages = [];
    s.flashes.fill(0);
    s.kicks.fill(0);
    s.switches.fill(0);
    s.flash = 0;
    sound(s.saved ? "save" : "drain");
  }
}

// The desktop owns the volume control. Keep the mechanical effects short
// and use the same voice bank as the pandas who live outside this window.
function pinAudio() {
  let lastChirp = -1,
    lastImpact = -1;
  return function sound(kind, i = 0) {
    if (!actualLevel() || !mixer || document.hidden) return;
    const t = mixer.currentTime;
    if (kind === "hiss" || kind === "multi") {
      if (kind === "multi" || t - lastChirp > 0.62) {
        lastChirp = t;
        playCall(kind === "multi" ? 256 : 1, "pin", 1.08 + 0.09 * i);
      }
      return;
    }
    if (t - lastImpact < 0.046 && kind !== "launch") return;
    lastImpact = t;
    const [hz, to, duration, volume] =
      {
        bat: [230, 68, 0.07, 0.11],
        rail: [780, 300, 0.033, 0.046],
        launch: [110, 520, 0.14, 0.1],
        sling: [460, 135, 0.09, 0.093],
        star: [1180, 910, 0.15, 0.085],
        bell: [815, 490, 0.15, 0.09],
        drain: [268, 64, 0.33, 0.1],
        save: [380, 720, 0.22, 0.085],
      }[kind] || [];
    if (!hz || !mixer.createOscillator) return;
    const source = mixer.createOscillator(),
      amp = mixer.createGain();
    source.type = "triangle";
    source.frequency.setValueAtTime(hz, t);
    source.frequency.exponentialRampToValueAtTime(to, t + duration);
    amp.gain.setValueAtTime(volume, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    source.connect(amp);
    amp.connect(gain);
    source.onended = () => {
      amp.disconnect();
      source.disconnect();
    };
    source.start(t);
    source.stop(t + duration + 0.01);
  };
}
let pinSession = null;
function pin(c, w) {
  let best = 0;
  try {
    best = Number(localStorage.getItem("panda-pin-best")) || 0;
  } catch {}
  let s = (pinSession ??= pinRound(best));
  c.innerHTML =
    '<div class="pinStats">' +
    "<div>" +
    L("スコア", "SCORE") +
    "<b></b></div>" +
    "<div>" +
    L("ベスト", "BEST") +
    "<b></b></div>" +
    "<div>" +
    L("残り", "BALLS") +
    "<b></b></div></div>" +
    '<div class="pinGlass" tabindex="-1"><canvas width="960" height="1212" role="img"></canvas></div>' +
    '<div class="pinTip" role="status"></div><div class="pinKeys">' +
    '<button data-side="0">' +
    L("◀ 左", "◀ Left") +
    "</button>" +
    '<button class="pinLaunch"></button>' +
    '<button data-side="1">' +
    L("右 ▶", "Right ▶") +
    "</button></div>";
  const glass = c.querySelector(".pinGlass"),
    board = c.querySelector("canvas"),
    center = c.querySelector(".pinLaunch"),
    tip = c.querySelector(".pinTip"),
    [left, right] = c.querySelectorAll("[data-side]"),
    [score, record, stock] = c.querySelectorAll(".pinStats b"),
    draw = pinPainter(board),
    sound = pinAudio(),
    held = new Map(),
    minHold = [0, 0];
  const signal = new AbortController(),
    on = (node, type, fn) => node.addEventListener(type, fn, { signal: signal.signal });
  const focus = () => !document.hidden && $("#menu").hidden && frontWindow() === w;
  let last = 0,
    accumulator = 0,
    dirty = true,
    frame,
    lastIdle = 0,
    starter = null,
    lastRecord = 0;
  function update() {
    const digit = (n) => String(n).padStart(6, "0");
    const playing = s.mode === "play",
      paused = s.mode === "paused",
      over = s.mode === "over";
    const message = over
      ? L("おしまい！ もう一度あそぶ？", "Game over! Another round?")
      : paused
        ? L("ひとやすみ中。「再開」で続きから", "Paused · Tap Resume to play")
        : playing
          ? s.balls.length > 1
            ? L("マルチボール！ 得点２倍", "Multiball! Double points")
            : L("台の左右か ← → で打つ・３匹で３球！", "Tap sides or use ← → · Hit all 3!")
          : s.charging
            ? L("手を離して発射！", "Release to launch!")
            : s.saved
              ? L("セーフ！ もう一度発射しよう", "Ball saved! Launch again")
              : s.left < 3
                ? L("次の１球を発射しよう", "Launch the next ball")
                : L("発射ボタンかスペースを長押しして離す", "Hold and release Launch or Space");
    const change = (node, value) => {
      if (node.textContent !== value) node.textContent = value;
    };
    change(score, digit(s.score));
    change(record, digit(s.best));
    change(stock, "●".repeat(s.left) + "○".repeat(3 - s.left));
    change(tip, message);
    change(
      center,
      playing
        ? L("一時停止", "Pause")
        : paused
          ? L("再開", "Resume")
          : over
            ? L("もう一度", "Replay")
            : L("発射", "Launch"),
    );
    const power = Math.round(s.charge * 100) + "%";
    if (center.style.getPropertyValue("--power") !== power)
      center.style.setProperty("--power", power);
    for (const [i, key] of [left, right].entries()) key.classList.toggle("pressed", s.down[i]);
  }
  board.setAttribute(
    "aria-label",
    L(
      "３匹に球を当てよう。左右キーでしっぽを動かす。",
      "Hit all three pandas. Use the left and right arrow keys to flip.",
    ),
  );
  function remember() {
    const personalBest = s.best > best;
    if (personalBest) {
      best = s.best;
      try {
        localStorage.setItem("panda-pin-best", String(best));
      } catch {}
    }
    if (s.score) diaryEvent("pin", null, s.score, personalBest);
  }
  function releaseAll() {
    held.clear();
    starter = null;
    s.charge = 0;
    s.charging = false;
    s.down.fill(false);
    minHold.fill(0);
    s.move.fill(0);
    dirty = true;
  }
  function pause() {
    releaseAll();
    if (s.mode === "play") {
      s.mode = "paused";
      remember();
    }
    stopCall("pin");
    update();
  }
  function begin(key) {
    if (starter !== null) return;
    if (s.mode === "play") {
      pause();
      return;
    }
    startMixer();
    if (s.mode === "paused") {
      s.mode = "play";
      last = 0;
      dirty = true;
      return;
    }
    if (s.mode === "over") s = pinSession = pinRound(s.best);
    starter = key;
    s.charging = true;
    dirty = true;
    update();
  }
  function end(key, cancel = false) {
    held.delete(key);
    if (key !== starter) return;
    starter = null;
    if (cancel || !focus()) {
      s.charging = false;
      s.charge = 0;
    } else {
      pinLaunch(s);
      sound("launch");
      last = 0;
    }
    dirty = true;
    update();
  }
  function flip(key, side) {
    if (s.mode === "paused" || s.mode === "over" || held.has(key)) return;
    held.set(key, side);
    minHold[side] = performance.now() + 76;
    if (!s.down[side]) sound("bat");
    dirty = true;
  }
  function down(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    bring(w);
    $("#menu").hidden = true;
    glass.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    if (e.currentTarget === center) begin(e.pointerId);
    else {
      const bounds = glass.getBoundingClientRect();
      flip(
        e.pointerId,
        e.currentTarget === glass
          ? Number(e.clientX > bounds.left + bounds.width / 2)
          : Number(e.currentTarget.dataset.side),
      );
    }
  }
  for (let b of [left, right, center, glass]) {
    on(b, "pointerdown", down);
    on(b, "pointerup", (e) => end(e.pointerId));
    on(b, "pointercancel", (e) => end(e.pointerId, true));
    on(b, "lostpointercapture", (e) => end(e.pointerId, true));
    on(b, "contextmenu", (e) => e.preventDefault());
    if (b !== glass)
      on(b, "click", (e) => {
        if (e.detail !== 0 || e.pointerType) return;
        if (b === center) {
          begin("click");
          end("click");
        } else {
          flip("tap", Number(b.dataset.side));
          held.delete("tap");
        }
      });
  }
  const bindings = {
    ArrowLeft: 0,
    KeyA: 0,
    KeyZ: 0,
    ShiftLeft: 0,
    ArrowRight: 1,
    KeyD: 1,
    Slash: 1,
    ShiftRight: 1,
  };
  on(window, "keydown", (e) => {
    if (
      !focus() ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.isComposing ||
      e.target.closest?.("input,textarea,select,[contenteditable]")
    )
      return;
    const key = e.code;
    if (!(key in bindings) && !["Space", "KeyP"].includes(key)) return;
    e.preventDefault();
    if (e.repeat) return;
    if (key in bindings) flip(key, bindings[key]);
    else if (key === "Space" || ["play", "paused"].includes(s.mode)) begin(key);
  });
  on(window, "keyup", (e) => end(e.code));
  on(window, "storage", (e) => {
    if (e.key === "panda-pin-best" && Number(e.newValue) > best) {
      best = Number(e.newValue);
      s.best = Math.max(best, s.best);
      update();
    }
  });
  on(window, "blur", pause);
  on(window, "pagehide", pause);
  on(document, "visibilitychange", () => {
    if (document.hidden) pause();
  });
  function run(t) {
    frame = requestAnimationFrame(run);
    if ((s.mode === "play" || held.size || s.charging) && !focus()) pause();
    const dt = last ? Math.min(0.052, (t - last) / 1000) : 0;
    last = t;
    if (!dirty && s.mode !== "play" && !s.charging && !held.size && !s.move.some(Boolean)) {
      if (s.mode !== "ready" || reduced.matches || t - lastIdle < 110) return;
      lastIdle = t;
    }
    for (let i = 0; i < 2; i++) s.down[i] = t < minHold[i] || [...held.values()].includes(i);
    accumulator += dt;
    const prev = s.mode,
      multi = s.multi;
    while (accumulator >= pinStep) {
      pinTick(s, sound);
      accumulator -= pinStep;
    }
    if (s.multi > multi) diaryEvent("multi");
    if (s.best > best && t - lastRecord > 3000) {
      remember();
      lastRecord = t;
    }
    if (prev === "play" && s.mode !== "play") {
      remember();
      releaseAll();
    }
    update();
    draw(s, t / 1000);
    dirty = false;
  }
  w.clean = () => {
    cancelAnimationFrame(frame);
    signal.abort();
    pause();
  };
  update();
  draw(s, 1);
  frame = requestAnimationFrame(run);
}
