// Winter scenery shares the desktop's pixel grid. Only the flakes and the
// twinkling lights are repainted each frame.
let winterTimer,
  presentNumber = 0;
function winterScene(c, W, H, rnd, pick) {
  const { g, r, p, e } = pen(c),
    bulbs = [];
  const small = innerWidth <= 740,
    narrow = W < H,
    ground = H * 0.735;
  const sky = g.createLinearGradient(0, 0, 0, ground);
  ["#17254e", "#254985", "#507eb3", "#a4add6", "#ffc7b2"].forEach((k, i) =>
    sky.addColorStop(i / 4, k),
  );
  r(sky, 0, 0, W, H);
  const snow = "#fffaf0",
    shade = "#b6ceed",
    pine = "#123c4b",
    lights = ["#ff6668", "#ffc540", "#83f9d3", "#ff9cbd", "#ffef99"];
  function glint(x, y, d, col) {
    r(col, x - d, y, 2 * d + 1);
    r(col, x, y - d, 1, 2 * d + 1);
    if (d >= 3) r(col, x - 1, y - 1, 3, 3);
  }
  for (let i = 0; i < W * 0.37; i++) {
    const x = rnd() * W,
      y = rnd() * H * 0.6;
    if (i % 8) r(pick(["#a1ccf5", "#ffdbaa", "#f0fbff"]), x, y);
    else glint(x, y, i % 16 ? 1 : 2, "#fff7c9");
  }
  if (!small) {
    const x = Math.floor(W * 0.245),
      y = Math.floor(H * 0.23),
      d = Math.floor(Math.min(H * 0.057, W * 0.04));
    for (let j = -d; j <= d; j++) {
      const width = Math.round(Math.sqrt(d * d - j * j));
      const cut = Math.round(Math.sqrt(Math.max(0, d * d - (j + d * 0.24) ** 2)));
      const edge = Math.min(width, Math.round(d * 0.5) - cut);
      r("#fff2a9", x - width, y + j, j + d * 0.24 > d ? 2 * width : Math.max(0, edge + width));
    }
    glint(x + d * 0.65, y - 1, 3, "#ffe795");
  }
  // Ridges, distant pines and a little village with lit windows.
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < W; x++) {
      const k = ["#8291c2", "#526fa8", "#305886"][layer];
      const y =
        H *
        (0.53 +
          0.064 * layer +
          0.036 * Math.sin(x * 0.032 + layer * 3) +
          0.012 * Math.cos(x * 0.075));
      r(k, x, y, 1, H);
      if (layer && rnd() < 0.34) {
        let h = 3 + rnd() * H * 0.09;
        p(k, x - h * 0.3, y + 2, x, y - h, x + h * 0.3, y + 2);
      }
    }
  }
  function cottage(x, y, s) {
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(s, s);
    r("#754353", -22, -24, 44, 25);
    r("#a45950", -20, -21, 40, 21);
    for (let j = -20; j < 0; j += 4) r("#c77861", -20, j, 40);
    r("#603e51", 10, -37, 6, 17);
    r(snow, 9, -38, 8, 3);
    p("#512f49", -27, -21, 0, -44, 28, -21);
    p("#ecf9ff", -28, -23, 0, -46, 29, -23, 26, -20, 0, -40, -26, -20);
    e("#ffc464", 0, -29, 4, 4);
    r("#693e46", -1, -33, 2, 9);
    for (let j of [-13, 13]) {
      r("#6a3443", j - 6, -17, 12, 13);
      r("#ffcb65", j - 5, -16, 10, 11);
      r("#fff2ac", j - 4, -15, 8, 7);
      r("#93504d", j, -16, 1, 11);
      r("#93504d", j - 5, -11, 10);
      r(snow, j - 6, -5, 13, 2);
    }
    r("#532e40", -5, -15, 10, 15);
    r("#317268", -4, -14, 8, 14);
    r("#ffe09a", 1, -7, 2, 2);
    e(snow, 0, 0, 27, 3);
    g.restore();
  }
  for (let i = 0; i < Math.floor(W / 50) + 1; i++)
    cottage(i * 51 + 6, H * 0.66 + Math.sin(i) * 5, 0.46);
  for (let x = 0; x < W; x++) {
    let y = H * (0.68 + 0.025 * Math.sin(x * 0.04));
    r("#e8f4ff", x, y, 1, H);
    r("#c2dcff", x, y + 3, 1, H);
    r("#deeeff", x, ground + Math.cos(x * 0.044) * 6, 1, H);
    r("#a6c8f2", x, H * 0.88 + Math.sin(x * 0.031) * 6, 1, H);
    r("#f1f8ff", x, H * 0.89 + Math.sin(x * 0.031) * 6, 1, H);
  }
  if (!narrow) cottage(W * 0.815, H * 0.72, Math.min(W / 356, H / 240));
  for (let i = 0; i < W * 0.47; i++) {
    const x = rnd() * W,
      y = H * (0.735 + rnd() * 0.26);
    if (i % 11) r(i % 2 ? "#b7d4f5" : "#ffffff", x, y, 2 + rnd() * 6);
    else glint(x, y, 2, "#ffffff");
  }
  function evergreen(x, y, h, festive) {
    const s = h / 100;
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(s, s);
    e("#99b9dc", 0, -1, 35, 5);
    r("#462f44", -5, -19, 10, 19);
    r("#885055", -3, -12, 4, 11);
    for (let i = 0; i < 4; i++) {
      const b = -9 - i * 18,
        w = 34 - i * 5;
      p(pine, -w, b, 0, b - 34, w, b, w - 7, b + 3, -w + 7, b + 3);
      p("#1d6359", -w + 2, b - 2, 0, b - 36, w - 2, b - 2, 9, b - 5, -5, b - 1, -17, b - 5);
      p("#329072", -w + 4, b - 4, 0, b - 36, 11, b - 18, 0, b - 21, -6, b - 10, -16, b - 9);
      p(
        "#c6e6fa",
        -w + 3,
        b - 5,
        0,
        b - 36,
        w - 3,
        b - 5,
        w - 12,
        b - 9,
        9,
        b - 10,
        1,
        b - 16,
        -9,
        b - 11,
        -16,
        b - 13,
      );
      p(
        snow,
        -w + 3,
        b - 5,
        0,
        b - 36,
        w - 3,
        b - 5,
        6,
        b - 15,
        1,
        b - 19,
        -8,
        b - 14,
        -13,
        b - 16,
      );
      if (!festive) continue;
      for (let j = -w + 6; j <= w - 6; j++) r("#ffd06b", j, b - 7 - 5 * (j / w) ** 2);
      for (let j = -w + 7, k = 0; j <= w - 6; j += 10, k++) {
        let by = b - 6 - Math.round(5 * (j / w) ** 2),
          col = lights[(k + i * 2) % 5];
        e("#153e43", j, by, 3);
        e(col, j, by, 2);
        r(snow, j - 1, by - 1);
        bulbs.push([x + j * s, y + by * s, col]);
      }
    }
    if (festive) {
      for (let [d, col] of [
        [11, "#fc993b"],
        [9, "#ffe360"],
        [5, "#fff9b9"],
      ]) {
        let pts = [];
        for (let n = 0; n < 10; n++) {
          const a = (n * Math.PI) / 5,
            rad = n % 2 ? d * 0.5 : d;
          pts.push(Math.round(Math.sin(a) * rad), -98 - Math.round(Math.cos(a) * rad));
        }
        p(col, ...pts);
      }
      for (let [j, k, col] of [
        [-23, 0, "#ed4b5d"],
        [18, -3, "#9263c0"],
        [4, 2, "#d83e50"],
      ]) {
        r(ink, j - 9, k - 14, 18, 15);
        r(col, j - 8, k - 13, 16, 13);
        r("#ffdb72", j - 8, k - 10, 16, 3);
        r("#ffe187", j - 2, k - 15, 4, 15);
        e("#fff2a3", j - 3, k - 15, 3);
        e("#fff2a3", j + 3, k - 15, 3);
      }
    }
    g.restore();
  }
  evergreen(W * 0.97, H * 0.75, H * 0.245, false);
  evergreen(W * 0.057, H * 0.75, H * 0.28, false);
  if (narrow) evergreen(W * 0.32, H * 0.57, Math.min(W * 0.41, H * 0.24), true);
  else
    evergreen(
      Math.max(W * 0.207, Math.min(62, W * 0.255)),
      H * 0.77,
      Math.min(W * 0.285, H * 0.393),
      true,
    );
  // Two runs of fairy lights leave the clock unobstructed.
  const bar = ($("header").offsetHeight * H) / innerHeight;
  for (let j = 0; j < W; j++) {
    let y = bar + 1 + Math.sin(Math.PI * (((j / W) * (small ? 2 : 4)) % 1)) * (small ? 5 : 10);
    r("#172b42", j, y, 1, 1.6);
    if (j % 13 === 5) {
      let col = lights[Math.floor(j / 13) % 5];
      r("#192e40", j - 1, y, 3, 4);
      e(col, j, Math.round(y + 5), 2, 3);
      r(snow, j - 1, y + 4, 1, 2);
      bulbs.push([j, y + 5, col]);
    }
  }
  const overlay = $("#flurries");
  overlay.width = W;
  overlay.height = H;
  const brush = pen(overlay),
    still = matchMedia("(prefers-reduced-motion: reduce)");
  const flakes = Array.from({ length: Math.floor(W * 0.39) }, () => [
    rnd() * W,
    rnd() * H,
    3 + rnd() * 8,
  ]);
  function drift() {
    if (document.hidden) return;
    let t = still.matches ? 0 : performance.now() / 1000;
    brush.g.clearRect(0, 0, W, H);
    bulbs.forEach(([x, y, col], i) => {
      if (Math.sin(t * 3 + i * 7) > 0.5) {
        brush.g.globalAlpha = 0.21;
        brush.e(col, x, y, 4);
        brush.g.globalAlpha = 1;
        brush.r("#fffbd7", x - 1, y, 3);
        brush.r("#fffbd7", x, y - 1, 1, 3);
      }
    });
    flakes.forEach(([x, y, v], i) => {
      let a = x + Math.sin(t * 0.69 + i) * 4,
        b = (y + t * v) % H;
      if (i % 10 === 0) {
        brush.r("#ffffff", a - 1, b, 3);
        brush.r("#ffffff", a, b - 1, 1, 3);
      } else brush.r("#ffffffbc", a, b, v > 9 ? 2 : 1, v > 9 ? 2 : 1);
    });
  }
  drift();
  if (!still.matches) winterTimer = setInterval(drift, 85);
}

