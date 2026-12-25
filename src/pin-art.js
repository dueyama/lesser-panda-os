// Perspective camera tilted towards the far end of the table. Bake the stationary
// solids and paintwork once, then composite the moving parts at the same scale.
function pinPainter(output) {
  const W = 640,
    H = 808,
    ratio = output.width / W,
    pi = Math.PI,
    tau = pi * 2;
  const back = canvas(output.width, output.height);
  let g;
  function layer(c) {
    g = c.getContext("2d");
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.lineJoin = g.lineCap = "round";
  }
  function project(x, y, z = 0) {
    const k = 1.02 / (1 - ((y - 408) * 0.53 + z * 0.848) / 1940);
    return [320 + (x - 250) * k, 382 + ((y - 408) * 0.848 - z * 0.53) * k, k];
  }
  function grad(x, y, u, v, ...colors) {
    const a = g.createLinearGradient(x, y, u, v);
    colors.forEach((c, i) => a.addColorStop(i / (colors.length - 1), c));
    return a;
  }
  function radial(x, y, r, ...colors) {
    const a = g.createRadialGradient(x, y, 0, x, y, r);
    colors.forEach((c, i) => a.addColorStop(i / (colors.length - 1), c));
    return a;
  }
  function oval(x, y, w, h, fill, edge, weight = 1, a = 0) {
    g.beginPath();
    g.ellipse(x, y, w, h, a, 0, tau);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (edge) {
      g.strokeStyle = edge;
      g.lineWidth = weight;
      g.stroke();
    }
  }
  function path(points, fill, stroke, width = 1) {
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    if (fill) {
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = width;
      g.stroke();
    }
  }
  function line(points, z, color, width) {
    path(
      points.map(([x, y]) => project(x, y, z)),
      null,
      color,
      width,
    );
  }
  function patch(points, z, fill, edge, w) {
    path(
      points.map(([x, y]) => project(x, y, z)),
      fill,
      edge,
      w,
    );
  }
  function ring(x, y, r, z, fill, edge, w = 1) {
    const [u, v, k] = project(x, y, z);
    oval(u, v, k * r, k * k * 0.835 * r, fill, edge, w * k);
  }
  function body(shape, base, high, side, top, edge, width = 1) {
    for (let h = base; h < high; h += 2) patch(shape, h, side, side, 2);
    patch(shape, high, top, edge, width);
  }
  function rail(points, w, high, colors) {
    line(
      points.map(([x, y]) => [x + 3, y + 5]),
      0,
      "#07122abe",
      w + 6,
    );
    for (let h = 0; h < high; h += 2) line(points, h, colors[0], w + 2);
    line(points, high, colors[1], w);
    line(points, high + 1, colors[2], w * 0.54);
    line(points, high + 4, colors[3], Math.max(1.5, w * 0.17));
  }
  function star(x, y, size, fill, n = 5) {
    path(
      Array.from({ length: n * 2 }, (_, i) => {
        const a = (i * pi) / n,
          r = size * (i % 2 ? 0.46 : 1);
        return [x + r * Math.sin(a), y - r * Math.cos(a)];
      }),
      fill,
    );
  }
  function label(str, x, y, sz, fill, stroke, face = "monospace") {
    g.font = "bold " + sz + "px " + face;
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (stroke) {
      g.lineWidth = sz * 0.15;
      g.strokeStyle = stroke;
      g.strokeText(str, x, y);
    }
    g.fillStyle = fill;
    g.fillText(str, x, y);
  }
  const gold = ["#653236", "#ba5d2a", "#ffbe50", "#fff0a1"];
  const neon = ["#122343", "#058786", "#34f7ce", "#ecffdd"];
  const steel = ["#1e1835", "#707097", "#c8e7f6", "#fff"];
  function bolt(x, y, z = 24, r = 4.5) {
    ring(x, y, r + 1, z, "#451f34");
    ring(x, y, r, z + 2, "#ffbe55");
    ring(x - 1, y - 1, r * 0.54, z + 4, "#fff6c7");
  }
  function scratch() {
    const wood = [
      [-6, -4],
      [506, -4],
      [510, 800],
      [-10, 800],
    ];
    g.fillStyle = grad(0, 0, 0, H, "#172545", "#10364b", "#141931");
    g.fillRect(0, 0, W, H);
    for (let i = -50; i < 80; i++)
      path(
        [
          [i * 18, 0],
          [i * 18 - 620, H],
        ],
        null,
        "#8fded30c",
        4,
      );
    body(wood, -32, 0, "#23142c", grad(0, 0, 0, H, "#522038", "#e05939", "#812938"), "#452135", 4);
    line(
      [
        [-10, 799],
        [510, 799],
      ],
      -16,
      "#c65936",
      7,
    );
    line(
      [
        [-10, 799],
        [510, 799],
      ],
      -9,
      "#feb54d",
      3,
    );
    // Painted field, decorative concentric bands and bamboo branches.
    const floor = [[12, 800], ...pinArch, [488, 800]];
    patch(floor, 0, grad(0, 40, 0, 800, "#12284d", "#15506a", "#127169", "#164e58", "#071936"));
    g.save();
    g.clip();
    const [cx, cy] = project(228, 397);
    for (let j = 0; j < 32; j++) {
      const a = (tau * j) / 32;
      path(
        [
          [cx, cy],
          [cx + 650 * Math.cos(a), cy + 650 * Math.sin(a)],
          [cx + 650 * Math.cos(a + 0.083), cy + 650 * Math.sin(a + 0.083)],
        ],
        "#aff5b307",
      );
    }
    for (let r of [125, 130, 169, 173, 210, 232, 280, 284, 324])
      ring(228, 375, r, 0, null, "#82f8ce32", r === 169 ? 5 : 1.5);
    for (let side of [1, -1]) {
      for (let j = 0; j < 3; j++) {
        const base = 228 + side * (217 - 19 * j);
        const lean = -side * (0.014 + 0.022 * j);
        for (let y = 124; y < 663; y += 62) {
          let x = base + (y - 125) * lean;
          line(
            [
              [x, y],
              [x + 60 * lean, y + 58],
            ],
            0,
            "#04283e75",
            11,
          );
          line(
            [
              [x - 3, y],
              [x - 3 + 60 * lean, y + 58],
            ],
            0,
            "#62dfa342",
            3,
          );
          if ((j + y / 62) % 2 === 0) {
            for (let d of [1, -1])
              patch(
                [
                  [x, y],
                  [x - 18 * side, y - 20 * d],
                  [x - 53 * side, y - 30 * d],
                  [x - 28 * side, y - 8 * d],
                ],
                0,
                "#51d09a55",
              );
          }
        }
      }
      for (let j = 0; j < 7; j++) {
        const x = 228 + side * (78 + 8 * j),
          y = 438 + 17 * j;
        patch(
          [
            [x, y - 7],
            [x - side * 13, y + 11],
            [x, y + 4],
            [x + side * 10, y + 11],
          ],
          0,
          j % 2 ? "#fdcb534d" : "#fce2767d",
        );
      }
    }
    for (let i = 0; i < 122; i++) {
      let x = 26 + ((i * 139) % 398),
        y = 35 + ((i * 211) % 610);
      const [u, v] = project(x, y);
      if (i % 8 === 0) star(u, v, 6, "#ffedab99", 4);
      else oval(u, v, 1.5, 1.5, "#ffe69766");
    }
    for (let [x, y] of pinBumpers) {
      for (let r of [53, 57, 66, 69])
        ring(x, y, r, 0, null, r === 57 ? "#f5ab48" : "#8eecb9aa", r === 57 ? 3 : 1.5);
    }
    // Center medallion with paw print, surrounded by the three target lamps.
    for (const [r, c, w] of [
      [80, "#f5cc783d", 2],
      [75, "#ffd47866", 4],
      [60, "#ffe5973b", 1],
    ])
      ring(228, 534, r, 0, null, c, w);
    ring(228, 534, 57, 0, "#0d22385c");
    oval(cx, project(228, 548)[1], 26, 17, "#92e5ab80");
    ring(228, 536, 17, 0, "#77bb96");
    for (const [x, y] of [
      [197, 520],
      [218, 505],
      [238, 505],
      [259, 520],
    ])
      ring(x, y, 9, 0, "#86d19fa3");
    for (const x of [141, 315])
      for (let j = 0; j < 5; j++) {
        const pt = project(x, 349 + j * 12);
        oval(pt[0], pt[1], 2, 2, "#feb960");
      }
    for (const s of pinSides) {
      const v = s.dir;
      patch(
        [
          [228 + v * 216, 558],
          [228 + v * 93, 700],
          [228 + v * 53, 753],
          [228 + v * 53, 817],
          [228 + v * 216, 817],
        ],
        0,
        grad(0, 555, 0, 790, "#6c2338", "#bf3d38", "#751e3c"),
      );
      line(
        [
          [228 + v * 216, 573],
          [228 + v * 60, 757],
          [228 + v * 60, 810],
        ],
        1,
        "#ffd06b",
        5,
      );
      for (let i = 0; i < 3; i++) {
        const [u, vv] = project(228 + v * (118 + 30 * i), 758 - i * 20);
        star(u, vv, 12, "#ffb454");
      }
    }
    patch(
      [
        [182, 772],
        [274, 772],
        [274, 820],
        [182, 820],
      ],
      0,
      "#070e20",
    );
    for (let x = 185; x < 275; x += 10)
      line(
        [
          [x, 778],
          [x, 799],
        ],
        1,
        "#251b34",
        3,
      );
    patch(
      [
        [444, 185],
        [490, 163],
        [490, 809],
        [444, 809],
      ],
      1,
      "#0b1631",
    );
    for (let y = 210; y < 645; y += 38)
      line(
        [
          [457, y + 10],
          [466, y],
          [475, y + 10],
        ],
        2,
        "#49d2ad",
        4,
      );
    g.restore();
    const boundary = [
      [-3, 794],
      [-3, 0],
      [503, 0],
      [503, 794],
    ];
    rail(boundary, 15, 24, gold);
    for (let x of [8, 492]) {
      for (let y of [18, 780]) bolt(x, y, 24, 6);
    }
    for (const x of [53, 447]) {
      const [u, v] = project(x, 57, 18);
      star(u, v, 19, "#ffd247");
      star(u, v, 10, "#fff9bf");
      for (let dx of [-22, 22]) star(u + dx, v - 18, 5, "#fff", 4);
    }
    for (const wall of pinEdges) rail(wall, 12, 19, wall === pinLane ? steel : gold);
    for (let i = 0; i < pinArch.length; i += 2) {
      const [x, y] = pinArch[i];
      ring(x, y, 3, 25, i % 4 ? "#fff6c8" : "#ff9163");
    }
    line(pinGate, 8, "#b5f4e790", 5);
    for (let side of pinSides) {
      const [p1, p2, p3] = side.sling;
      body(
        side.sling,
        0,
        12,
        "#6a263b",
        grad(0, 446, 0, 564, "#ffb74b", "#ed4646", "#922746"),
        "#862448",
        5,
      );
      rail(side.sling, 10, 17, neon);
      for (let a of [p1, p2, p3]) bolt(...a, 22);
      const mx = (p1[0] + p2[0] + p3[0]) / 3;
      const [u, v] = project(mx, 546, 16);
      star(u, v, 13, "#ffed95");
      for (let i = 0; i < 2; i++)
        line(
          [
            [228 + side.dir * (163 + 19 * i), 677],
            [228 + side.dir * (124 + 19 * i), 723],
          ],
          5,
          "#fff09e",
          5,
        );
    }
    for (const [x, y] of pinPosts) {
      ring(x + 4, y + 7, 22, 0, "#08182c9e");
      for (let z = 3; z <= 21; z += 2) ring(x, y, 20, z, "#95214a");
      ring(x, y, 20, 22, "#fa5149", "#ffd893", 3);
      ring(x, y, 14, 24, "#ee3936");
      const [u, v] = project(x, y, 26);
      oval(u - 6, v - 4, 4, 3, "#ffddaa");
      oval(u + 4, v - 13, 8, 4, "#94e65e", "#115344", 1, -0.42);
    }
  }
  function chrome(x, y, z, a = 0) {
    const [u, v, k] = project(x, y, z),
      r = pinRadius * k;
    oval(u, v, r + 1, r + 1, "#1c233b");
    oval(
      u,
      v,
      r,
      r,
      grad(
        u - r * 0.27,
        v - r,
        u + r * 0.19,
        v + r,
        "#fff",
        "#86cafa",
        "#eefaff",
        "#4d81ac",
        "#142a43",
        "#356373",
        "#fff",
      ),
    );
    oval(u - r * 0.31, v - r * 0.47, r * 0.34, r * 0.22, "#fff", null, 0, -0.5);
    oval(u + r * 0.48, v + r * 0.24, r * 0.15, r * 0.12, "#ffd464");
    oval(u + Math.cos(a) * r * 0.55, v + Math.sin(a) * r * 0.58, 1.45, 1.45, "#def6ffb5");
  }
  function drawBat(i, u) {
    const [a, b] = pinBat(i, u),
      [x, y] = a;
    const [px, py, k] = project(x, y, 15),
      [tx, ty] = project(...b, 15);
    const len = Math.hypot(tx - px, ty - py),
      angle = Math.atan2(ty - py, tx - px);
    g.save();
    g.translate(px, py);
    g.rotate(angle);
    function shape(shift) {
      g.beginPath();
      g.arc(0, shift, 16 * k, pi * 0.5, pi * 1.5);
      g.arc(len, shift, 11 * k, -pi * 0.5, pi * 0.5);
      g.closePath();
    }
    shape((i ? -1 : 1) * 8);
    g.fillStyle = "#31172e";
    g.fill();
    shape(0);
    g.strokeStyle = "#361b38";
    g.lineWidth = 6;
    g.stroke();
    g.fillStyle = "#f47426";
    g.fill();
    g.save();
    g.clip();
    for (let j = 0; j < 4; j++) {
      const x = len * (0.18 + j * 0.24);
      path(
        [
          [x, -23],
          [x + 15, -23],
          [x + 7, 0],
          [x + 15, 24],
          [x, 24],
          [x - 9, 0],
        ],
        "#ffe6ac",
      );
    }
    g.fillStyle = grad(0, i ? 17 : -17, 0, i ? -17 : 17, "#fff9", "#fff0", "#ae2e116b");
    g.fillRect(-24, -26, len + 52, 52);
    g.restore();
    shape(0);
    g.strokeStyle = "#ffe390";
    g.lineWidth = 3;
    g.stroke();
    g.restore();
    bolt(...a, 23, 8);
  }
  // Small sculpted panda pop-ups on lacquered drums. Draw the curved
  // parts in depth order, with highlights offset towards the upper left.
  function pandaDrum(x, y, lit, up, blink) {
    const [u, v, k] = project(x, y, 0),
      dark = "#391b2a";
    const bulb = lit ? "#99ff8d" : "#ffcc54";
    ring(x + 6, y + 6, 47, 0, "#07142fbc");
    for (let [z, color] of [
      [1, "#181433"],
      [8, "#9e3035"],
      [15, "#fa6538"],
      [20, "#a12a3e"],
      [25, "#531e40"],
    ])
      ring(x, y, 45, z, color);
    ring(x, y, 44, 26, lit ? "#18a983" : "#d93543", bulb, 4);
    ring(x, y, 36, 28, "#421639", "#ffe3a9", 2);
    for (let j = 0; j < 8; j++) {
      const t = (j * tau) / 8;
      ring(x + 40 * Math.cos(t), y + 40 * Math.sin(t), 2.1, 29, lit ? "#f9ffcf" : "#fff985");
    }
    const center = project(x, y, 34 + up * 32);
    g.save();
    g.translate(center[0], center[1] - 6 - up * 8);
    g.scale(k, k);
    function piece(x, y, w, h, light, shadow, tilt = 0, edge = dark, border = 1.8) {
      oval(
        x,
        y,
        w,
        h,
        radial(x - w * 0.32, y - h * 0.48, Math.max(w, h) * 1.47, light, shadow),
        edge,
        border,
        tilt,
      );
    }
    const fur = (...args) => piece(...args, "#ffa641", "#d1371b");
    if (up) {
      piece(0, 30, 19, 21, "#562d35", "#210f25");
      for (let d of [-1, 1]) {
        piece(32 * d, 10, 8, 23, "#4c2530", "#1e0d1e", d * 0.43);
        piece(39 * d, -8, 9, 11, "#56333d", "#271526");
        oval(39 * d, -8, 4, 4, "#ef9486");
      }
    }
    for (let d of [-1, 1]) {
      piece(23 * d, -19, 11, 14, "#fff6da", "#ec8a54", d * 0.56);
      oval(23 * d, -19, 6, 8, "#662d35", null, 0, d * 0.56);
    }
    fur(0, 0, 34, 26);
    piece(0, 11, 30, 15, "#fff7dc", "#ffbf7b", 0, null);
    for (let d of [-1, 1]) {
      piece(14 * d, 4, 7, 11, "#ea6420", "#a42b15", -d * 0.6, null);
      oval(13 * d, -9, 7, 3.8, "#fff9e9", null, 0, d * (up ? -0.45 : 0.28));
      if (blink && !up)
        path(
          [
            [16 * d, 3],
            [12 * d, 1],
            [9 * d, 3],
          ],
          null,
          dark,
          3,
        );
      else {
        oval(12 * d, 2, 4.6, 6, "#2b1625");
        oval(12 * d - 1, 0, 1.65, 2, "white");
      }
      oval(20 * d, 10, 4, 2.6, "#ff8473");
    }
    oval(0, 11, 10, 7, "#fff7e8");
    oval(0, 8, 5, 3.3, dark);
    if (up) {
      oval(0, 16, 5, 4, dark);
      oval(0, 18, 3, 1.6, "#fc888a");
    } else
      path(
        [
          [-5, 14],
          [-2, 15.5],
          [0, 13],
          [2, 15.5],
          [5, 14],
        ],
        null,
        dark,
        1.55,
      );
    if (!up) for (const d of [-1, 1]) piece(d * 22, 22, 8, 6, "#764048", "#271324");
    g.restore();
  }
  layer(back);
  scratch();

  const models = [];
  for (const [i, [x, y]] of pinBumpers.entries()) {
    models.push(
      [0, 1, 2, 3, 4, 5].map((stage) => {
        const sprite = canvas(160 * ratio, 176 * ratio);
        layer(sprite);
        const [u, v] = project(x, y);
        g.translate(80 - Math.round(u), 118 - Math.round(v));
        pandaDrum(x, y, stage >= 2, Math.max(0, stage - 3) / 2, stage % 2 === 1);
        return sprite;
      }),
    );
  }
  function paint(s, now) {
    layer(output);
    g.drawImage(back, 0, 0, W, H);
    for (let j = 0; j < 3; j++) {
      const [x, y] = pinSwitches[j],
        [u, v] = project(x, y, 3);
      const on = s.switches[j] <= s.time;
      ring(x, y, 17, 1, "#13203d", on ? "#fad779" : "#256473", 2);
      star(u, v, 12, on ? "#ffe987" : "#356171");
    }
    for (let [i, [x, y]] of pinBumpers.entries()) {
      const [u, v] = project(x, y);
      const lit = !!(s.lit & (1 << i)),
        t = s.flashes[i] - s.time;
      const up = t > 0 ? Math.min(1, t * 12, (0.65 - t) * 18) : 0;
      const blink = !reduced.matches && (now + i * 1.41) % 4 < 0.16;
      const sprite = models[i][t > 0 ? (up > 0.45 ? 5 : 4) : Number(lit) * 2 + Number(blink)];
      g.drawImage(sprite, Math.round(u) - 80, Math.round(v) - 118, 160, 176);
      const [tx, ty] = project(x, y + 53, 0);
      oval(tx, ty, 12, 12, lit ? "#ffdf72" : "#0d273b", "#ffc357", 2);
      label("SHA"[i], tx, ty, 18, lit ? "#78343c" : "#ffed97");
      const [lx, ly] = project(166 + i * 62, 389, 2);
      if (lit) oval(lx, ly, 42, 42, radial(lx, ly, 42, "#ebff80a8", "#b6ff6000"));
      ring(166 + i * 62, 389, 27, 0, lit ? "#ffe166" : "#0b3949", lit ? "#fffec4" : "#64debb", 3);
      label("SHA"[i], lx, ly + 1, 35, lit ? "#85382a" : "#abffe3");
    }
    const [mx, my] = project(228, 442);
    label("MULTIBALL", mx, my, 20, s.balls.length > 1 ? "#ffdd52" : "#c0f8d7", "#143945");
    for (let i = 0; i < 2; i++) {
      if (s.kicks[i] > s.time) line(pinSides[i].sling, 24, "#ffffb9", 9);
      drawBat(i, s.move[i]);
    }
    const plunger = 706 + s.charge * 59;
    let spring = [];
    for (let i = 0; i < 21; i++)
      spring.push([466 + (i % 2 ? -9 : 9), plunger + 9 + (i * (794 - plunger - 9)) / 20]);
    line(spring, 8, "#889abd", 5);
    line(spring, 9, "#effdff", 2);
    rail(
      [
        [456, plunger],
        [476, plunger],
      ],
      12,
      16,
      gold,
    );
    if (s.mode === "ready") chrome(466, plunger - 17, 12);
    if (s.flash > s.time && s.balls.length > 1) {
      const [u, v] = project(228, 531);
      oval(u, v, 83, 40, "#231632db", "#ffcb53", 3);
      label("3 BALLS", u, v - 10, 26, "#fff1b1");
      label("2× PTS", u, v + 16, 19, "#96ffdf");
    }
    for (const b of s.balls) {
      const [x, y] = project(b.x, b.y, b.z + 12);
      if (!reduced.matches) {
        b.tail.forEach(([u, v], j) => {
          oval(u, v, 3 + j, 3 + j, "#b7fdfa3d");
        });
        if (s.mode === "play") {
          b.tail.push([x, y]);
          if (b.tail.length > 7) b.tail.shift();
        }
      }
      ring(b.x + 4, b.y + 5, 12, 0, "#05102788");
      chrome(b.x, b.y, b.z + 12, b.rotation);
    }
    for (let m of s.messages) {
      if (
        m.kind === "multi" ||
        s.messages.some(
          (q) =>
            q !== m && q.until > m.until && Math.abs(m.x - q.x) < 44 && Math.abs(m.y - q.y) < 40,
        )
      )
        continue;
      const t = (m.until - s.time) / 0.75;
      g.globalAlpha = Math.min(1, t * 3);
      const [x, y] = project(m.x, m.y);
      const big = m.kind === "hiss";
      label(
        big ? L("シャーッ！", "HISS!") : "+" + m.n,
        clamp(x, 64, W - 64),
        y - (big ? 76 : 24) - (reduced.matches ? 0 : 1 - t) * 42,
        big ? 26 : 22,
        "#fff486",
        "#592441",
        big ? "dot, sans-serif" : "monospace",
      );
      g.globalAlpha = 1;
    }
    if (s.mode === "over" || s.mode === "paused") {
      const over = s.mode === "over";
      g.fillStyle = "#06122c8a";
      g.fillRect(0, 0, W, H);
      const y = H * 0.5;
      g.fillStyle = "#251531e6";
      g.fillRect(91, y - 45, 458, 90);
      for (let dy of [-45, 41]) {
        g.fillStyle = "#ffc55a";
        g.fillRect(91, y + dy, 458, 4);
      }
      label(over ? "GAME OVER" : "PAUSE", 320, y + (over ? -12 : 0), over ? 37 : 42, "#fff5ab");
      if (over) label(String(s.score) + " pts", 320, y + 21, 22, "#a3ffdd");
    }
  }
  return paint;
}
