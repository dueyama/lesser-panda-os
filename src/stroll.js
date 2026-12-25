// Coordinates are measured at the paws. A perch follows its window while it moves.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const randomBetween = (a, b) => a + Math.random() * (b - a);
function frontWindow() {
  return $$(".window").sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex))[0];
}
function inviteClimber(w) {
  if (!w || mode !== "sit" || !state.roam) return;
  let a = pets.find((p) => p.trip?.ledge === w) || pets.find((p) => !p.trip?.ledge) || pets[0];
  if (!a) return;
  if (a.trip?.ledge !== w) {
    a.invite = w;
    a.restUntil = performance.now() + 320;
  }
}
function ledgeSpot(node, fraction) {
  if (!node?.isConnected || node.hidden) return null;
  let rect = node.getBoundingClientRect(),
    y = rect.top + 3;
  let room = rect.top - $("header").offsetHeight - 4;
  if (room < 52 && node.classList.contains("window")) {
    // When the window touches the menu bar, hold on to the inside of its title bar.
    y = rect.top + 37;
    room = 80;
  }
  if (room < 48 || rect.width < 54) return null;
  let size = Math.min(146, innerWidth * 0.27, room * 1.19, rect.width * 0.68);
  let x = rect.left + size * 0.5 + fraction * (rect.width - size);
  return { x, y, size, rect };
}
function groundSize() {
  return Math.min(
    210,
    innerHeight * 0.245,
    innerWidth * (pets.length < 4 ? 0.38 : 0.25),
    innerWidth / Math.min(7, pets.length),
  );
}
function destination(a) {
  const w = innerWidth,
    h = innerHeight,
    size = groundSize();
  let target = a.invite;
  a.invite = null;
  const front = frontWindow();
  if (!target && !a.trip?.ledge) {
    if (front && !pets.some((p) => p.trip?.ledge === front)) target = front;
    else if (!front && Math.random() < 0.42) {
      let sites = [$("#dock"), $("#clock"), $("#status")].filter(
        (s) => !s.hidden && !pets.some((p) => p.trip?.ledge === s),
      );
      target = sites[Math.floor(Math.random() * sites.length)];
    }
  }
  let f = randomBetween(0.15, 0.85),
    spot = ledgeSpot(target, f);
  let edge = a.px < w / 2 ? -1 : 1;
  if (spot) {
    if (spot.rect.right > w - 40) edge = -1;
    else if (spot.rect.left < 40) edge = 1;
    return { ledge: target, f, edge, stage: "approach", ...spot };
  }
  let x, y;
  for (let i = 0; i < 12; i++) {
    x = randomBetween(size * 0.55, w - size * 0.55);
    y = h * randomBetween(0.726, 0.955);
    let dock = $("#dock").getBoundingClientRect();
    if (x > dock.left - size * 0.45 && x < dock.right + size * 0.45) y = Math.min(y, dock.top + 3);
    if (x < size * 0.52 + 100 && y < h * 0.84) continue;
    if (Math.abs(x - a.px) < Math.min(w * 0.22, size)) continue;
    if (
      pets.some(
        (b) =>
          b !== a &&
          Math.abs((b.trip?.x ?? b.px) - x) < size * 0.82 &&
          Math.abs((b.trip?.y ?? b.py) - y) < size * 0.58,
      )
    )
      continue;
    break;
  }
  return { x, y, size, stage: "walk" };
}
function leavePerch(a) {
  a.trip = { stage: "drop", x: a.px, y: innerHeight * 0.78, size: groundSize() };
  a.restUntil = 0;
}
function stepPet(a, t, dt) {
  if (grip?.a === a || a.b.hidden) return;
  if (a.trip?.ledge && !a.trip.ledge.isConnected) leavePerch(a);
  if (a.trip?.stage === "rest" && a.trip.ledge) {
    let spot = ledgeSpot(a.trip.ledge, a.trip.f);
    if (!spot) leavePerch(a);
    else Object.assign(a.trip, spot);
  }
  if (t < a.restUntil && !a.trip) return;
  if ((!a.trip || a.trip.stage === "rest" || a.invite) && t >= a.restUntil && state.roam) {
    if (
      a.trip?.ledge &&
      !a.invite &&
      a.trip.stage === "rest" &&
      a.trip.ledge === frontWindow() &&
      !a.trip.crossed
    ) {
      a.trip.f = a.trip.f > 0.5 ? 0.08 : 0.92;
      a.trip.crossed = true;
      a.trip.stage = "stride";
    } else if (a.trip?.ledge && !a.invite) leavePerch(a);
    else a.trip = destination(a);
  }
  const tr = a.trip;
  if (!tr) return;
  $("#heart").hidden = true;
  let node = tr.ledge;
  if (node) {
    const spot = ledgeSpot(node, tr.f);
    if (!spot) {
      leavePerch(a);
      return;
    }
    Object.assign(tr, spot);
  }
  let stage = tr.stage,
    tx = tr.x,
    ty = tr.y,
    targetSize = tr.size;
  if (stage === "approach" || stage === "climb") {
    tx = clamp(
      tr.edge < 0 ? tr.rect.left - tr.size * 0.22 : tr.rect.right + tr.size * 0.22,
      tr.size * 0.52,
      innerWidth - tr.size * 0.52,
    );
    if (stage === "approach") ty = clamp(tr.rect.bottom, innerHeight * 0.65, innerHeight * 0.87);
  }
  let dx = tx - a.px,
    dy = ty - a.py,
    dist = Math.hypot(dx, dy);
  let speed =
    (stage === "drop"
      ? 515
      : stage === "climb"
        ? 238
        : stage === "approach"
          ? 300
          : stage === "stride"
            ? 110
            : 148) +
    (a.id % 4) * 11;
  let frac = dist ? Math.min(1, (speed * dt) / dist) : 1;
  if (stage === "rest" || reduced.matches) frac = 1;
  a.px += dx * frac;
  a.py += dy * frac;
  a.width += (targetSize - a.width) * Math.min(1, dt * 6);
  if (stage === "stride") a.py = ty;
  if (stage === "climb") a.px = tx;
  if (Math.abs(dx) > 2 && stage !== "rest") a.cv.classList.toggle("flip", dx > 0);
  if (stage === "climb") a.cv.classList.toggle("flip", tr.edge < 0);
  if (frac === 1 && stage !== "rest") {
    if (stage === "approach") tr.stage = "climb";
    else if (stage === "climb") tr.stage = "stride";
    else {
      tr.stage = "rest";
      a.restUntil = t + randomBetween(2300, 5300);
      a.cv.classList.toggle("flip", tx < innerWidth / 2);
      tr.pose = Math.random() < 0.13 ? "nap" : "sit";
      if (node && node.classList.contains("window") && !tr.crossed) {
        lastFriend = a.id;
        diaryEvent("climb", a.id);
        lastEvent =
          nameOf(a.id) +
          L("が", " climbed onto the ") +
          labels[node.dataset.app] +
          L("のウィンドウによじ登った。", " window.");
      }
    }
  }
  let climbing = stage === "climb",
    walking = ["approach", "walk", "stride"].includes(stage);
  a.pose = climbing ? "climb" : walking ? "walk" : stage === "drop" ? "wave" : tr.pose || "sit";
  let b = a.b;
  b.dataset.mode = a.pose;
  b.dataset.travel = stage;
  b.classList.add("roaming");
  b.style.width = Math.round(a.width) + "px";
  b.style.left = Math.round(clamp(a.px, a.width * 0.5, innerWidth - a.width * 0.5)) + "px";
  b.style.bottom = Math.round(innerHeight - a.py - 0.042 * a.width) + "px";
  let onWindow = node?.classList.contains("window");
  b.style.zIndex = onWindow
    ? Number(node.style.zIndex) + 1
    : stage === "drop"
      ? 450
      : node
        ? 5
        : a.py > innerHeight * 0.83
          ? 3
          : 2;
  b.style.pointerEvents = "auto";
  if (onWindow && stage === "rest" && tr.y > tr.rect.top + 10)
    b.style.left = Math.min(a.px, tr.rect.right - a.width / 2 - 33) + "px";
}
let lastFrame = 0;
function stroll(t) {
  requestAnimationFrame(stroll);
  if (t - lastFrame < 33) return;
  let dt = Math.min(0.072, (t - lastFrame) / 1000);
  lastFrame = t;
  if (document.hidden || mode !== "sit") return;
  if (grip?.held) animatePets(grip.a);
  for (let a of pets)
    if (state.roam || a.trip?.placed || a.trip?.stage === "drop") stepPet(a, t, dt);
}
requestAnimationFrame(stroll);
$("main").addEventListener("click", (e) => {
  if (e.target !== $("main") || !state.roam || mode !== "sit") return;
  let size = groundSize(),
    p = pets.reduce((a, b) => (Math.abs(a.px - e.clientX) < Math.abs(b.px - e.clientX) ? a : b));
  p.invite = null;
  p.trip = {
    x: clamp(e.clientX, size / 2, innerWidth - size / 2),
    y: clamp(e.clientY, innerHeight * 0.69, innerHeight * 0.96),
    size,
    stage: "walk",
  };
  burst(p.trip.x - 12, p.trip.y - 12, "heart");
});
