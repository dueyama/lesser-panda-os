// Lane units are measured from the centre of the foul line, positive Y up the lane.
const bowlStep = 1 / 180,
  headPin = 9.65,
  bowlWidth = 4;
// Each new set lines up a little to the left or right. The positions are final
// before the player aims, and standing pandas never move between throws.
const bowlLineups = [0, 0.5, -0.16, -0.45, 0.2, -0.57, 0.14, 0.43, -0.2, 0.56, -0.5, 0.16];
function bowlRack(index = 0) {
  const offset = bowlLineups[index % bowlLineups.length];
  const rack = [];
  for (let row = 0; row < 4; row++)
    for (let j = 0; j <= row; j++)
      rack.push({
        id: rack.length,
        x: offset + (j - row / 2) * 1.74,
        y: headPin + row * 1.51,
        down: false,
      });
  return rack;
}
function bowlStart(best = 0) {
  return {
    frames: [[]],
    picnic: [],
    rackIndex: 0,
    rack: bowlRack(),
    best,
    mode: "aim",
    aim: 0,
    autoAim: true,
    power: 0.85,
    ball: null,
    clock: 0,
    result: "",
    elapsed: 0,
    guarded: false,
    last: 0,
    refill: false,
    finished: false,
  };
}
function bowlFrameDone(frame, last) {
  if (!last) return frame[0] === 10 || frame.length === 2;
  return frame.length === 3 || (frame.length === 2 && frame[0] + frame[1] < 10);
}
// A bonus only scores once all the rolls it depends on exist.
function bowlScores(frames) {
  let score = 0,
    i = 0,
    rolls = frames.flat();
  return frames.map((frame, k) => {
    const n = k === 9 ? frame.length : frame[0] === 10 || frame[0] + frame[1] === 10 ? 3 : 2;
    const valid = bowlFrameDone(frame, k === 9) && i + n <= rolls.length;
    if (valid) score += rolls.slice(i, i + n).reduce((a, v) => a + v, 0);
    i += frame.length;
    return valid ? score : null;
  });
}
function bowlTotal(frames) {
  return (
    bowlScores(frames)
      .filter((x) => x !== null)
      .at(-1) || 0
  );
}
function bowlMarks(f) {
  let left = 10,
    fresh = true;
  return f.map((n) => {
    const symbol = n === 10 && fresh ? "X" : n === left ? "/" : n === 0 ? "–" : String(n);
    left -= n;
    fresh = left === 0;
    if (fresh) left = 10;
    return symbol;
  });
}
function bowlNext(s) {
  if (s.finished) {
    s.mode = "done";
    return;
  }
  if (s.newFrame) s.frames.push([]);
  s.rack = s.refill ? bowlRack(++s.rackIndex) : s.rack.filter((p) => !p.down);
  s.ball = null;
  s.picnic = [];
  s.autoAim = true;
  s.aim = 0;
  s.power = 0.85;
  s.mode = "aim";
  s.result = "";
  s.guarded = false;
  s.elapsed = 0;
}
function bowlRecord(s, n, gutter) {
  const frame = s.frames.at(-1),
    last = s.frames.length === 10;
  frame.push(n);
  s.last = n;
  const mark = bowlMarks(frame).at(-1);
  s.result =
    mark === "X" ? "strike" : mark === "/" ? "spare" : gutter ? "gutter" : n ? "hit" : "miss";
  s.newFrame = bowlFrameDone(frame, last);
  s.refill = s.newFrame || mark === "X" || mark === "/";
  s.finished = last && s.newFrame;
  s.mode = "result";
  s.elapsed = 0;
  if (s.finished) {
    const total = bowlTotal(s.frames);
    s.record = total > s.best;
    s.best = Math.max(s.best, total);
  }
}
// Use the same fixed-step bowling model for scoring at every animation speed.
// These virtual pins never move the sprites on the lane.
function bowlPlan(s, strength) {
  const speed = 7 + 4.35 * strength;
  const model = {
    ball: { x: 0, y: 0, vy: speed, vx: speed * (s.aim / headPin), gutter: false },
    rack: s.rack.map((p) => ({ ...p, vx: 0, vy: 0 })),
    elapsed: 0,
    firstHit: null,
  };
  do {
    bowlStepPins(model);
  } while (
    model.elapsed <= 3.4 &&
    (model.firstHit === null ? model.ball.y <= 16.6 : model.elapsed - model.firstHit <= 1.14)
  );
  const guests = model.rack.flatMap((p, i) =>
    p.down
      ? [{ ...s.rack[i], delay: Math.min(0.39, p.hit - model.firstHit) + 0.018 * (p.id % 3) }]
      : [],
  );
  return { guests, gutter: !guests.length && model.ball.gutter };
}
const bowlReach = 0.42,
  bowlTumble = 0.86;
