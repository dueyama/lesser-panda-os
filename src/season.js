// The desktop and the user's clock share the same local calendar.
function seasonFor(date) {
  const m = date.getMonth() + 1,
    d = date.getDate();
  if (m === 1 && d <= 3) return "newyear";
  if (m === 12 && (d === 24 || d === 25)) return "christmas";
  return "meadow";
}
const seasons = ["spring", "summer", "autumn", "winter"];
function meadowSeason(date) {
  return seasons[Math.floor(((date.getMonth() + 10) % 12) / 3)];
}
let season, foliage, calendarDay;
let previewYear = new URLSearchParams(location.search).get("preview") === "newyear";

function syncSeason(date, initial = false) {
  const day = date.toDateString();
  if (calendarDay && calendarDay !== day) previewYear = false;
  calendarDay = day;
  if (initial && state.christmas === false && seasonFor(date) === "christmas" && !state.dayTheme) {
    state.dayTheme = { day, value: "meadow" };
  }
  delete state.christmas;
  if (state.dayTheme?.day !== day) delete state.dayTheme;
  const override = previewYear ? "newyear" : state.dayTheme?.value;
  const choice = ["christmas", "newyear", "meadow", ...seasons].includes(override)
    ? override
    : "auto";
  const selector = $("#season");
  if (selector) selector.value = choice;
  const next = choice === "auto" ? seasonFor(date) : seasons.includes(choice) ? "meadow" : choice;
  const plants = seasons.includes(choice) ? choice : meadowSeason(date);
  if (next === season && plants === foliage) return;
  foliage = plants;
  season = next;
  if (initial) return;
  meadow();
  holidayLabel();
  animatePets();
  $("#squad")?.refreshSeason?.();
  $$("#themes button").forEach((b, i) =>
    b.classList.toggle(
      "selected",
      season === "meadow" && state.theme === ["peach", "spring", "dusk"][i],
    ),
  );
}
function chooseSeason(value) {
  const now = new Date();
  previewYear = false;
  if (value === "auto") delete state.dayTheme;
  else state.dayTheme = { day: now.toDateString(), value };
  syncSeason(now);
  save();
}
function seasonControls(c) {
  const row = document.createElement("label");
  row.className = "language";
  const label = document.createElement("b");
  label.textContent = L("季節", "Season");
  const select = document.createElement("select");
  select.id = "season";
  for (const [value, name] of [
    ["auto", L("日付に合わせる", "By date")],
    ["meadow", L("通常（今日だけ）", "Meadow today")],
    ["spring", L("春・桜（今日だけ）", "Spring today")],
    ["summer", L("夏・ひまわり（今日だけ）", "Summer today")],
    ["autumn", L("秋・紅葉（今日だけ）", "Autumn today")],
    ["winter", L("冬・椿（今日だけ）", "Winter today")],
    ["christmas", L("クリスマス（今日だけ）", "Christmas today")],
    ["newyear", L("お正月（今日だけ）", "New Year today")],
  ])
    select.add(new Option(name, value));
  select.value = previewYear ? "newyear" : state.dayTheme?.value || "auto";
  select.onchange = () => chooseSeason(select.value);
  row.append(label, select);
  c.querySelector(".pad").prepend(row);
}

// Keep the middle of the meadow free for paws and windows.
function plantsAtEdges(c, W, H, rnd) {
  const { g, r, e, p } = pen(c);
  const unit = Math.max(0.6, Math.min(H / 280, W / 325, 1.4));
  for (const side of [-1, 1]) {
    g.save();
    g.translate(side === 1 ? 0 : W, H);
    g.scale(side * unit, unit);
    if (foliage === "summer") {
      for (const [x, y, size] of [
        [43, -28, 6],
        [12, -51, 10],
        [30, -38, 8],
      ]) {
        r("#376744", x - 1, y, 3, -y);
        for (const a of [-1, 1])
          p("#258650", x, y + 22, x + a * 12, y + 11, x + a * 10, y + 22, x, y + 25);
        for (let i = 0; i < 12; i++) {
          const t = (Math.PI * i) / 6;
          e(
            i % 2 ? "#fff059" : "#ffa622",
            x + size * Math.sin(t),
            y + size * Math.cos(t),
            Math.ceil(size * 0.41),
          );
        }
        e("#6d3831", x, y, Math.ceil(size * 0.75));
        e("#aa592c", x, y - 1, Math.ceil(size * 0.55));
        r("#f5ac48", x - 2, y - 2, 2, 2);
      }
    } else if (foliage === "winter") {
      for (const [x, y] of [
        [34, -9],
        [7, -23],
        [17, -14],
      ]) {
        for (let a of [-1, 1])
          p("#16654f", x, y + 5, x + a * 6, y, x + a * 13, y - 1, x + a * 9, y + 5, x, y + 7);
        plum(c, x, y, 4, "#992740");
        plum(c, x, y - 2, 3, "#f14157");
        r("#ffd258", x - 2, y - 3, 5, 3);
      }
    } else {
      const spring = foliage === "spring";
      g.translate(0, (-H / unit) * 0.86);
      p("#6d3833", 0, 25, 32, 9, 62, 12, 87, 0, 65, 15, 34, 14, 0, 35);
      p("#6d3833", 22, 16, 42, 24, 56, 23, 40, 28, 19, 19);
      for (let n = 0; n < 50; n++) {
        let x = rnd() * 79,
          y = 26 - 0.25 * x + rnd() * 15 - 9;
        if (spring) plum(c, x, y, 2 + (n % 3), ["#ff83a2", "#ffc7d8", "#ffeff4"][n % 3]);
        else
          p(
            ["#eb4429", "#ffb516", "#c51e30"][n % 3],
            x,
            y + 5,
            x - 6,
            y,
            x - 3,
            y,
            x - 5,
            y - 5,
            x - 1,
            y - 3,
            x,
            y - 8,
            x + 2,
            y - 2,
            x + 5,
            y - 4,
            x + 4,
            y,
            x + 7,
            y - 1,
          );
      }
      for (let i = 0; i < 15; i++) {
        let x = (rnd() * W * 0.37) / unit,
          y = (rnd() * H * 0.81) / unit;
        r(spring ? "#fff1f2" : "#e14d1a", x, y, 3, 2);
        r(spring ? "#ff8ea5" : "#ffac3c", x + 1, y - 1, 3);
      }
    }
    g.restore();
  }
}
