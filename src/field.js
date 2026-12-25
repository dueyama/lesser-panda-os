function meadow() {
  const c = $("#field"),
    s = Math.max(2, Math.round(innerHeight / 275)),
    W = (c.width = Math.ceil(innerWidth / s)),
    H = (c.height = Math.ceil(innerHeight / s));
  const { g, r, p, e } = pen(c);
  let seed = 70921;
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
    pick = (a) => a[Math.floor(rnd() * a.length)];
  clearInterval(winterTimer);
  const classes = document.documentElement.classList;
  classes.toggle("holiday", season !== "meadow");
  classes.toggle("christmas", season === "christmas");
  classes.toggle("newyear", season === "newyear");
  if (season === "newyear") return newYearScene(c, W, H, rnd);
  if (season === "christmas") return winterScene(c, W, H, rnd, pick);
  let sky = g.createLinearGradient(0, 0, 0, H * 0.69);
  const skies = {
    spring: ["#f296bc", "#ffb7ca", "#ffdece", "#fff2bb"],
    summer: ["#5ca7e5", "#7cd5ff", "#b6edf8", "#fff5cb"],
    autumn: ["#d67d90", "#ff995f", "#ffc75e", "#ffec99"],
    winter: ["#f6acc3", "#ffbbb5", "#ffd8b3", "#fff2bb"],
  };
  skies[foliage].forEach((v, i) => sky.addColorStop(i / 3, v));
  r(sky, 0, 0, W, H);
  function cloud(x, y, w, h) {
    let q = [],
      l = 0;
    for (let i = 0; i < w; i += 2) {
      let t = i / w;
      let val =
        Math.sin(t * Math.PI) ** 0.56 *
        (0.69 + 0.19 * Math.sin(t * 19 + 4) + 0.11 * Math.cos(t * 28) + 0.1 * Math.sin(t * 42));
      q.push([x + i, y - Math.round(h * val), h * val]);
    }
    for (let [X, Y, d] of q) {
      r("#ffe3cf", X, Y, 2, d);
      r("#ffefd4", X, Y, 2, Math.min(4, d));
      r("#fff6db", X, Y, 2, Math.min(2, d));
      let a = Math.floor(d * 0.6 + Math.sin(X * 0.27) * 3);
      if (a > 0) r("#ffd2c1", X, y - a, 2, a);
    }
    r("#fff2d4", x - 5, y, w + 11, 1);
    r("#ffe5ce", x + 4, y + 1, w * 0.64);
  }
  for (let i = 0; i < 13; i++) {
    let x = rnd() * W,
      y = (0.09 + rnd() * 0.43) * H;
    if (Math.abs(x - W * 0.5) < W * 0.17) continue;
    r("#ffdece", x, y, rnd() * 22 + 5, 1);
    r("#ffe4cb", x + 6, y - 1, rnd() * 14 + 4, 1);
  }
  cloud(-W * 0.08, H * 0.31, W * 0.35, Math.min(H * 0.18, W * 0.13));
  cloud(W * 0.74, H * 0.32, W * 0.37, H * 0.16);
  cloud(W * 0.14, H * 0.406, W * 0.17, H * 0.055);
  cloud(W * 0.61, H * 0.43, W * 0.12, H * 0.055);
  cloud(-W * 0.09, H * 0.51, W * 0.51, H * 0.127);
  cloud(W * 0.55, H * 0.56, W * 0.56, H * 0.18);
  for (let i = 0; i < Math.floor(W / 10); i++) {
    let x = Math.floor(rnd() * W),
      y = Math.floor(H * (0.08 + 0.45 * rnd()));
    if (x > W * 0.37 && x < W * 0.63 && y < H * 0.34) continue;
    let a = pick([0, 0, 1, 2, 3]);
    r("#ffffdd", x - a, y, 2 * a + 1);
    r("#fffbe6", x, y - a - 1, 1, 2 * a + 3);
    if (a === 3) r("#fffbe6", x - 1, y - 1, 3, 3);
  }
  function hill(mid, amp, freq, phase, color, tree) {
    for (let x = 0; x < W; x++) {
      let t = x / W;
      let y =
        H *
        (mid -
          amp * (0.5 + 0.5 * Math.cos(t * freq + phase)) -
          0.008 * Math.sin(24 * t + phase) -
          0.005 * Math.cos(53 * t + phase));
      if (tree && rnd() < 0.35) {
        let h = tree * (rnd() * 0.8 + 0.4);
        p(color, x - h * 0.31, y + 2, x, y - h, x + h * 0.31, y + 2);
      }
      r(color, x, y, 1, H - y);
    }
  }
  hill(0.61, 0.105, 16, -1, "#f7b39e", 0);
  hill(0.638, 0.092, 10, 1, "#e69c8e", 5);
  hill(0.66, 0.075, 8, -0.7, "#d98c82", 11);
  hill(0.685, 0.058, 7, -0.6, "#b79b6a", 14);
  function bushes(y, h, cols, start = 0, end = W) {
    for (let a = start; a < end; ) {
      let d = h * (0.48 + 0.54 * rnd()),
        b = y + Math.floor(Math.sin(a * 0.07) * 3);
      let ttl = Math.floor(d);
      e(cols[0], a, b, ttl, ttl);
      e(cols[1], a, b + 3, ttl, ttl);
      e(cols[2], a + 2, b + 6, ttl, ttl);
      for (let i = 0; i < d * 0.5; i++) {
        let x = a + (rnd() - 0.5) * d * 1.4,
          t = b - d * rnd() * 0.7;
        r(cols[1], x, t, 3, 2);
        r(cols[0], x + 1, t - 1, 2, 1);
      }
      a += Math.max(3, d * 1.1);
    }
  }
  const woods = {
    spring: ["#fff0ee", "#ffa8b3", "#e2778f"],
    summer: ["#b4e678", "#7dbf67", "#4d935d"],
    autumn: ["#ffb734", "#f56a35", "#b23c2c"],
    winter: ["#f4ca6e", "#d9b65d", "#b6a557"],
  };
  bushes(H * 0.686, H * 0.072, woods[foliage]);
  bushes(H * 0.706, H * 0.058, ["#cbcf67", "#a8b751", "#8db060"]);
  for (let x = 0; x < W; x++) {
    let y = H * (0.665 + 0.034 * (1 - Math.cos((x / W) * 6.28 - 3.14)));
    r("#e6e57d", x, y, 1, H);
    r("#c8dc75", x, y + 3, 1, H);
    r("#b2d86f", x, y + 13 + Math.sin(x * 0.09) * 2, 1, H);
    r("#98c96a", x, 0.855 * H - 4 * Math.cos(x * 0.065), 1, H);
    r("#89c069", x, 0.94 * H + 4 * Math.sin(x * 0.12), 1, H);
  }
  for (let i = 0; i < W * 0.86; i++) {
    let x = rnd() * W,
      y = H * (0.714 + 0.29 * rnd()),
      k = pick(["#76ab60", "#e8ee86", "#c4e379", "#a4d470"]);
    if (rnd() < 0.33) {
      r(k, x, y, 1, 2);
      r(k, x - 2, y - 1, 1, 2);
      r(k, x + 2, y - 1);
    } else r(k, x, y, 2 + rnd() * 6);
  }
  function bloom(x, y, size = 1) {
    let a = pick(["#fff8cc", "#ff92a0", "#ffd24b", "#fffefa"]);
    r("#619554", x, y, 1, 6);
    r("#659c50", x - 2, y + 3, 2, 2);
    r("#64984e", x + 1, y + 2, 2, 2);
    if (size === 1) {
      r(a, x - 2, y, 5, 2);
      r(a, x, y - 1, 1, 4);
      r("#fd9b44", x, y);
    } else flower(r, x, y, a);
  }
  for (let i = 0; i < W / 11; i++) {
    let x = rnd() * W,
      y = (0.724 + rnd() * 0.25) * H;
    bloom(x, y, y > 0.84 * H ? 2 : 1);
  }
  for (let i of [0, 1]) {
    let edge = i ? W : 0;
    bushes(
      H * 0.975,
      H * 0.128,
      ["#b7d258", "#7fb24d", "#559855"],
      edge - W * 0.102,
      edge + W * 0.1,
    );
    bushes(H * 1.025, H * 0.1, ["#93c751", "#5ea654", "#428558"], edge - W * 0.16, edge + W * 0.13);
    for (let j = 0; j < 8; j++)
      flower(
        r,
        edge + (i ? -1 : 1) * rnd() * W * 0.108,
        H * (0.934 + 0.064 * rnd()),
        pick(["#ff9aa3", "#fff5d5", "#ffd45a"]),
      );
  }
  plantsAtEdges(c, W, H, rnd);
}