// Keep the paw position fixed while making room for the top of the hat.
function santaHat(body, id, pose, wag) {
  const held = pose === "held",
    moving = pose === "walk" || pose === "climb",
    lying = pose === "nap";
  const extra = held || moving || lying ? 0 : 15;
  const dressed = canvas(body.width, body.height + extra),
    { g, r, p, e } = pen(dressed);
  g.drawImage(body, 0, extra);
  const x = held ? 53 : pose === "walk" ? 29 : pose === "climb" ? 39 : 44;
  const y = held ? 21 : moving ? 19 : lying ? 35 : pose === "boo" ? 36 : 40;
  g.translate(x, y);
  g.scale(id % 2 ? -1 : 1, held || moving ? 0.51 : 0.97);
  const red = id % 4 === 3 ? "#217758" : "#c92442",
    light = id % 4 === 3 ? "#41a97c" : "#fb4845";
  const tip = Math.min(2, Math.max(-2, wag));
  p(
    ink,
    -24,
    -3,
    -20,
    -20,
    -12,
    -30,
    0,
    -36,
    14,
    -35,
    23,
    -28,
    31,
    -14 + tip,
    22,
    -11 + tip,
    14,
    -18,
    22,
    -4,
  );
  p(
    red,
    -22,
    -3,
    -18,
    -19,
    -11,
    -28,
    0,
    -34,
    13,
    -33,
    21,
    -27,
    29,
    -15 + tip,
    23,
    -13 + tip,
    11,
    -22,
    20,
    -3,
  );
  p(light, -21, -7, -17, -19, -9, -28, 1, -33, 13, -32, 18, -27, 6, -27, 9, -14, -10, -8);
  r("#ffb6a1", -12, -23, 4, 3);
  r("#fff4c8", -8, -26, 3, 2);
  for (let n = -20; n <= 20; n += 5) e(ink, n, -6 + Math.round((n * n) / 120), 6, 6);
  for (let n = -20; n <= 20; n += 5) {
    const top = -6 + Math.round((n * n) / 120);
    e("#ffd6bc", n, top, 5, 5);
    e("#fffbec", n, top - 1, 5, 4);
  }
  e(ink, 28, -12 + tip, 8);
  e("#ffd6bc", 28, -12 + tip, 6);
  e("#fffaf0", 27, -14 + tip, 6, 5);
  if (id % 2) {
    p("#14554d", -14, -5, -26, -12, -18, -13, -14, -16, -12, -9, -6, -13, -4, -7);
    e("#d52644", -16, -7, 3);
    e("#ee3740", -11, -5, 3);
    r("#fffde1", -17, -9, 2, 2);
  }
  return dressed;
}
function holidayLabel() {
  const button = $("#unwrap");
  if (season === "newyear") {
    button.innerHTML = art("envelope") + "<span>" + L("お年玉をひらく", "Open a gift") + "</span>";
    button.title = button.textContent;
    button.setAttribute("aria-label", button.title);
    return;
  }
  button.innerHTML =
    art("present") + "<span>" + L("メリークリスマス！", "Merry Christmas!") + "</span>";
  button.title = L("プレゼントを開ける", "Open a present");
  button.setAttribute("aria-label", button.title);
}
function openPresent() {
  diaryEvent("present");
  const [pose, reply] = [
    ["gift", L("メリークリスまシャー！ 笹で包んだよ。", "Merry Hissmas! I wrapped it in bamboo.")],
    ["sweet", L("ケーキ、ひとくちだけ……もうひとくち。", "Just one bite of cake… and one more.")],
    ["leaf", L("笹だ！ サンタさん、わかってるね。", "Bamboo! Santa knows us so well.")],
  ][presentNumber++ % 3];
  showPose("snack-" + pose, 3100);
  playCall(pose === "gift" ? "lift" : "pet", "holiday");
  state.love = 10;
  if (pose !== "gift") state.food = 10;
  readings();
  save();
  notify(reply);
  pets.forEach((a) => burst(a.x, a.y, "heart"));
}
function winterScenePatrol(scene) {
  const { r, e, p } = pen(scene);
  r("#4666a0", 0, 0, 400, 206);
  for (let i = 0; i < 42; i++) r("#fff7c6", (i * 53) % 400, 3 + ((i * 17) % 58), 2, 2);
  for (let i = 0; i < 21; i++) {
    let x = i * 21,
      y = 75 + Math.round(Math.sin(i) * 12);
    p("#193f55", x - 21, y, x, y - 44, x + 21, y);
    p("#e5f8ff", x - 11, y - 22, x, y - 45, x + 11, y - 22, x, y - 27);
    e("#bad1ee", x, 82, 29, 17);
  }
  r("#dcefff", 0, 76, 400, 130);
  for (let i = 0; i < 105; i++) r("#ffffff", (i * 97) % 399, 77 + ((i * 23) % 130), 5);
}
