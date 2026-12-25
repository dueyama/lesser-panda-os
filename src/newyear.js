// Dawn over Fuji. Use the same horizon on the desktop and the smaller patrol canvas.
function dawnLandscape(c, W, H, patrol = false) {
  const { g, r, e, p } = pen(c);
  const narrow = W < H,
    base = Math.round(H * (patrol ? 0.35 : 0.59));
  const x = Math.round(W * (narrow ? 0.4 : 0.265)),
    h = Math.round(H * (patrol ? 0.23 : narrow ? 0.18 : 0.272));
  const y = base - h,
    w = Math.min(Math.round(h * 1.28), Math.round(W * 0.32));
  const sunX = x - Math.round(w * 0.43),
    sunY = y + Math.round(h * 0.085),
    radius = Math.round(Math.min(h * 0.43, W * 0.09));
  const sky = g.createLinearGradient(0, 0, 0, base);
  ["#8669ac", "#db819b", "#ffa480", "#ffce8e", "#fff5bb"].forEach((k, i) =>
    sky.addColorStop(i / 4, k),
  );
  r(sky, 0, 0, W, H);
  for (let i = 4; i >= 1; i--) e("#ffefaa27", sunX, sunY, radius + i * 4);
  e("#fff7c0", sunX, sunY, radius + 1);
  e("#fa5041", sunX, sunY, radius);
  for (let i = 0; i < 17; i++) {
    let a = i % 2 === 0 ? (i * 43) % Math.floor(W * 0.33) : W * 0.68 + ((i * 73) % (W * 0.31));
    let b = base * (0.24 + ((i * 23) % 55) / 80);
    r("#ffe4a4", a, b, 14 + (i % 4) * 8, 1);
    r("#ffdfa3", a + 8, b - 2, 9 + (i % 3) * 6, 2);
    r("#ffefbd", a - 7, b + 3, 17);
  }
  // Blue and lavender facets under a jagged cap of snow.
  function peak(col, points) {
    p(col, ...points.flatMap(([a, b]) => [x + Math.round(a * w), y + Math.round(b * h)]));
  }
  peak("#47598b", [
    [-1.35, 1],
    [-0.65, 0.63],
    [-0.12, 0],
    [0.12, 0],
    [0.58, 0.6],
    [1.4, 1],
  ]);
  peak("#7388b1", [
    [-1.25, 1],
    [-0.65, 0.62],
    [-0.11, 0],
    [0.07, 0.01],
    [-0.05, 0.63],
    [-0.15, 0.5],
    [-0.29, 0.77],
    [-0.32, 0.62],
    [-0.75, 1],
  ]);
  peak("#ffdfbc", [
    [-0.8, 0.73],
    [-0.11, 0],
    [0.13, 0],
    [0.42, 0.41],
    [0.2, 0.3],
    [0.21, 0.51],
    [0.04, 0.26],
    [-0.03, 0.52],
    [-0.07, 0.28],
    [-0.32, 0.66],
    [-0.24, 0.35],
    [-0.52, 0.63],
    [-0.38, 0.4],
  ]);
  peak("#fff9e5", [
    [-0.57, 0.51],
    [-0.1, 0],
    [0.12, 0],
    [0.26, 0.24],
    [0.05, 0.13],
    [-0.07, 0.25],
    [-0.1, 0.16],
    [-0.33, 0.44],
    [-0.27, 0.27],
  ]);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < W; i++) {
      const ridge =
        base -
        h *
          (0.12 +
            0.067 * Math.cos(i * 0.041 + 2 * j) +
            0.034 * Math.cos(i * 0.091 + 3 * j) +
            0.018 * Math.cos(i * 0.22) -
            0.086 * j);
      r(j ? "#39546b" : "#666a92", i, ridge, 1, H);
    }
  const lake = patrol ? base : Math.round(0.68 * H);
  r("#84a7be", 0, base, W, H);
  for (let i = 0; i < lake - base; i++) {
    r("#ffdb99", sunX - 9 + Math.sin(i * 6.9) * 6, base + i, 15 + Math.sin(i) * 9);
    for (let j = 0; j < 6; j++)
      r(i % 2 ? "#ffe9c0" : "#b8d3d9", (j * 71 + i * 43) % W, base + i, 3 + ((i * j) % 12));
  }
  r("#ffebd0", 0, lake, W, H);
  for (let i = 0; i < W; i++) {
    const m = 4 * Math.sin(i * 0.037) + 3 * Math.cos(i * 0.053);
    r("#f5d1bd", i, lake + 6 + m, 1, H);
    r("#fff6df", i, lake + 10 + m, 1, H);
    r("#f8dbc7", i, 0.85 * H + m, 1, H);
    r("#ffe9cf", i, 0.875 * H + m, 1, H);
  }
  for (let i = 0; i < W * 0.54; i++)
    r(i % 3 ? "#fffefa" : "#f5bc9f", (i * 59) % W, lake + ((i * 23) % (H - lake)), 2 + (i % 5));
}
function plum(c, x, y, size, col) {
  const { e, r } = pen(c);
  for (let i = 0; i < 5; i++) {
    let a = i * Math.PI * 0.4;
    e(col, x + Math.sin(a) * size, y - Math.cos(a) * size, size);
  }
  e("#ffc646", x, y, Math.max(1, size - 1));
  r("#fffbd4", x - 1, y - 1, 2);
}
function kadomatsu(c, x, y, s) {
  const { g, r, e, p } = pen(c);
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(s, s);
  e("#d7aa99", 0, 0, 24, 4);
  for (let side of [-1, 1])
    for (let j = 0; j < 3; j++) {
      let x = side * (20 - j * 3),
        y = -25 - 9 * j;
      p(
        "#135753",
        0,
        -18,
        x - 7,
        y - 5,
        x,
        y - 3,
        x + 3,
        y - 11,
        x + 5,
        y - 3,
        x + 10,
        y - 7,
        x + 6,
        y + 3,
        0,
        -9,
      );
      e("#297c66", x, y, 6, 4);
    }
  for (let [x, y] of [
    [0, -63],
    [-10, -54],
    [10, -48],
  ]) {
    r("#184f42", x - 5, y, 11, -y - 13);
    r("#52a751", x - 4, y, 8, -y - 15);
    r("#a7cf53", x - 4, y, 3, -y - 15);
    e("#164d41", x, y, 5, 8);
    e("#ffefa1", x, y, 4, 7);
    e("#c98e44", x, y - 1, 3, 5);
    r("#ffde71", x - 5, y + 13, 11, 2);
  }
  r("#764335", -17, -24, 35, 24);
  r("#ffc558", -15, -22, 31, 20);
  for (let i = -14; i < 16; i += 4) r("#dd853a", i, -22, 2, 20);
  r("#c12b3b", -17, -16, 35, 7);
  r("#fff6d7", -17, -14, 35, 2);
  for (let i = -17; i < 18; i += 6) e("#196354", i, -25, 7, 6);
  plum(c, -9, -27, 4, "#ff4c50");
  plum(c, 6, -24, 4, "#fffbda");
  plum(c, 15, -31, 3, "#e82e54");
  g.restore();
}
function newYearScene(c, W, H, rnd) {
  dawnLandscape(c, W, H);
  const { g, p, e } = pen(c);
  const mobile = W < H;
  const s = Math.min(1.16, W / 330, H / 250);
  for (let side of [-1, 1]) {
    g.save();
    g.translate(side === 1 ? 0 : W, Math.round(H * 0.09));
    g.scale(side, 1);
    const reach = Math.floor(W * (mobile ? 0.2 : 0.25));
    p(
      "#663336",
      0,
      31,
      reach * 0.38,
      12,
      reach * 0.62,
      14,
      reach * 0.8,
      4,
      reach,
      3,
      reach * 0.78,
      7,
      reach * 0.65,
      17,
      reach * 0.39,
      18,
      0,
      42,
    );
    p(
      "#663336",
      reach * 0.42,
      16,
      reach * 0.6,
      25,
      reach * 0.81,
      24,
      reach * 0.58,
      29,
      reach * 0.35,
      17,
    );
    for (let i = 0; i < 14; i++) {
      let x = rnd() * reach * 0.95,
        y = x < reach * 0.4 ? 32 - (44 * x) / reach : x > reach * 0.66 ? 6 : 16;
      plum(c, x, y + rnd() * 9 - 4, 2 + (i % 3), ["#fff2dd", "#ce2043", "#ff6c80"][i % 3]);
    }
    e("#ce2043", reach, 3, 3);
    g.restore();
    kadomatsu(c, side === 1 ? W * 0.104 : W * 0.896, H * (mobile ? 0.85 : 0.805), s);
  }
  const overlay = $("#flurries");
  overlay.width = W;
  overlay.height = H;
  const brush = pen(overlay),
    still = matchMedia("(prefers-reduced-motion: reduce)");
  const petals = Array.from({ length: Math.floor(W * 0.115) }, () => [
    rnd() * W,
    rnd() * H,
    rnd() * 6 + 4,
  ]);
  function drift() {
    if (document.hidden) return;
    const t = still.matches ? 0 : performance.now() / 1000;
    brush.g.clearRect(0, 0, W, H);
    petals.forEach(([a, b, v], i) => {
      let x = (a + t * v * 0.45 + Math.sin(t + i) * 6) % W,
        y = (b + t * v) % H;
      let col = i % 3 ? "#fff9da" : "#ed5976";
      brush.r(col, x, y, 2, 2);
      brush.r(col, x + Math.round(Math.cos(i + t * 2)), y - 1, 2);
    });
  }
  drift();
  if (!still.matches) winterTimer = setInterval(drift, 90);
}
function mochiHat(body, id, pose, wag) {
  const small = ["walk", "climb", "held"].includes(pose);
  const extra = small || pose === "nap" ? 0 : 15;
  const c = canvas(body.width, body.height + extra),
    { g, r, e, p } = pen(c);
  g.drawImage(body, 0, extra);
  const x = pose === "held" ? 53 : pose === "walk" ? 29 : pose === "climb" ? 39 : 44;
  const y = pose === "nap" ? 32 : pose === "boo" ? 35 : small ? 20 : 38;
  g.translate(x, y);
  g.scale(id % 2 ? -1 : 1, small ? 0.55 : 0.93);
  for (const [cy, w] of [
    [-6, 19],
    [-15, 14],
  ]) {
    e(ink, 0, cy, w, 8);
    e("#ffd6ba", 0, cy, w - 2, 6);
    e("#fff9e6", -1, cy - 1, w - 3, 5);
  }
  r("#c33136", -14, -11, 28, 2);
  r("#fdb037", -2, -12, 5, 4);
  const dx = Math.max(-2, Math.min(wag, 2));
  e(ink, dx, -24, 8, 7);
  e("#ff851f", dx, -24, 6, 6);
  e("#ffd753", dx - 2, -26, 3, 2);
  p("#1b643d", dx, -29, dx + 5, -34, dx + 13, -34, dx + 10, -29, dx + 3, -28);
  if (id % 2) plum(c, 19, -3, 4, "#ee3154");
  return c;
}
function drawEnvelope(c) {
  const { r, p, e } = pen(c);
  r("#b42438", 3, 2, 18, 20);
  r("#fff0c4", 4, 3, 16, 18);
  p("#ed3840", 3, 2, 21, 2, 12, 10);
  r("#ce2032", 3, 10, 18, 3);
  r("#ffbf41", 3, 11, 18);
  for (let x of [9, 15]) {
    e("#f29c27", x, 10, 4, 3);
    e("#ffefbd", x, 10, 2, 1);
  }
  r("#ce2032", 11, 10, 3, 4);
  r("#d43a42", 11, 16, 3, 3);
}
let lastFortune = -1;
function openLuckyEnvelope() {
  diaryEvent("lucky");
  const gifts = [
    L("大吉！ お年玉は笹256本。", "Great luck! 256 bamboo shoots."),
    L("寝吉！ お昼寝券、１年分。", "Nap luck! A whole year of naps."),
    L("もふ吉！ しっぽ枕、使っていいよ。", "Fluffy luck! Borrow my tail pillow."),
    L("シャー吉！ 今年の厄は威嚇しとくね。", "Hiss luck! I'll scare bad luck away."),
    L("食いしん吉！ みかん、半分こしよ。", "Snack luck! Let's split a mandarin."),
  ];
  lastFortune =
    lastFortune < 0
      ? Math.floor(Math.random() * gifts.length)
      : (lastFortune + 1 + Math.floor(Math.random() * (gifts.length - 1))) % gifts.length;
  showPose("snack-envelope", 3200);
  playCall("pet", "holiday");
  state.love = 10;
  readings();
  save();
  notify(gifts[lastFortune]);
  pets.forEach((a) => burst(a.x, a.y, "heart"));
}