function bowlRoll(s, strength = 0.85) {
  if (s.mode !== "aim") return;
  s.mode = "rolling";
  s.elapsed = 0;
  const power = clamp(strength, 0, 1);
  const { guests, gutter } = bowlPlan(s, power);
  // Leave a clear space between the apple and the front paws. Even a full
  // swipe ends at rest, then the pandas raise their paws and take a share.
  const distance = guests.length ? Math.min(...guests.map((p) => p.y)) - 2.75 : 16.6;
  const speed = (3.05 + 0.8 * power) / Math.hypot(1, s.aim / headPin);
  const brake = guests.length ? 1.3 : 0;
  const duration = distance / speed + brake / 2;
  const arrive = s.clock + duration;
  s.ball = {
    x: 0,
    y: 0,
    angle: 0,
    gutter: false,
    toGutter: gutter,
    distance,
    speed,
    brake,
    arrive,
  };
  s.picnic = bowlPicnic(guests, arrive + bowlReach);
}
function bowlPicnic(guests, start) {
  // Preserve the left-to-right order within each row and leave space for tails.
  guests.sort((a, b) => b.y - a.y || a.x - b.x);
  const split = guests.length > 5 ? Math.ceil(guests.length / 2) : guests.length;
  const rows = [guests.slice(0, split), guests.slice(split)];
  for (const [index, row] of rows.entries()) {
    row.sort((a, b) => a.x - b.x);
    row.forEach((p, i) => {
      p.column = i - (row.length - 1) / 2;
      p.row = guests.length > 5 ? index : 0.5;
      p.start = start + p.delay;
    });
  }
  return rows.flat();
}
// Resolve a collision along the line of centres. Tumbling pandas pass the
// impulse down the rack and gradually lose speed on the waxed boards.
function bowlImpact(s, a, b, ball) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    dist = dx * dx + dy * dy;
  // Keep the original bowling geometry independent of the cartoon poses.
  const size = ball ? 1.16 : 0.92;
  if (dist >= size * size || !dist) return;
  const d = Math.sqrt(dist),
    nx = dx / d,
    ny = dy / d;
  const shift = size - d + 0.001,
    share = ball ? 0.2 : 0.5;
  const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (approach <= 0 || (!b.down && approach < 1.45)) return;
  const impulse = (ball ? 1.44 : 1.6) * approach;
  a.x -= nx * shift * share;
  a.y -= ny * shift * share;
  b.x += nx * shift * (1 - share);
  b.y += ny * shift * (1 - share);
  a.vx -= nx * impulse * share;
  a.vy -= ny * impulse * share;
  b.vx += nx * impulse * (1 - share);
  b.vy += ny * impulse * (1 - share);
  if (!b.down) {
    b.down = true;
    b.hit = s.elapsed;
    s.firstHit ??= s.elapsed;
  }
}
function bowlStepPins(s) {
  const dt = bowlStep;
  s.elapsed += dt;
  const b = s.ball;
  b.y += b.vy * dt;
  b.x += b.vx * dt;
  if (!b.gutter && Math.abs(b.x) > bowlWidth && b.y < 15.5) {
    b.gutter = true;
  }
  if (b.gutter) {
    b.vx = 0;
    b.x += (Math.sign(b.x) * 4.33 - b.x) * 0.15;
    b.vy = Math.max(b.vy, 8);
  }
  const rack = s.rack;
  for (const p of rack) {
    if (!b.gutter && b.y < 15.8) bowlImpact(s, b, p, true);
    if (!p.down) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    // Rolling resistance limits how far a chain reaction travels.
    const drag = Math.max(0, 1 - dt * (1 + 2.9 / (Math.hypot(p.vx, p.vy) || 1)));
    p.vx *= drag;
    p.vy *= drag;
    if (Math.abs(p.x) > 3.94) {
      p.x = Math.sign(p.x) * 3.94;
      p.vx *= -0.18;
    }
    if (p.y > 15.35) {
      p.y = 15.35;
      p.vy *= -0.14;
    }
    for (const q of rack) if (q !== p && (!q.down || p.id < q.id)) bowlImpact(s, p, q, false);
  }
}
function bowlLastStanding(s) {
  return s.mode === "result" && s.rack.length - s.last === 1;
}
// Two victory hops, a glance at the empty paws, then a little slump.
// Use game time so opening the scorecard also pauses the punchline.
const bowlNotice = 1.04,
  bowlDroop = 1.52,
  bowlSoloEnd = 3.95;
