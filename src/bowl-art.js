function bowlStory() {
  return [
    L("レッサーパンダたちが考案した遊びです。", "The red pandas invented this game."),
    L("全員、本人の意思で参加しています。", "Every panda volunteered to play!"),
  ];
}
function bowlSoloLines(pose) {
  if (pose === "cheer") return [L("ぼくの勝ち！", "I win!")];
  const wait = L("あれ、", "Wait…");
  return pose === "notice" ? [wait] : [wait, L("ぼくのリンゴは？", "where’s my apple?")];
}
// Paint a single perspective lane. The artwork behind the rack is cached.
function bowlPainter(screen) {
  const WIDTH = 640,
    HEIGHT = 820,
    ratio = screen.width / WIDTH;
  const back = canvas(screen.width, screen.height);
  let g;
  function use(c) {
    g = c.getContext("2d");
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.lineJoin = g.lineCap = "round";
  }
  const tau = 2 * Math.PI;
  function project(x, y, z = 0) {
    let k = 1 / (1 + 0.022 * y);
    return [320 + 72 * x * k, 746 - 50.5 * y * k - z * 65 * k, k];
  }
  function linear(x, y, u, v, ...stops) {
    const gr = g.createLinearGradient(x, y, u, v);
    stops.forEach((s, i) => gr.addColorStop(i / (stops.length - 1), s));
    return gr;
  }
  function paint(fill, line, width = 1) {
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = width;
      g.stroke();
    }
  }
  function poly(points, fill, line, w = 1) {
    g.beginPath();
    points.forEach(([x, y], j) => {
      if (!j) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    if (fill) g.closePath();
    paint(fill, line, w);
  }
  function oval(x, y, w, h, fill, edge, n = 1, tilt = 0) {
    g.beginPath();
    g.ellipse(x, y, w, h, tilt, 0, tau);
    paint(fill, edge, n);
  }
  function box(x, y, w, h, r, c, edge, n) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    paint(c, edge, n);
  }
  function text(t, x, y, size, c, edge = "", font = "dot, sans-serif", line = 5) {
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold " + size + "px " + font;
    if (edge) {
      g.strokeStyle = edge;
      g.lineWidth = line;
      g.strokeText(t, x, y);
    }
    g.fillStyle = c;
    g.fillText(t, x, y);
  }
  function star(x, y, r, c, twist = 0) {
    poly(
      Array.from({ length: 8 }, (_, i) => {
        const a = (i * tau) / 8 + twist,
          k = r * (i % 2 ? 0.33 : 1);
        return [x + Math.sin(a) * k, y + Math.cos(a) * k];
      }),
      c,
    );
  }
  function board(x1, y1, x2, y2, fill) {
    poly([project(x1, y1), project(x1, y2), project(x2, y2), project(x2, y1)], fill);
  }
  function run(x1, y1, x2, y2, c, w) {
    poly([project(x1, y1), project(x2, y2)], null, c, w);
  }
  function alley() {
    box(0, 0, 640, 820, 0, linear(0, 0, 0, 460, "#140e38", "#43245d", "#663476", "#162544"));
    for (let i = 0; i < 40; i++) {
      box(16 * i, 0, 7, 820, 0, i % 2 ? "#ffb5d20e" : "#060f2a25");
    }
    for (let side of [-1, 1]) {
      g.save();
      g.translate(320, 0);
      g.scale(side, 1);
      for (let i = 0; i < 3; i++) {
        const x = 247 + i * 29;
        poly(
          [
            [x, 397],
            [x + 12, 65],
            [x + 22, 0],
          ],
          null,
          "#11515b",
          14,
        );
        for (let j = 0; j < 7; j++) {
          const y = 28 + j * 49 + i * 11,
            u = x + 15 - y * 0.046;
          poly(
            [
              [u - 7, y],
              [u + 7, y],
            ],
            null,
            "#4ca489",
            4,
          );
          const d = (i + j) % 2 ? 1 : -1;
          poly(
            [
              [u, y],
              [u + d * 14, y - 26],
              [u + d * 48, y - 42],
              [u + d * 32, y - 21],
            ],
            i % 2 ? "#146d6c" : "#288776",
          );
        }
      }
      for (let i = 0; i < 3; i++) {
        poly(
          [
            [320, 300 + i * 42],
            [225, 98 + i * 18],
          ],
          null,
          ["#120f33", "#f67386", "#ffb973"][i],
          i ? 5 : 22,
        );
      }
      g.restore();
    }
    poly(
      [
        [67, 159],
        [69, 91],
        [571, 91],
        [573, 159],
      ],
      "#170e2d",
    );
    for (let i = 0; i < 52; i++) box(72 + 9.6 * i, 102, 4.5, 47, 1, "#372143");
    box(0, 99, 640, 6, 0, "#f98077");
    box(0, 106, 640, 3, 0, "#ffebb1");
    // Backlit vintage marquee, an apple at either end.
    box(67, 12, 506, 80, 24, "#8f3551", "#130f2f", 7);
    box(70, 10, 500, 76, 22, "#251938", "#f76884", 5);
    box(78, 18, 484, 60, 16, "#192442", "#ffd581", 3);
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++) oval(320 + d * (202 + j * 12), 48, 3.2, 3.2, "#fff8b0");
      g.save();
      g.translate(320 + d * 169, 46);
      g.rotate(0.22 * d);
      g.imageSmoothingEnabled = false;
      g.drawImage(icon("apple"), -26, -25, 52, 52);
      g.restore();
      star(320 + d * 141, 37, 9, "#ffdf55");
      star(320 + d * 131, 55, 5, "#baffdf");
    }
    text("APPLE BOWL", 320, 52, 37, "#e3546d", "#4c162c", "monospace", 6);
    text("APPLE BOWL", 320, 48, 37, "#fff0a4", "", "monospace");
    // Gutters, luminous rails and their reflections.
    for (let side of [-1, 1]) {
      board(side * 3.96, -2, side * 4.98, 16.5, "#161832");
      board(side * 4.17, -2, side * 4.52, 16.5, "#262453");
      board(side * 4.3, -2, side * 4.38, 16.5, "#635987");
      board(side * 4.58, -2, side * 4.98, 16.5, "#ff806d");
      board(side * 4.64, -2, side * 4.9, 16.5, "#5c2744");
      run(side * 4.78, -2, side * 4.78, 16.5, "#ffc665", 4);
      run(side * 4.05, -2, side * 4.05, 16.5, "#7fffe0", 4);
      for (let y = 2; y < 16.4; y += 0.62) {
        let [x, v, k] = project(side * 4.78, y);
        oval(x, v, 4 * k, 5 * k, "#fffbb0");
      }
    }
    board(
      -4,
      -2,
      4,
      16.5,
      linear(0, 105, 0, 810, "#a8494f", "#d8794b", "#fbb467", "#ffd58a", "#e78454"),
    );
    let seed = 848;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const plank = 0.4;
    for (let j = 0; j < 20; j++) {
      let x = -4 + j * plank,
        y = -2;
      while (y < 16.5) {
        const end = Math.min(16.5, y + 0.86 + rand() * 4.2);
        board(x, y, x + plank, end, rand() < 0.48 ? "#a72d3821" : "#fff4af34");
        run(x, end, x + plank, end, "#96393333", 1);
        for (let n = 0; n < 5; n++) {
          const u = x + 0.03 + rand() * 0.35;
          run(u, y, u, y + (end - y) * rand(), "#91301a12", 0.7 + rand() * 2);
        }
        y = end;
      }
      run(x, -2, x, 16.5, "#692c333b", 1.6);
    }
    for (let d of [-1, 1]) {
      board(d * 3.45, -2, d * 3.95, 16.5, "#ffeda937");
      board(d * 2.39, -2, d * 2.68, 16.5, "#fffff025");
      run(d * 3.89, -2, d * 3.89, 16, "#fffbb86b", 5);
    }
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.87,
        y = 6.0 - Math.abs(j) * 0.51;
      poly(
        [
          [x, y + 0.52],
          [x - 0.16, y - 0.06],
          [x, y + 0.06],
          [x + 0.16, y - 0.06],
        ].map((p) => project(...p)),
        "#9b3e42",
      );
      const [u, v, k] = project(x, 1.97);
      oval(u, v, 5 * k, 3.3 * k, "#a0483e");
    }
    board(-4, 0.3, 4, 0.44, "#bc4649");
    board(-4, 0.44, 4, 0.49, "#fff2a9");
  }
  // The skin turns away from the player as the apple travels up the lane.
  // Its stalk goes behind the fruit once per revolution.
  function apple(x, y, z, angle, share) {
    const [u, v, k] = project(x, y, z),
      roll = angle + 1.01,
      top = Math.sin(roll),
      face = Math.cos(roll);
    g.save();
    g.translate(u, v);
    g.scale(k * (1 - share), k * (1 - share));
    g.rotate(-0.075 + 0.09 * Math.sin(angle));
    const edge = "#7b2231";
    function leaf() {
      g.save();
      g.translate(-3 * Math.cos(angle), -35 * top);
      g.scale(1, top * (1.35 - 0.35 * Math.abs(top)));
      g.rotate(0.22 * Math.sin(2 * angle));
      g.beginPath();
      g.moveTo(0, 2);
      g.quadraticCurveTo(-5, -16, 8, -32);
      paint(null, "#502539", 8);
      g.beginPath();
      g.moveTo(0, 1);
      g.quadraticCurveTo(-3, -16, 9, -32);
      paint(null, "#ad6030", 3);
      g.beginPath();
      g.moveTo(4, -16);
      g.bezierCurveTo(12, -40, 38, -37, 49, -34);
      g.bezierCurveTo(42, -8, 17, -4, 4, -16);
      paint(linear(0, -36, 0, -8, "#d3f54f", "#75cd39", "#218c45"), "#315830", 3);
      g.beginPath();
      g.moveTo(5, -16);
      g.quadraticCurveTo(24, -27, 43, -32);
      paint(null, "#eeffa4", 2);
      g.restore();
    }
    if (face < 0) leaf();
    const grad = g.createRadialGradient(-19, -23, 3, -6, -6, 62);
    for (const [i, color] of [
      [0, "#ffbe76"],
      [0.33, "#ff5c3b"],
      [0.57, "#fa3038"],
      [0.88, "#b30d34"],
      [1, "#830b37"],
    ])
      grad.addColorStop(i, color);
    const topDip = Math.pow(Math.max(0, top), 3) * 11;
    g.beginPath();
    g.moveTo(0, -46 + topDip);
    g.bezierCurveTo(-35, -61, -66, -33, -52, 8);
    g.bezierCurveTo(-46, 31, -30, 58, -5, 45);
    g.quadraticCurveTo(0, 42, 7, 45);
    g.bezierCurveTo(36, 57, 52, 25, 55, 3);
    g.bezierCurveTo(62, -33, 37, -58, 0, -46 + topDip);
    g.closePath();
    paint(grad, edge, 3.5);
    g.save();
    g.clip();
    for (let i = 0; i < 36; i++) {
      const a = i * 2.4 + angle,
        lat = Math.cos(i * 4.84) * 0.86;
      if (Math.cos(a) <= 0) continue;
      const xx = lat * 55,
        yy = -Math.sqrt(1 - lat * lat) * 48 * Math.sin(a);
      oval(xx, yy, 1.35, 0.45 + 1.2 * Math.cos(a), "#ffde7199");
    }
    g.beginPath();
    g.moveTo(48, -5);
    g.bezierCurveTo(49, 18, 32, 46, 16, 42);
    paint(null, "#ff9360a0", 4);
    if (face >= 0) oval(0, -32 * top, 12, 4 + 3 * face, "#911c2699");
    g.restore();
    if (face >= 0) leaf();
    oval(-29, -28, 14, 6.4, "#fff6d8", null, 0, -0.68);
    oval(-40, -14, 3.1, 4.4, "#fffaf1");
    star(29, -21, 6.5, "#ffefab", 0.27);
    g.restore();
  }
  function invitation() {
    const lines = bowlStory();
    box(44, 419, 552, 104, 19, "#a64e4259");
    box(44, 412, 552, 104, 19, "#fff8e7", "#8c383a", 4);
    box(52, 420, 536, 88, 13, null, "#ffc184", 2);
    text(lines[0], 320, 444, 24, "#58303c");
    text(lines[1], 320, 483, 24, "#ab3140");
  }
  // Leave the whole upper deck visible during the picnic, including any
  // remaining pandas who will take part in a second roll.
  function picnicMat(s) {
    const progress = reduced.matches ? 1 : clamp((s.clock - s.ball.arrive - 0.15) / 0.35, 0, 1);
    if (!progress) return;
    g.save();
    g.globalAlpha = progress;
    g.translate(0, 24 * (1 - progress));
    const w = Math.min(568, Math.max(244, Math.min(5, s.picnic.length) * 118 + 30)),
      x = 320 - w * 0.5;
    box(x, 551, w, 218, 20, "#7b352f66");
    box(x, 543, w, 218, 20, "#fff3d1", "#853341", 4);
    g.save();
    g.beginPath();
    g.roundRect(x + 4, 547, w - 8, 210, 16);
    g.clip();
    for (let col = 0; col < 14; col++) box(x + col * 44, 544, 22, 216, 0, "#f3515566");
    for (let row = 0; row < 5; row++) box(x, 544 + row * 44, w, 22, 0, "#f3515566");
    g.restore();
    g.setLineDash([7, 5]);
    box(x + 9, 552, w - 18, 200, 12, null, "#fff9dd", 2.7);
    g.setLineDash([]);
    g.restore();
  }
  function picnicGuest(p, s, t) {
    const age = s.clock - p.start;
    const start = project(p.x, p.y);
    const two = s.picnic.length > 5;
    const endX = 320 + p.column * (two ? 109 : Math.min(137, 538 / s.picnic.length));
    const endY = two ? 644 + p.row * 100 : 716;
    const landingSize = two ? 1.035 : Math.min(1.43, 525 / (105 * s.picnic.length));
    const f = reduced.matches ? Number(age >= 0) : clamp(age / bowlTumble, 0, 1);
    const blend = f * f * (3 - 2 * f),
      dir = endX < 320 ? -1 : 1;
    const arc = 4 * f * (1 - f);
    const x = start[0] + (endX - start[0]) * blend + dir * arc * 24;
    const floor = start[1] + (endY - start[1]) * blend;
    const hop = reduced.matches
      ? 0
      : age < 0
        ? 13 * Math.sin(Math.PI * clamp(1 + age / bowlReach, 0, 1))
        : arc * 85;
    const size = 1.115 * start[2] * (1 - blend) + landingSize * blend;
    const chew = Math.max(0, age - bowlTumble);
    const beat = reduced.matches ? 0.55 : (chew * 1.87 + p.id * 0.15) % 1;
    const eating = f >= 1;
    const posing = age < 0 && !reduced.matches;
    const pose = posing
      ? "cheer"
      : !eating || chew < 0.12
        ? "snack-picnic"
        : beat < 0.42
          ? "snack-bite"
          : "snack-munch";
    const bite = eating && chew > 0.12 && !reduced.matches;
    const sprite = panda(
      p.id,
      pose,
      false,
      reduced.matches ? 0 : Math.round(2 * Math.sin(t * 6 + p.id)),
      "meadow",
    );
    const bob = bite ? 3 * Math.sin(beat * tau) : 0;
    oval(x, floor, 41 * size, 10 * size, "#60253742");
    g.save();
    g.translate(x, floor - hop - 42 * size + bob);
    // Tuck into a single somersault, landing upright with both paws on the apple.
    g.rotate(dir * tau * blend + (bite ? 0.046 * Math.sin(beat * tau) : 0));
    g.scale(size * (p.id % 2 ? -1 : 1), size);
    g.imageSmoothingEnabled = false;
    g.drawImage(sprite, posing ? -62 : -44, 46 - sprite.height);
    g.restore();
    if (!posing && !reduced.matches && !eating) {
      g.save();
      g.globalAlpha = arc;
      for (let i = 0; i < 3; i++) {
        const side = i % 2 ? 1 : -1;
        star(
          x + side * (46 + i * 6),
          floor - hop - 48 - i * 22,
          8 + 3 * Math.sin(f * 7 + i),
          "#fff7a2",
          f * 5,
        );
      }
      g.restore();
    }
    if (bite) {
      if (beat > 0.38 && beat < 0.7) {
        const scatter = (beat - 0.38) / 0.32;
        for (let side of [-1, 1]) {
          oval(
            x + side * (12 + 16 * scatter) * size,
            floor - (27 + 6 * Math.sin(4 * scatter)) * size,
            2.6 * size,
            2.35 * size,
            "#fff1aa",
            "#a35427",
            1,
          );
        }
      }
      const heart = (chew * 0.98 + p.id * 0.3) % 1;
      g.save();
      g.globalAlpha = Math.sin(Math.PI * heart);
      g.translate(x + (p.id % 2 ? 1 : -1) * 42 * size, floor - (65 + 21 * heart) * size);
      g.scale(size, size);
      pixelHeart(
        (c, u, v, w, h) => {
          g.fillStyle = c;
          g.fillRect(u, v, w, h);
        },
        -8,
        -7,
        2,
        "#ff4972",
      );
      g.restore();
    }
  }
  function aim(s) {
    const front = Math.min(...s.rack.map((p) => p.y));
    const limit = Math.min(front, (bowlWidth * headPin) / Math.abs(s.aim));
    const color = limit < front ? "#b3444b" : "#253050";
    for (let i = 0.15; i < limit - 0.34; i += 0.62) {
      const [x, y, k] = project((s.aim * i) / headPin, i);
      oval(x, y, 5.7 * k, 4.8 * k, color, "#fff5bc", 2);
    }
    const [x, y, k] = project((s.aim * limit) / headPin, limit);
    oval(x, y, 23 * k, 8 * k, null, "#fff5cd", 4);
    oval(x, y, 19 * k, 6 * k, null, color, 3);
    if (s.dragging) {
      box(205, 761, 230, 14, 7, "#422548");
      box(208, 764, 224 * s.power, 8, 4, "#a8ffac");
    }
  }
  function soloBubble(pose, x, y, k) {
    // Keep the question clear of the ears, even from the middle of the lane.
    const lines = bowlSoloLines(pose);
    const question = pose === "droop",
      dir = x < 320 ? 1 : -1;
    const w = question ? 120 : 109,
      h = question ? 48 : 34,
      r = 19;
    const bx = clamp(x + dir * (w + 81), w + 9, 640 - w - 9);
    const by = y - (question ? 62 : 70) * k;
    const fill = question ? "#f1faff" : "#fffbe4",
      outline = question ? "#37345b" : "#682946";
    g.save();
    g.translate(bx, by);
    g.scale(dir, 1);
    g.beginPath();
    g.moveTo(-w, -11);
    g.lineTo(-w, -h + r);
    g.arcTo(-w, -h, -w + r, -h, r);
    g.lineTo(w - r, -h);
    g.arcTo(w, -h, w, -h + r, r);
    g.lineTo(w, h - r);
    g.arcTo(w, h, w - r, h, r);
    g.lineTo(-w + r, h);
    g.arcTo(-w, h, -w, h - r, r);
    g.lineTo(-w, 12);
    g.lineTo(-w - 15, 9);
    g.closePath();
    paint(fill, outline, 5);
    g.restore();
    lines.forEach((line, i) => {
      const size = question ? 28 : 30;
      g.font = "bold " + size + "px dot, sans-serif";
      const fit = Math.min(1, (w * 2 - 20) / g.measureText(line).width);
      text(line, bx, by + (i - (lines.length - 1) / 2) * 36, size * fit, outline);
    });
  }
  function bear(p, s, t) {
    const solo = !p.down ? bowlSoloPose(s) : "";
    const applaud = s.mode === "result" && s.result === "gutter" && !solo;
    const celebrate = s.mode === "result" && !p.down && (solo ? solo === "cheer" : !applaud);
    const up = s.mode === "rolling" && s.guarded && !p.down && s.ball.y > 4 + 0.09 * p.id;
    const pose = solo || (celebrate ? "cheer" : applaud ? "love" : up ? "boo" : "sit");
    const notice = pose === "notice",
      droop = pose === "droop";
    const still = reduced.matches;
    const lowering = still
      ? 1
      : clamp((s.elapsed - bowlNotice - 0.08) / (bowlDroop - bowlNotice), 0, 1);
    const wag = notice
      ? Math.round(lowering * 4)
      : still || droop
        ? 0
        : Math.round(1.5 * Math.sin(t * 3 + p.id));
    const blink = droop
      ? !still && s.elapsed > 2.42 && s.elapsed < 2.56
      : !solo && (t + p.id * 1.71) % 5 < 0.16;
    const sprite = panda(p.id, pose, blink && !celebrate, wag, "meadow");
    const [x, y, k] = project(p.x, p.y);
    const scale = k * 1.115 * (droop ? 1.2 : notice ? 1 + 0.2 * lowering : 1);
    const wiggle = applaud && !reduced.matches ? Math.sin(s.elapsed * 13 + p.id * 0.35) : 0;
    // Stagger the little victory jumps, leaving the feet planted between hops.
    const phase = (s.elapsed + (solo ? 0 : p.id * 0.105)) % 0.53;
    const step = Math.min(1, phase / 0.36);
    const bob = reduced.matches
      ? 0
      : celebrate
        ? 4 * step * (1 - step) * Math.min(solo ? 33 : 19, Math.max(13, y - 121 * scale - 86))
        : Math.abs(wiggle) * 9;
    g.save();
    g.translate(x, y - bob);
    if (celebrate && !reduced.matches) g.rotate(0.095 * Math.sin(11 * t + p.id));
    if (droop && !still) {
      const f = clamp((s.elapsed - bowlDroop) / 0.32, 0, 1);
      // Settle onto the haunches, then breathe with the paws open.
      const sigh = 0.095 * Math.sin(Math.PI * f) + 0.02 * Math.sin(4 * (s.elapsed - bowlDroop));
      g.scale(1 + sigh * 0.4, 1 - sigh);
    }
    g.scale(scale * (p.id % 2 ? -1 : 1), scale);
    g.imageSmoothingEnabled = false;
    g.drawImage(sprite, celebrate || notice ? -62 : -44, 4 - sprite.height);
    if (applaud && !celebrate) {
      for (let side of [-1, 1]) {
        let x = side * (9 + (7 * (1 + wiggle)) / 2);
        oval(x, -22, 9, 10, "#4c2530");
        oval(x, -22, 4, 4, "#fba7a2");
        if (wiggle < -0.54)
          poly(
            [
              [side * 13, -35],
              [side * 19, -42],
            ],
            null,
            "#fff3a2",
            4,
          );
      }
    }
    g.restore();
    if (celebrate) {
      for (const d of [-1, 1]) {
        const h = reduced.matches ? 0.35 : (s.elapsed * 1.6 + p.id * 0.17 + (d > 0 ? 0.4 : 0)) % 1;
        g.save();
        g.globalAlpha = reduced.matches ? 1 : Math.sin(Math.PI * h);
        g.translate(x + d * (72 + 8 * h) * k, y - bob - (71 + 42 * h) * k);
        g.scale(k, k);
        pixelHeart(
          (color, u, v, w, h) => {
            g.fillStyle = color;
            g.fillRect(u, v, w, h);
          },
          -12,
          -10,
          3,
        );
        g.restore();
      }
    }
    if (solo) {
      if (droop) {
        const side = x < 320 ? -1 : 1;
        const fall = still ? 1 : clamp((s.elapsed - bowlDroop) / 0.32, 0, 1);
        // A little blue cloud of pixel lines replaces the floating hearts.
        for (let i = 0; i < 3; i++) {
          const u = x + side * (37 + i * 8) * scale,
            v = y - (106 - i * 5 - 10 * fall) * scale;
          const len = (21 - 4 * i) * fall;
          if (len > 1) box(u - 3, v, 6, len, 3, "#84ddff", "#38345a", 2.6);
        }
      }
      soloBubble(solo, x, y, k);
    }
  }
  function banner(s) {
    const done = s.mode === "done",
      key = done ? "done" : s.result;
    const [title, sub, color] = {
      strike: [
        L("ストライク！", "STRIKE!"),
        L("１０匹そろって、いただきます！", "Ten pandas, one picnic!"),
        "#ffe66e",
      ],
      spare: [
        L("スペア！", "SPARE!"),
        L("最後の子も、おやつに合流。", "Everyone gets a bite!"),
        "#93ffe0",
      ],
      gutter: [
        L("ガター！", "GUTTER!"),
        L("リンゴ、いい音！　拍手！", "Nice rumble! Paws together!"),
        "#ffb9bd",
      ],
      hit: [
        L(s.last + "匹 ころん！", s.last + (s.last === 1 ? " panda rolled!" : " pandas rolled!")),
        bowlSoloPose(s) === "droop"
          ? L("おやつ組 " + s.last + "匹　しょんぼり 1匹", s.last + " snacking, 1 pouting!")
          : L(
              "おやつ組 " + s.last + "匹　万歳組 " + (s.rack.length - s.last) + "匹",
              s.last + " snacking, " + (s.rack.length - s.last) + " cheering!",
            ),
        "#ffe992",
      ],
      miss: [
        L("すりぬけた！", "MISSED!"),
        L("リンゴ〜！　こっちだよ〜！", "Over here, apple!"),
        "#ffbdcd",
      ],
      done: [
        bowlTotal(s.frames) + L(" 点！", " pts!"),
        s.record
          ? L("自己ベスト！　日記に書いたよ。", "New best! It’s in the diary.")
          : L("１０フレーム、おつかれさま！", "Ten frames! Time for a nap."),
        "#ffe28b",
      ],
    }[key];
    g.save();
    const jump = reduced.matches || done ? 0 : Math.max(0, 1 - s.elapsed * 5);
    g.translate(320, 452 + 10 * jump);
    box(-233, -71, 466, 148, 26, "#59243c75");
    box(-232, -78, 464, 148, 26, "#1e183bf5", color, 5);
    text(title, 0, -25, 52, color, "#732643");
    text(sub, 0, 32, 24, "#fff4dc");
    g.restore();
    if (!reduced.matches && ["strike", "spare", "done"].includes(key)) {
      for (let i = 0; i < 42; i++) {
        const x = ((i * 157 + s.elapsed * 16) % 632) + 4,
          y = (i * 67 + s.elapsed * (113 + i * 3)) % 778;
        if (y > 368 && x > 48 && x < 592) continue;
        star(
          x,
          y,
          5 + (i % 7),
          ["#fff8d5", "#ff6574", "#47fcd2", "#ffd633"][i % 4],
          0.3 * i + s.elapsed * 2,
        );
      }
    }
  }
  use(back);
  alley();
  return (s, t) => {
    use(screen);
    g.drawImage(back, 0, 0, WIDTH, HEIGHT);
    if (s.mode === "aim") aim(s);
    const guests = s.picnic.filter((p) => s.clock >= p.start - (reduced.matches ? 0 : bowlReach));
    if (guests.length) picnicMat(s);
    const b = s.mode === "aim" ? { x: 0, y: 0, angle: 0 } : s.ball;
    const waiting = s.mode === "rolling" && s.clock >= b.arrive;
    const share = waiting ? clamp((s.clock - b.arrive - 0.15) / (bowlReach - 0.15), 0, 1) : 0;
    const list = [];
    for (const p of s.rack) {
      if (guests.some((visitor) => visitor.id === p.id)) continue;
      // Make room for a passing apple without moving a second-roll target.
      let bearAt = p;
      if (s.mode === "rolling" && !reduced.matches && Math.abs(p.y - b.y) < 2.75) {
        const dx = p.x - b.x;
        const step =
          clamp(1.73 - Math.abs(dx), 0, 0.54) * Math.cos(((p.y - b.y) * Math.PI) / 5.5) ** 2;
        bearAt = { ...p, x: p.x + Math.sign(dx) * step * (1 - share) };
      }
      const [x, y, k] = project(bearAt.x, bearAt.y);
      oval(x, y, 37 * k, 12 * k, "#85333444", "#ffe4a57a", 2);
      oval(x, y, 42 * k, 10 * k, "#67213e42");
      list.push([p.y, () => bear(bearAt, s, t)]);
    }
    if (b && b.y < 16 && share < 1 && ["aim", "rolling"].includes(s.mode)) {
      const [x, y, k] = project(b.x, b.y);
      const size = k * (1 - share);
      oval(x, y, 54 * size, 15 * size, "#5124414a");
      oval(x, y, 36 * size, 10 * size, "#51244166");
      list.push([
        b.y,
        () => {
          const drop = b.gutter ? clamp((Math.abs(b.x) - bowlWidth) / 0.24, 0, 1) : 0;
          apple(b.x, b.y, 0.74 - 0.36 * drop, b.angle, share);
          if (waiting && !reduced.matches) {
            const f = clamp((s.clock - b.arrive) / bowlReach, 0, 1);
            g.save();
            g.globalAlpha = Math.sin(Math.PI * f);
            for (const d of [-1, 1]) {
              const hx = x + d * (46 + 36 * f),
                hy = y - 32 - 47 * f;
              pixelHeart(
                (color, u, v, w, h) => {
                  g.fillStyle = color;
                  g.fillRect(u, v, w, h);
                },
                hx - 12,
                hy - 10,
                3,
                "#ff4972",
              );
            }
            g.restore();
          }
        },
      ]);
    }
    list.sort((a, b) => b[0] - a[0]).forEach((pair) => pair[1]());
    if (s.mode === "aim" && s.frames.length === 1 && !s.frames[0].length && s.autoAim) invitation();
    for (const visitor of guests) picnicGuest(visitor, s, t);
    if (["done", "result"].includes(s.mode)) banner(s);
    else if (s.mode === "rolling" && s.guarded && !waiting && s.ball.y < 6.65 && !s.ball.gutter) {
      text("SHA!", 164, 372, 39, "#fff7b5", "#662338", "monospace", 7);
      text(L("シャーッ！", "HISS!"), 482, 379, 34, "#fff7b5", "#662338");
    }
    const tip =
      s.mode === "aim"
        ? s.dragging
          ? Math.round(s.power * 100) + L("%　離してころがす！", "%  Release to roll!")
          : L("リンゴを上にスワイプ！", "Swipe the apple up!")
        : s.mode === "rolling"
          ? waiting
            ? L("いただきます！", "Time for a snack!")
            : s.guarded
              ? L("リンゴだ！", "An apple!")
              : L("そーっと、ころころ…", "Nice and easy…")
          : s.mode === "done"
            ? L("また遊んでね！", "Come play again!")
            : L("タップで次へ", "Tap to continue");
    box(112, 778, 416, 37, 17, "#321f3df0");
    text(tip, 320, 795, 24, "#fff1c9");
  };
}
