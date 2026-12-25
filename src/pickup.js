// Grab the same button throughout the gesture so the pointer stays captured over windows.
function bindPickup(a) {
  const b = a.b;
  b.setAttribute(
    "aria-description",
    L("クリックでなでる。長押しまたはドラッグで抱っこ。", "Click to pet. Hold or drag to pick up."),
  );
  b.oncontextmenu = (e) => e.preventDefault();
  b.onpointerdown = (e) => {
    if (e.button !== 0 || e.isPrimary === false || grip || a.b.hidden) return;
    e.stopPropagation();
    startMixer();
    a.suppressTap = false;
    const g = (grip = { a, id: e.pointerId, x: e.clientX, y: e.clientY, held: false });
    b.setPointerCapture?.(g.id);
    g.timer = setTimeout(() => {
      if (grip === g) lift(g);
    }, 210);
  };
  b.onpointermove = (e) => {
    const g = grip;
    if (g?.a !== a || g.id !== e.pointerId) return;
    if (!g.held && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5) return;
    g.x = e.clientX;
    g.y = e.clientY;
    if (!g.held) lift(g);
    else carry(g);
  };
  b.onpointerup =
    b.onpointercancel =
    b.onlostpointercapture =
      (e) => {
        if (grip?.a !== a || grip.id !== e.pointerId) return;
        if (e.type === "pointerup" && grip.held) {
          grip.x = e.clientX;
          grip.y = e.clientY;
          carry(grip);
        }
        endPickup();
      };
  b.onclick = (e) => {
    if (a.suppressTap && e.detail !== 0) {
      a.suppressTap = false;
      return;
    }
    play("heart", a.id);
  };
}
function lift(g) {
  const a = g.a;
  if (!a.b.isConnected || a.b.hidden) {
    endPickup();
    return;
  }
  clearTimeout(g.timer);
  g.held = true;
  $$(".petCry").forEach((el) => el.remove());
  friendlyCall("lift", a);
  if (mode !== "sit") {
    clearTimeout(stopTimer);
    mode = "sit";
    position();
  }
  $("#heart").hidden = true;
  a.suppressTap = true;
  a.b.getAnimations?.().forEach((anim) => anim.cancel());
  a.trip = null;
  a.invite = null;
  a.pose = "held";
  a.b.dataset.mode = "held";
  a.b.classList.add("roaming", "held");
  a.b.dataset.travel = "held";
  a.b.style.pointerEvents = "auto";
  a.b.style.zIndex = 702;
  a.b.style.width = (a.width = clamp(groundSize(), Math.min(100, innerWidth * 0.28), 194)) + "px";
  document.body.classList.add("carrying");
  g.shadow = document.createElement("div");
  g.shadow.className = "touchdown";
  document.body.append(g.shadow);
  lastFriend = a.id;
  animatePets();
  carry(g);
}
function landingAt(x, y) {
  const floor = innerHeight,
    baseSize = groundSize();
  const targets = [
    ...$$(".window").sort((a, b) => b.style.zIndex - a.style.zIndex),
    $("#dock"),
    $("#status"),
    $("#clock"),
  ];
  let best = null,
    covered = false;
  for (const node of targets) {
    const spot = ledgeSpot(node, 0.5);
    if (!spot) continue;
    const { rect, size } = spot;
    if (x < rect.left - 5 || x > rect.right + 5) continue;
    const insideWindow = node.classList.contains("window") && y <= rect.bottom && y >= rect.top;
    if (y <= spot.y + Math.max(26, size * 0.3) || insideWindow || node.id === "dock") {
      const f = clamp((x - rect.left - size / 2) / (rect.width - size), 0.01, 0.99);
      if (!best || spot.y < best.y || insideWindow)
        best = { ...ledgeSpot(node, f), ledge: node, f };
      if (insideWindow) {
        covered = true;
        break;
      }
    }
  }
  if (best && (covered || best.y < floor * 0.96)) return best;
  return {
    x: clamp(x, baseSize * 0.5, innerWidth - baseSize * 0.5),
    y: clamp(y + baseSize * 0.62, floor * 0.77, floor * 0.955),
    size: baseSize,
  };
}
function carry(g) {
  let { a, x, y } = g,
    w = a.width;
  a.px = clamp(x, w * 0.5, innerWidth - w * 0.5);
  a.py = clamp(y + w * 0.85, w * 1.03, innerHeight + 3);
  a.b.style.left = a.px + "px";
  a.b.style.bottom = innerHeight - a.py + "px";
  g.target = landingAt(x, y);
  let spot = g.target;
  g.shadow.style.cssText =
    "left:" + spot.x + "px;top:" + spot.y + "px;width:" + spot.size * 0.73 + "px";
}
function endPickup() {
  const g = grip;
  if (!g) return;
  grip = null;
  clearTimeout(g.timer);
  const { a, id } = g,
    b = a.b;
  if (b.hasPointerCapture?.(id)) b.releasePointerCapture(id);
  if (!g.held) return;
  document.body.classList.remove("carrying");
  g.shadow.remove();
  b.classList.remove("held");
  if (!b.isConnected) return;
  const spot = landingAt(g.x, g.y);
  const now = performance.now(),
    fromX = a.px,
    fromY = a.py,
    fromWidth = a.width;
  a.trip = { ...spot, stage: "rest", pose: "sit", placed: true };
  a.px = spot.x;
  a.py = spot.y;
  a.width = spot.size;
  a.restUntil = now + 5100;
  a.pose = "sit";
  b.dataset.mode = "sit";
  stepPet(a, now, 0);
  animatePets();
  let dx = fromX - a.px,
    dy = fromY - a.py,
    ratio = clamp(fromWidth / spot.size, 0.75, 1.65);
  if (!reduced.matches) {
    const lift = Math.min(17, spot.size * 0.08);
    b.animate(
      [
        {
          transform: "translate(calc(-50% + " + dx + "px)," + dy + "px) scale(" + ratio + ")",
          easing: "ease-in",
          offset: 0,
        },
        { transform: "translateX(-50%) scale(1.08,.83)", offset: 0.64 },
        { transform: "translate(-50%,-" + lift + "px) scale(.97,1.04)", offset: 0.82 },
        { transform: "translateX(-50%)" },
      ],
      { duration: clamp(260 + Math.abs(dy) * 0.65, 300, 570) },
    );
  }
  lastFriend = a.id;
  diaryEvent(spot.ledge?.classList.contains("window") ? "perch" : "carry", a.id);
  lastEvent =
    nameOf(a.id) +
    L(
      "が抱っこされて、手足をばたばたさせながら",
      " was picked up, wiggled all four paws, and landed ",
    ) +
    (spot.ledge?.classList.contains("window")
      ? L("窓の上", "on a window")
      : spot.ledge
        ? L("高いところ", "up high")
        : L("草原", "in the meadow")) +
    L("に着地した。", ".");
}
addEventListener("blur", endPickup);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) endPickup();
});