function bowlSoloPose(s) {
  if (!bowlLastStanding(s)) return "";
  return s.elapsed < bowlNotice ? "cheer" : s.elapsed < bowlDroop ? "notice" : "droop";
}
function bowlPhysics(s, sound = () => {}) {
  const dt = bowlStep;
  s.clock += dt;
  if (s.mode === "aim" && s.autoAim && !reduced.matches) s.aim = 3.12 * Math.sin(s.clock * 1.37);
  if (s.mode !== "rolling" && s.mode !== "result") return;
  const before = s.elapsed;
  s.elapsed += dt;
  if (s.mode === "result") {
    const solo = bowlLastStanding(s);
    if (solo && before < bowlDroop && s.elapsed >= bowlDroop) sound("droop");
    const hold = solo ? bowlSoloEnd : ["strike", "gutter", "spare"].includes(s.result) ? 2.35 : 1.6;
    if (s.elapsed > hold) bowlNext(s);
    return;
  }

  const b = s.ball;
  // Integrate constant deceleration so both the roll and its rotation ease
  // smoothly to zero. After arrival the apple stays still for the handoff.
  const left = Math.max(0, b.arrive - s.clock);
  b.y =
    left >= b.brake
      ? Math.min(b.distance, b.speed * s.elapsed)
      : b.distance - (b.speed * left * left) / (2 * b.brake);
  b.angle = (2 * Math.PI * Math.round(b.distance / 6) * b.y) / b.distance;
  b.x = (b.y * s.aim) / headPin;
  if (b.toGutter && Math.abs(b.x) > bowlWidth) {
    if (!b.gutter) sound("gutter");
    b.gutter = true;
    // Bend gradually into the gutter without a sideways jump in speed.
    const offset = Math.abs(b.x) - bowlWidth;
    b.x = Math.sign(b.x) * (bowlWidth + 0.33 * (1 - Math.exp(-offset / 0.33)));
  }
  if (b.y > 4 && !s.guarded) {
    s.guarded = true;
    sound("guard", s.rack.length);
  }
  if (left > 0) return;
  const n = s.picnic.length;
  if (n) {
    for (const guest of s.picnic) {
      if (s.clock < guest.start || guest.down) continue;
      guest.down = true;
      s.rack.find((p) => p.id === guest.id).down = true;
      sound("hop", guest.id);
    }
    if (s.clock < Math.max(...s.picnic.map((p) => p.start)) + bowlTumble + 0.1) return;
    sound("munch", n);
  }
  bowlRecord(s, n, b.toGutter);
  sound(s.result === "gutter" ? "clap" : bowlLastStanding(s) ? "winner" : s.result, n);
}
