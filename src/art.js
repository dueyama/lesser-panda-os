const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const ink = "#582d32",
  cream = "#fff7df",
  dark = "#492932",
  pink = "#ff8594";
function canvas(w, h = w) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function pen(c) {
  const g = c.getContext("2d");
  function r(k, x, y, w = 1, h = 1) {
    g.fillStyle = k;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function e(k, x, y, w, h = w) {
    for (let j = -h + 1; j < h; j++) {
      let a = Math.round(Math.sqrt(1 - (j * j) / h / h) * w);
      r(k, x - a, y + j, a * 2 + 1);
    }
  }
  function p(k, ...v) {
    let low = Math.min(...v.filter((_, i) => i % 2)),
      high = Math.max(...v.filter((_, i) => i % 2));
    for (let y = low; y < high; y++) {
      let xs = [];
      for (let i = 0; i < v.length; i += 2) {
        let j = (i + 2) % v.length;
        if (v[i + 1] <= y != v[j + 1] <= y)
          xs.push(
            Math.round(v[i] + ((y + 0.5 - v[i + 1]) * (v[j] - v[i])) / (v[j + 1] - v[i + 1])),
          );
      }
      xs.sort((a, b) => a - b);
      for (let t = 0; t < xs.length; t += 2) r(k, xs[t], y, xs[t + 1] - xs[t]);
    }
  }
  function stroke(color = ink, n = 1) {
    let f = canvas(c.width, c.height),
      b = f.getContext("2d");
    b.drawImage(c, 0, 0);
    b.globalCompositeOperation = "source-in";
    b.fillStyle = color;
    b.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "destination-over";
    for (let i = -n; i <= n; i++)
      for (let j = -n; j <= n; j++) if (i * i + j * j <= n * n + 1) g.drawImage(f, i, j);
    g.globalCompositeOperation = "source-over";
  }
  return { g, r, e, p, stroke };
}
function pixelHeart(r, x, y, s = 1, k = "#ff7085", b = ink) {
  let rows = ["01100110", "12211221", "12322221", "12222221", "01222210", "00122100", "00011000"];
  rows.forEach((row, j) =>
    [...row].forEach((t, i) => {
      if (+t) r([0, b, k, cream][t], x + i * s, y + j * s, s, s);
    }),
  );
}
function flower(r, x, y, a = "#fff9df", b = "#ffab38") {
  r(a, x - 1, y - 3, 3, 7);
  r(a, x - 3, y - 1, 7, 3);
  r(b, x - 1, y - 1, 3, 3);
}
const sprites = new Map();
function panda(id = 0, pose = "sit", blink = false, wag = 0, festive = season) {
  let key = [id % 12, pose, blink, wag, festive].join();
  if (sprites.has(key)) return sprites.get(key);
  const cheering = pose === "cheer",
    notice = pose === "notice",
    droop = pose === "droop",
    wide = cheering || notice,
    raised = pose === "boo" || wide;
  let c = canvas(wide ? 132 : 108, raised ? 128 : pose === "held" ? 114 : 90),
    { g, r, e, p, stroke } = pen(c);
  const [fur, shade, light] = [
    ["#fa7835", "#c84324", "#ffad4b"],
    ["#ed572c", "#b93928", "#ff9341"],
    ["#ffa252", "#d85a2c", "#ffc765"],
    ["#dd492c", "#aa3226", "#ff8143"],
  ][id % 4];
  const foot = "#603132",
    choco = "#804036",
    tan = "#ffc791",
    white = "#fff6dc",
    black = "#351e29";
  let angry = pose === "boo",
    sleep = pose === "nap",
    happy = pose === "love" || pose === "cheer",
    eat = pose === "eat" || pose.startsWith("snack-"),
    hi = pose === "wave";
  if (raised) g.translate(wide ? 18 : 0, 38);
  // striped tail
  g.save();
  if (droop) {
    g.translate(69, 76);
    g.rotate(0.37);
    g.translate(-69, -76);
  } else g.translate(0, wag * 1.5);
  e(shade, 73, 76, 20, 8);
  e(shade, 87, 69, 13, 13);
  e(shade, 94, 60, 10, 12);
  e(fur, 89, 65, 13, 13);
  e(fur, 75, 74, 16, 7);
  e(fur, 94, 58, 10, 10);
  p(light, 84, 60, 86, 52, 91, 48, 98, 48, 102, 52, 97, 51, 92, 52);
  p(shade, 83, 59, 90, 58, 96, 60, 104, 66, 101, 73, 98, 70, 93, 67, 86, 65, 80, 66);
  p(shade, 75, 68, 81, 69, 87, 74, 90, 81, 82, 84, 80, 78, 77, 74, 69, 72);
  p(
    tan,
    84,
    56,
    87,
    51,
    91,
    48,
    98,
    48,
    103,
    53,
    104,
    61,
    101,
    59,
    101,
    61,
    95,
    57,
    95,
    59,
    89,
    56,
  );
  p(white, 86, 54, 91, 48, 98, 48, 101, 51, 94, 51);
  g.restore();
  let up = raised ? 46 : 0;
  e(ink, 44, 65 - up / 2, 26, 20 + up / 2);
  e(shade, 44, 64 - up / 2, 24, 19 + up / 2);
  e(foot, 44, 66 - up / 2, 20, 17 + up / 2);
  e(choco, 44, 67 - up / 2, 14, 12 + up / 2);
  if (raised) {
    e(dark, 44, 39, 26, 35);
    e(black, 44, 41, 22, 32);
    e(dark, 44, 64, 24, 9);
    r(black, 22, 62, 18, 18);
    r(black, 48, 62, 18, 18);
  }
  for (let side of [-1, 1]) {
    let x = 44 + side * (raised ? 13 : 18);
    e(ink, x, 77, 9, 8);
    e(foot, x, 77, 7, 7);
    if (!raised && !sleep) {
      e("#dc8180", x, 79, 4, 3);
      r(tan, x - 4, 74, 2, 2);
      r(tan, x - 1, 73, 2, 2);
      r(tan, x + 2, 74, 2, 2);
    }
    if (raised || (hi && side === 1)) {
      let a = 44 + side * 40;
      if (cheering) {
        const reach = 49 + side * wag;
        const tip = 44 + side * reach,
          height = -21 + side * wag;
        p(
          dark,
          44 + side * 14,
          24,
          tip - side * 6,
          height - 3,
          tip + side * 6,
          height - 3,
          tip + side * 5,
          9,
          44 + side * 20,
          42,
        );
        e(dark, tip, height, 10, 11);
        e(foot, tip, height, 8, 9);
        e("#ff95a1", tip, height + 2, 5, 4);
        for (let j = -1; j <= 1; j++) r(tan, tip + 4 * j - 1, height - 6 + Math.abs(j), 3, 3);
      } else if (notice) {
        // Five poses take the paws from overhead to palm-up in front.
        const tip = 44 + side * [49, 50, 49, 40, 26][wag];
        const height = [-20, 0, 21, 39, 58][wag];
        for (let i = 0; i <= 10; i++) {
          const f = i / 10;
          e(
            dark,
            Math.round((44 + side * 15) * (1 - f) + tip * f),
            Math.round(24 * (1 - f) + height * f),
            9,
          );
        }
        e(foot, tip, height, 9, 9);
        e(pink, tip, height + 2, 5, 4);
        for (const j of [-1, 0, 1]) r(tan, tip + 4 * j - 1, height - 6 + Math.abs(j), 3, 3);
      } else if (raised) {
        g.save();
        if (side === -1) {
          g.translate(89, 0);
          g.scale(-1, 1);
        }
        p(dark, 57, 18, 72, 13, 75, -20, 87, -20, 86, 10, 80, 26, 64, 40);
        e(dark, 81, -20, 7, 11);
        e(foot, 81, -20, 6, 8);
        e("#eb9181", 81, -19, 4, 4);
        for (let i of [-1, 0, 1]) r(tan, 80 + i * 4, -27 + Math.abs(i), 2, 3);
        g.restore();
      } else {
        e(ink, a, 38, 8, 12);
        e(foot, a, 38, 6, 10);
        e(foot, a - side * 5, 45, 6, 7);
        e(pink, a, 37, 3, 3);
        r(tan, a - 4, 32, 2, 2);
        r(tan, a, 31, 2, 2);
        r(tan, a + 3, 33, 2, 2);
      }
    } else if (!eat && !droop) {
      e(dark, 44 + side * 9, 66, 7, 14);
      e(foot, 44 + side * 9, 65, 6, 12);
      r(choco, 43 + side * 9, 73, 3, 2);
    }
  }
  if (sleep) {
    e(foot, 46, 73, 25, 11);
    e(choco, 46, 70, 25, 8);
  }
  // head
  let h = canvas(90, 65),
    q = pen(h),
    R = q.r,
    E = q.e,
    P = q.p;
  for (let a = 0; a < 2; a++) {
    q.g.save();
    if (a) {
      q.g.translate(89, 0);
      q.g.scale(-1, 1);
    }
    if (droop) {
      P(white, 2, 23, 4, 17, 13, 13, 26, 14, 22, 30, 8, 35, 4, 32);
      P(tan, 5, 22, 12, 16, 23, 17, 20, 28, 8, 32);
      P(foot, 7, 23, 13, 19, 21, 19, 17, 28, 9, 30);
      P("#f28b78", 9, 24, 14, 21, 20, 21, 16, 27, 9, 29);
    } else {
      P(white, 12, 26, 10, 19, 10, 7, 12, 4, 18, 4, 26, 7, 33, 14, 32, 24);
      P(tan, 12, 25, 12, 12, 15, 8, 21, 9, 30, 15, 24, 27);
      P(foot, 14, 22, 14, 11, 17, 10, 23, 12, 28, 17, 22, 23);
      P("#f28b78", 15, 22, 16, 14, 19, 14, 25, 19, 22, 23);
    }
    q.g.restore();
  }
  E(shade, 44, 36, 32, 24);
  E(fur, 44, 33, 31, 23);
  E(light, 44, 27, 26, 17);
  E(fur, 44, 31, 28, 18);
  P(light, 36, 14, 40, 8, 44, 12, 49, 8, 48, 14);
  for (let a = 0; a < 2; a++) {
    q.g.save();
    if (a) {
      q.g.translate(89, 0);
      q.g.scale(-1, 1);
    }
    P(shade, 14, 27, 9, 35, 13, 35, 7, 43, 12, 43, 10, 48, 19, 53, 26, 57, 35, 57, 31, 36);
    P(fur, 15, 23, 10, 32, 13, 32, 8, 40, 18, 37, 22, 30);
    P(tan, 10, 41, 18, 36, 30, 34, 36, 45, 44, 53, 44, 60, 30, 59, 19, 55, 9, 48, 13, 48, 8, 44);
    P(
      white,
      10,
      40,
      18,
      34,
      25,
      34,
      33,
      40,
      42,
      53,
      44,
      57,
      30,
      56,
      20,
      52,
      10,
      46,
      14,
      46,
      8,
      42,
      13,
      42,
    );
    P(shade, 23, 36, 29, 30, 36, 37, 39, 46, 35, 52, 29, 44);
    P(white, 22, 28, 24, 23, 30, 20, 34, 20, 35, 24, 29, 28);
    P("#fffcea", 26, 24, 30, 21, 34, 21, 31, 24);
    q.g.restore();
  }
  E(white, 44, 49, 12, 9);
  E(white, 44, 54, 13, 4);
  let dx = angry ? 4 : 1;
  for (let s of [-1, 1]) {
    let x = 44 + s * 14 + dx;
    E("#ff9590", 44 + s * 21 + dx, 43, 5, 3);
    R("#ffb6a6", 43 + s * 21 + dx, 42, 3, 1);
    if (blink || sleep) {
      R(black, x - 4, 38, 9, 2);
      R(black, x - 5, 36, 2, 2);
      R(black, x + 4, 36, 2, 2);
    } else if (notice || droop) {
      E(black, x, 38, 6, 6);
      R(droop ? "#88bdd8" : "#b17961", x - 3, 41, 7, 2);
      R(white, x - 3, 34, 4, 4);
      R(white, x + 2, 38, 2, 2);
    } else if (happy || eat) {
      R(black, x - 3, 35, 7, 2);
      R(black, x - 5, 37, 3, 3);
      R(black, x + 3, 37, 3, 3);
    } else {
      E(black, x, 37, 4, 5);
      R("#97524a", x - 2, 39, 5, 2);
      R(white, x - 2, 34, 3, 3);
      R(white, x + 1, 37, 1, 1);
    }
    if (droop) {
      for (let i = 0; i < 8; i++) R(ink, x + s * (i - 4), 26 + Math.floor(i * 0.6), 2, 3);
    } else if (angry) {
      for (let i = 0; i < 7; i++) R(black, x + s * (i - 4), 31 - Math.floor(i * 0.7), 2, 3);
    }
  }
  let m = 44 + dx;
  E(black, m, 42, 4, 3);
  R(choco, m - 2, 41, 3, 1);
  if (angry) {
    E(black, m, 50, 5, 5);
    E(pink, m, 52, 3, 2);
    R(white, m + 2, 47, 2, 2);
  } else if (notice) {
    E(black, m, 51, 3, 4);
    R(pink, m - 1, 51, 3, 2);
  } else if (droop) {
    R(black, m - 3, 49, 7, 3);
    for (const side of [-1, 1]) R(black, m + 4 * side - 1, 51, 3, 3);
  } else if (!sleep) {
    if (id % 2 === 0 || happy) {
      E(ink, m, 49, 3, 4);
      R("#ff7b87", m - 2, 49, 5, 2);
    }
    R(black, m - 1, 44, 3, 3);
    for (let s of [-1, 1]) {
      R(black, m + 3 * s - 2, 47, 5, 2);
      R(black, m + 5 * s - 1, 45, 2, 2);
    }
  }
  if (id % 3 === 1) {
    flower(
      (k, x, y, w, t) => R(k, 66 + x * 2, 18 + y * 2, w * 2, t * 2),
      0,
      0,
      "#ff91ad",
      "#ffda55",
    );
    R("#ffefe0", 65, 13, 4, 2);
  }
  if (id % 3 === 2) {
    P("#43965c", 42, 13, 36, 10, 35, 6, 40, 6, 43, 10, 47, 5, 54, 4, 52, 10, 47, 12);
    R("#9ddd51", 46, 8, 5, 2);
  }
  q.stroke(ink, 1);
  if (pose === "held") {
    // Eight frames. The hind feet kick out of phase with the front paws.
    g.clearRect(0, 0, 108, 114);
    const phase = (wag * Math.PI) / 4,
      swing = Math.sin(phase);
    for (let j = 0; j <= 32; j++) {
      let t = j / 32;
      let x = Math.round(60 + t * 36 - 6 * t * t),
        y = Math.round(72 + t * 25 + 7 * Math.sin(t * 4 + phase) * t);
      e([shade, light, shade, light, shade, tan][Math.floor(t * 5.9)], x, y, 9, 9);
    }
    e(shade, 53, 70, 24, 24);
    e(dark, 53, 71, 21, 23);
    e(black, 53, 72, 16, 20);
    function pawAt(x, y) {
      e(ink, x, y, 9, 10);
      e(foot, x, y, 7, 8);
      e("#f18a8a", x, y + 2, 4, 4);
      for (let i of [-1, 0, 1]) r(tan, x + 4 * i - 1, y - 5 + Math.abs(i), 2, 3);
    }
    for (let side of [-1, 1]) {
      let kick = side * swing;
      for (let j = 0; j <= 12; j++) {
        let f = j / 12;
        e(dark, Math.round(53 + side * (15 + 22 * f)), Math.round(64 + f * (4 + 18 * kick)), 8, 8);
        e(
          black,
          Math.round(53 + side * (10 + f * (8 - 6 * kick))),
          Math.round(81 + f * (15 + 6 * kick)),
          7,
          8,
        );
      }
      pawAt(53 + side * 37, 68 + Math.round(18 * kick));
      pawAt(53 + side * (18 - Math.round(6 * kick)), 96 + Math.round(6 * kick));
    }
    E(black, 45, 50, 4, 4);
    E(pink, 45, 52, 2, 1);
    g.drawImage(h, 9, 2);
  } else if (pose === "walk" || pose === "climb") {
    let climbing = pose === "climb",
      phase = wag,
      step = [-5, 0, 5, 0][phase],
      lift = [0, 5, 0, 0][phase];
    g.clearRect(0, 0, 108, 90);
    g.save();
    if (climbing) {
      g.translate(5, 0);
      g.scale(0.93, 1);
    }
    // Striped tail with a lifted tip
    for (let j = 0; j < 30; j++) {
      let t = j / 29,
        x = climbing ? 60 + t * 34 : 69 + t * 26,
        y = climbing ? 53 + t * 22 : 56 - 32 * t + 6 * Math.sin(t * 4 + phase * 1.57);
      e(
        [shade, light, shade, light, shade, tan][Math.min(5, Math.floor(t * 6))],
        Math.round(x),
        Math.round(y),
        9,
        10,
      );
    }
    if (climbing) {
      e(shade, 47, 48, 21, 30);
      e(foot, 45, 54, 19, 24);
      for (let k of [-1, 1]) {
        e(dark, 46 + k * 16, 72 + k * step, 8, 9);
        e(foot, 46 + k * 26, 28 + k * step, 7, 17);
        e(tan, 46 + k * 26, 16 + k * step, 4, 3);
      }
      g.drawImage(h, 8, 5 + lift / 2, 70, 50);
    } else {
      for (let i of [29, 61]) e(dark, i - step, 70 - (phase === 3 ? 6 : 0), 7, 13);
      e(shade, 51, 53 - lift, 31, 19);
      e(fur, 53, 48 - lift, 27, 15);
      e(foot, 48, 61 - lift, 27, 12);
      for (let i of [37, 69]) {
        e(foot, i + step, 70 - lift, 8, 14);
        e(dark, i + step - 2, 80 - lift, 7, 4);
        r(choco, i + step - 6, 78 - lift, 5, 2);
      }
      g.imageSmoothingEnabled = false;
      g.drawImage(h, 0, 9 - lift, 69, 54);
    }
    g.restore();
  } else if (droop) {
    g.drawImage(h, 0, 12);
    for (const x of [33, 55]) {
      e(dark, x, 73, 10, 10);
      e(foot, x, 72, 8, 8);
      e("#f59090", x, 74, 5, 4);
      for (const d of [-1, 0, 1]) r(tan, x + 4 * d - 1, 66 + Math.abs(d), 2, 3);
    }
  } else if (notice) g.drawImage(h, 0, -34 + [0, 0, 3, 8, 22][wag]);
  else g.drawImage(h, 0, sleep ? 18 : raised ? -34 : 9);
  if (sleep) {
    for (let a of [31, 57]) {
      e(ink, a, 80, 8, 5);
      e(foot, a, 79, 7, 4);
    }
  }
  if (eat) {
    const snack = pose.slice(6),
      appleSnack = ["picnic", "bite", "munch"].includes(snack);
    if (appleSnack) {
      // Lift the fruit between the paws, then show the pale patch of a bite.
      const lift = snack === "bite" ? 10 : snack === "munch" ? 3 : 0;
      g.save();
      g.translate(0, -lift);
      g.imageSmoothingEnabled = false;
      g.drawImage(icon("apple"), 28, 47, 34, 34);
      if (snack === "munch") {
        e("#ffedbe", 51, 59, 5, 4);
        e("#fff8dd", 53, 62, 4, 4);
        r("#f6b459", 49, 63, 2, 1);
      }
      for (const a of [30, 59]) {
        e(ink, a, 66, 7, 8);
        e(foot, a, 65, 6, 7);
        r(choco, a - 2, 60, 5, 3);
      }
      g.restore();
    } else if (snack === "lunch" || snack === "meal") {
      r(ink, 29, 57, 31, 19);
      r("#e25c44", 30, 58, 29, 16);
      r(ink, 31, 59, 27, 11);
      r(cream, 32, 60, 13, 9);
      e("#e94e46", 38, 64, 2, 2);
      r("#94bc45", 46, 60, 11, 9);
      r("#ffbb34", 46, 60, 6, 5);
      r("#ffe279", 47, 60, 4, 2);
      e("#d6603d", 54, 64, 3, 3);
      r(cream, 53, 63, 2);
      r("#ff9776", 31, 71, 27, 1);
    } else if (snack === "envelope") {
      g.drawImage(icon("envelope"), 33, 52);
    } else if (snack === "rice") {
      p(ink, 31, 71, 40, 55, 50, 55, 58, 71, 55, 76, 34, 76);
      p(cream, 33, 71, 41, 57, 49, 57, 56, 71, 53, 74, 35, 74);
      r(dark, 40, 67, 9, 8);
    } else if (snack === "sweet") {
      r(ink, 33, 59, 23, 17);
      r(cream, 34, 60, 21, 14);
      r(pink, 34, 66, 21, 4);
      e("#ee3e50", 44, 57, 4, 4);
    } else if (snack === "drink") {
      r(ink, 35, 55, 19, 21);
      r("#b6e6ff", 37, 57, 15, 17);
      r(cream, 37, 57, 15, 4);
      r(cream, 39, 64, 2, 6);
    } else
      g.drawImage(icon(snack === "gift" ? "present" : snack === "leaf" ? "leaf" : "apple"), 33, 52);
    if (!appleSnack)
      for (let a of [33, 57]) {
        e(ink, a, 68, 6, 6);
        e(foot, a, 67, 5, 5);
      }
  }
  g.resetTransform();
  stroke(ink, 2);

  if (festive === "christmas") c = santaHat(c, id, pose, wag);
  if (festive === "newyear") c = mochiHat(c, id, pose, wag);
  sprites.set(key, c);
  return c;
}
let icons = {};
function icon(name) {
  if (icons[name]) return icons[name];
  let c = canvas(24),
    { r, e, p, g, stroke } = pen(c),
    w = "#fffbeb",
    t = "#ffd259",
    a = "#ff6674",
    v = "#85c7f4",
    l = "#83ce70",
    b = "#955263";
  function box(k, x, y, u, h) {
    r(k, x + 1, y, u - 2, h);
    r(k, x, y + 1, u, h - 2);
  }
  switch (name) {
    case "envelope":
      drawEnvelope(c);
      break;
    case "present":
      box("#af2642", 3, 10, 18, 12);
      r("#ee4051", 4, 11, 15, 9);
      box(ink, 1, 7, 22, 6);
      r("#fc565c", 2, 8, 20, 4);
      r("#ffc740", 10, 8, 4, 14);
      r("#fff4a2", 10, 8, 2, 13);
      for (let x of [8, 16]) {
        e("#ffc34f", x, 5, 4, 3);
        e("#b22a41", x, 5, 2, 1);
      }
      r(t, 10, 4, 4, 4);
      r(w, 3, 8, 4);
      break;
    case "stamp":
      g.scale(2, 2);
      paw(r, 6, 6, "#cf363b");
      return c;
    case "diary":
      box("#cf4d63", 4, 2, 16, 20);
      box("#fff3ce", 6, 17, 14, 5);
      box("#ff9395", 5, 2, 15, 16);
      r("#b62d4a", 5, 2, 3, 16);
      r("#ffe7b4", 9, 5, 10, 10);
      paw(r, 13, 10, "#c74840");
      for (let j = 4; j <= 15; j += 5) r(ink, 2, j, 5, 2);
      r("#f78638", 14, 19, 3, 4);
      break;
    case "bowl":
      box(w, 15, 2, 5, 8);
      box(w, 13, 10, 9, 11);
      r("#e34d5d", 15, 7, 5, 2);
      g.imageSmoothingEnabled = false;
      g.drawImage(icon("apple"), 0, 2, 21, 21);
      break;
    case "pin":
      box("#174654", 3, 2, 18, 20);
      box("#40b3a6", 4, 3, 16, 17);
      r("#116779", 5, 5, 14, 14);
      e(ink, 11, 8, 5);
      e("#a9d5fb", 11, 8, 4);
      e("#fff", 10, 7, 2);
      for (let i = 0; i < 2; i++) {
        const m = (n) => (i ? 24 - n : n);
        p("#ffb538", m(4), 13, m(11), 17, m(11), 21, m(4), 18);
        r("#fc5c49", m(6) - 1, 15, 2, 3);
      }
      break;
    case "games":
      box("#9a74b4", 4, 5, 16, 12);
      box("#9975c2", 2, 9, 7, 11);
      box("#9975c2", 15, 9, 7, 11);
      box("#c4a1ed", 3, 6, 18, 10);
      box("#c4a1ed", 2, 10, 7, 8);
      box("#c4a1ed", 15, 10, 7, 8);
      r("#f4e1ff", 5, 6, 14);
      r(ink, 4, 10, 7, 3);
      r(ink, 6, 8, 3, 7);
      r("#fff7ee", 6, 9, 2);
      r(ink, 13, 11, 4, 4);
      r("#ff7e72", 14, 11, 3, 3);
      r(ink, 17, 8, 3, 4);
      r(t, 17, 8, 3, 3);
      break;
    case "sweep":
      box("#63aa5f", 2, 14, 20, 7);
      r("#acd964", 2, 14, 20, 4);
      r(ink, 7, 2, 2, 16);
      p("#fb6066", 9, 2, 21, 7, 9, 12);
      r(w, 10, 5, 3, 2);
      r("#edf798", 4, 14, 3);
      break;
    case "sol":
      box("#ef7987", 2, 2, 13, 17);
      r("#ffb0ab", 4, 4, 9, 13);
      box(ink, 8, 5, 14, 18);
      box(w, 9, 6, 12, 16);
      pixelHeart(r, 11, 10);
      r("#dd4755", 10, 7, 2, 2);
      r("#dd4755", 18, 19, 2, 2);
      break;
    case "shield":
      p("#c47735", 2, 5, 12, 1, 22, 5, 21, 14, 18, 19, 12, 23, 6, 19, 3, 14);
      p(t, 2, 5, 12, 1, 22, 5, 20, 14, 17, 18, 12, 21, 7, 18, 4, 14);
      p("#ff9778", 5, 7, 12, 4, 19, 7, 18, 14, 12, 19, 6, 14);
      paw(r, 12, 11, ink);
      r(w, 4, 6, 2, 2);
      r(w, 6, 5, 3);
      break;
    case "tail":
      e("#bf4636", 13, 14, 8, 7);
      e("#ff8537", 15, 10, 6, 8);
      r("#bc4329", 9, 9, 12, 3);
      r("#ffbd7f", 11, 4, 9, 3);
      r("#ffb549", 5, 14, 6, 6);
      r("#b0432c", 9, 16, 3, 5);
      r(w, 13, 3, 5, 2);
      break;
    case "heart":
      pixelHeart(r, 0, 2, 3);
      return c;
    case "apple":
      r("#8d5131", 11, 3, 2, 6);
      r("#975937", 12, 2, 2, 2);
      p(l, 13, 6, 16, 2, 21, 2, 20, 5, 17, 7);
      r("#bbec72", 16, 3, 3);
      for (let x of [8, 15]) {
        e("#c93343", x, 14, 6, 8);
        e("#ff484b", x, 13, 6, 7);
        e("#ff7360", x, 12, 6, 5);
      }
      r("#ff534b", 7, 12, 9, 6);
      r(w, 5, 10, 2, 3);
      r(w, 7, 9, 2);
      r(ink, 10, 6, 4);
      r("#ffb881", 16, 17, 2);
      break;
    case "file":
      box("#ef9452", 2, 4, 9, 12);
      box("#f6a644", 2, 6, 19, 14);
      r("#ffd965", 3, 5, 6, 2);
      r(w, 4, 8, 15, 5);
      r(ink, 2, 10, 20, 9);
      box(t, 2, 11, 20, 10);
      r("#ffea88", 3, 11, 18);
      r("#ffb451", 3, 19, 18, 2);
      pixelHeart(r, 8, 12, 1, a, "#dd7751");
      break;
    case "note":
      box("#62b89d", 4, 2, 15, 20);
      r("#bcf2c7", 5, 3, 13, 16);
      r(w, 7, 4, 10, 14);
      for (let j = 5; j < 20; j += 4) r(ink, 2, j, 4, 2);
      for (let j = 7; j < 17; j += 3) r("#c5a591", 9, j, 6);
      p(ink, 10, 21, 11, 16, 19, 6, 23, 10, 15, 20);
      p("#ff927a", 12, 19, 12, 16, 19, 8, 22, 10, 15, 19);
      r(t, 12, 17, 3, 2);
      r(w, 18, 11, 2, 2);
      break;
    case "web":
      e("#448bd8", 12, 12, 10, 10);
      e("#71dffa", 12, 11, 10, 9);
      p(l, 3, 9, 6, 5, 10, 3, 15, 3, 15, 6, 11, 7, 12, 10, 9, 10, 8, 14, 4, 12);
      p("#79ca60", 8, 13, 14, 14, 15, 16, 11, 20, 10, 16);
      p("#adE672", 21, 9, 18, 7, 16, 10, 17, 14, 21, 16);
      r(w, 5, 7, 2, 3);
      r(w, 7, 5, 3, 2);
      r("#c0fafe", 12, 3, 4);
      r("#c0fafe", 17, 17, 2);
      break;
    case "book":
      box("#bd535b", 3, 3, 17, 19);
      box(w, 4, 3, 16, 17);
      r("#f8b389", 6, 18, 14);
      box("#ff9586", 3, 2, 16, 16);
      r("#de6263", 4, 3, 2, 15);
      r("#ffcab4", 7, 3, 11);
      r("#ffda61", 14, 19, 3, 4);
      paw(r, 12, 10, w);
      break;
    case "trash":
      box("#b5a6ce", 5, 6, 14, 16);
      r("#f6eaf9", 6, 8, 11, 12);
      for (let i = 8; i < 18; i += 3) r("#b89ec2", i, 10, 1, 9);
      r(ink, 9, 2, 6, 3);
      r(w, 10, 3, 4);
      r(ink, 3, 5, 18, 3);
      r("#eedcf7", 3, 5, 18, 2);
      break;
    case "moon":
      e("#ffa536", 11, 12, 9, 10);
      e(t, 11, 11, 9, 9);
      g.globalCompositeOperation = "destination-out";
      e(w, 16, 8, 8, 9);
      g.globalCompositeOperation = "source-over";
      r(w, 4, 8, 2, 5);
      r(ink, 8, 13, 3);
      r(ink, 7, 12);
      r(ink, 11, 12);
      r(a, 6, 15, 3);
      r(t, 18, 3, 1, 7);
      r(t, 16, 5, 5, 3);
      r(w, 18, 6);
      break;
    case "gear":
      for (let i = 0; i < 8; i++)
        r(
          "#ad9acf",
          10 + 8 * Math.cos((i * Math.PI) / 4),
          10 + 8 * Math.sin((i * Math.PI) / 4),
          5,
          5,
        );
      e("#b69bd4", 12, 12, 8, 8);
      e("#d7c1f3", 12, 11, 8, 7);
      e(ink, 12, 12, 4, 4);
      e(w, 12, 12, 3, 3);
      r(w, 6, 8, 3);
      r(w, 8, 6, 3);
      break;
    case "add":
    case "face":
    case "boo":
      for (let i of [3, 15]) {
        box(cream, i, 4, 6, 7);
        r("#9b4939", i + 1, 6, 4, 4);
      }
      box("#eb612f", 3, 8, 18, 11);
      r("#ff9952", 7, 7, 10, 2);
      for (let i of [2, 16]) {
        box(w, i, 13, 6, 6);
        r(w, i + 2, 10, 3, 1);
        r(dark, i + 4 - (i > 10 ? 2 : 0), 13, 2, 3);
      }
      r(cream, 7, 16, 10, 4);
      r(ink, 10, 15, 4, 2);
      r(ink, 11, 17, 2, 1);
      if (name === "boo") {
        r(ink, 10, 18, 4, 3);
        r(pink, 11, 19, 2);
        r(ink, 8, 12, 1, 2);
        r(ink, 15, 12, 1, 2);
        for (let i of [1, 19]) {
          box(footColor(), i, 12, 4, 10);
          r(pink, i + 1, 14, 2, 2);
        }
      }
      if (name === "add") {
        r(ink, 16, 12, 6, 12);
        r(ink, 13, 15, 11, 6);
        r("#8cdd74", 18, 13, 2, 10);
        r("#8cdd74", 14, 17, 9, 2);
      }
      break;
    case "leaf":
      p("#59ac64", 4, 20, 4, 11, 9, 6, 21, 3, 20, 13, 14, 19);
      p("#9bd75d", 4, 17, 6, 9, 19, 4);
      for (let j = 3; j < 16; j++) r(ink, j, 23 - j, 2);
      break;
    case "paw":
      paw(r, 12, 12, ink);
      return c;
  }
  stroke();
  icons[name] = c;
  return c;
}
function footColor() {
  return "#713f38";
}
function paw(r, x, y, k) {
  r(k, x - 3, y + 1, 7, 3);
  r(k, x - 2, y, 5);
  r(k, x - 1, y - 1, 3);
  r(k, x - 4, y - 2, 2, 2);
  r(k, x + 3, y - 2, 2, 2);
  r(k, x - 2, y - 4, 2, 2);
  r(k, x + 1, y - 4, 2, 2);
}
function art(name) {
  return '<img draggable="false" alt="" src="' + icon(name).toDataURL() + '">';
}
