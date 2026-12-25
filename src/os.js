const MAX_PANDAS = 256;
const sampleNote = () => ({
  id: 1,
  name: L("やること.txt", "To-do.txt"),
  text: L(
    "今日のやること\n\n・笹を食べる\n・となりの子に威嚇する\n・お昼寝をする\n\n明日の自分へ\nお仕事、よろしくね。",
    "Today’s to-do list\n\n• Munch on bamboo\n• Challenge my neighbor to a standoff\n• Take a nap\n\nDear future me,\nYou handle the work.",
  ),
});
const makeLabels = () => ({
  bowl: L("レッサーパンダボーリング", "Red Panda Bowling"),
  pin: L("レッサー3Dピンボール", "Red Panda 3D Pinball"),
  diary: L("日記", "Diary"),
  games: L("ゲーム", "Games"),
  sweep: L("レッサースイーパー", "Lesser Sweeper"),
  sol: L("ソリティア", "Solitaire"),
  guard: L("SHA-256（シャー）威嚇警備隊", "SHA-256 Hiss Patrol"),
  chat: L("おしゃべり", "Chat"),
  file: L("マイファイル", "Files"),
  note: L("エディタ", "Editor"),
  web: L("笹ブラウザ", "Bamboo Web"),
  book: L("なかま図鑑", "Panda Book"),
  trash: L("ゴミ箱", "Trash"),
  gear: L("設定", "Settings"),
  help: L("ヘルプ", "Help"),
  heart: L("なでる", "Pet everyone"),
  apple: L("おやつ", "Snack"),
  boo: L("威嚇しあう", "Paws up!"),
  moon: L("おひるね", "Nap"),
  add: L("なかまを呼ぶ", "Invite a panda"),
  stats: L("なかまのようす", "Panda status"),
  about: L("このOSについて", "About Red Panda OS"),
  clock: L("時計", "Clock"),
  feed: L("笹をあげる", "Share bamboo"),
});
let labels = makeLabels();
let state = {
  roam: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  count: 2,
  food: 7,
  love: 9,
  plays: 0,
  prank: true,
  auto: true,
  theme: "peach",
  notes: [sampleNote()],
  current: 1,
};
try {
  Object.assign(state, JSON.parse(localStorage.getItem("panda2")));
} catch {}
syncSeason(new Date(), true);
function save() {
  try {
    localStorage.setItem("panda2", JSON.stringify(state));
    return true;
  } catch {
    notify(L("このブラウザでは保存できません", "This browser couldn’t save your changes."));
    return false;
  }
}
let toastTimer;
function notify(s) {
  let b = $(".pop");
  b.textContent = s;
  b.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (b.hidden = true), 2400);
}
function control(id, text = labels[id], ic = id) {
  return (
    '<button data-do="' +
    id +
    '" aria-label="' +
    text +
    '">' +
    (iconsList.includes(ic) ? art(ic) : "") +
    text +
    "</button>"
  );
}
const iconsList =
  "games bowl pin diary sweep sol shield file note web book trash gear heart apple boo moon add".split(
    " ",
  );
let actions = {};
function act(id) {
  $("#menu").hidden = true;
  $$(".active").forEach((b) => b.classList.remove("active"));
  if (actions[id]) actions[id]();
  else if (["heart", "apple", "boo", "moon"].includes(id)) play(id);
  else openApp(id);
}
document.addEventListener("click", (ev) => {
  let b = ev.target.closest("[data-do]"),
    m = ev.target.closest("[data-menu]"),
    menu = $("#menu");
  if (b) {
    act(b.dataset.do);
    return;
  }
  if (!m || m.classList.contains("active")) {
    menu.hidden = true;
    $$(".active").forEach((b) => b.classList.remove("active"));
    return;
  }
  $$(".active").forEach((b) => b.classList.remove("active"));
  m.classList.add("active");
  menu.innerHTML = {
    games: ["bowl", "pin", "sweep", "sol"],
    os: ["about", "guard", "chat", "gear", "stats", "help", "moon"],
    file: ["file", "note", "web", "book", "diary", "trash"],
    view: ["stats", "clock", "gear"],
  }[m.dataset.menu]
    .map((k) => control(k, labels[k], k === "guard" ? "shield" : k))
    .join("");
  menu.hidden = false;
  let rect = m.getBoundingClientRect(),
    dock = m.closest("#dock");
  menu.style.left =
    Math.max(
      4,
      Math.min(
        rect.left - (dock ? menu.offsetWidth / 2 - rect.width / 2 : 0),
        innerWidth - menu.offsetWidth - 4,
      ),
    ) + "px";
  menu.style.top = dock ? Math.max(4, rect.top - menu.offsetHeight - 22) + "px" : "";
});
$$("[data-img]").forEach((i) => (i.outerHTML = art(i.dataset.img)));
$("header i")?.remove();
function launchers() {
  $("header [data-menu=games]").textContent = labels.games;
  $("#apps").innerHTML = ["file", "note", "web", "book", "diary", "trash"]
    .map((k) => control(k))
    .join("");
  $("#dock").innerHTML = ["heart", "apple", "boo", "moon", "add", "games", "gear"]
    .map(
      (k) =>
        (k === "games" ? "<hr>" : "") +
        "<button " +
        (k === "games" ? 'data-menu="games"' : 'data-do="' + k + '"') +
        ' aria-label="' +
        labels[k] +
        '">' +
        art(k) +
        "</button>",
    )
    .join("");
  $("#heart").src = icon("heart").toDataURL();
}
function readings() {
  const bar = (n) =>
    '<span class="meter" aria-label="' +
    n +
    '/10">' +
    Array.from({ length: 10 }, (_, i) => '<i class="' + (i < n ? "on" : "") + '"></i>').join("") +
    "</span>";
  $("#readings").innerHTML =
    "<div>" +
    art("face") +
    L("なかま<b><strong>", "Pandas<b><strong>") +
    state.count +
    L("</strong> 匹</b></div><div>", "</strong></b></div><div>") +
    art("heart") +
    L("ごきげん", "Mood") +
    bar(state.love) +
    '</div><div id="food">' +
    art("leaf") +
    L("まんぷく", "Belly") +
    bar(state.food) +
    "</div>";
}
function tick() {
  let d = new Date(),
    t = [d.getHours(), d.getMinutes()].map((x) => ("0" + x).slice(-2)).join(":");
  const sameDay = calendarDay === d.toDateString();
  if (!sameDay) {
    syncSeason(d);
    diaryTick();
  }
  if (sameDay && t === $("#smallTime").textContent) return;
  $("#smallTime").textContent = t;
  $("#date").textContent = L(
    d.getMonth() + 1 + "月" + d.getDate() + "日（" + "日月火水木金土"[d.getDay()] + "）",
    d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
  );
  let nums = [
    [14, 17, 17, 17, 17, 17, 14],
    [4, 12, 4, 4, 4, 4, 14],
    [14, 17, 1, 2, 4, 8, 31],
    [30, 1, 1, 14, 1, 1, 30],
    [2, 6, 10, 18, 31, 2, 2],
    [31, 16, 16, 30, 1, 17, 14],
    [14, 16, 16, 30, 17, 17, 14],
    [31, 1, 2, 4, 8, 8, 8],
    [14, 17, 17, 14, 17, 17, 14],
    [14, 17, 17, 15, 1, 1, 14],
  ];
  let { g, r, stroke } = pen($("#digits"));
  g.clearRect(0, 0, 128, 36);
  [...t].forEach((n, i) => {
    if (n === ":") {
      r(cream, 61, 10, 6, 6);
      r(cream, 61, 22, 6, 6);
    } else
      nums[n].forEach((v, y) => {
        for (let x = 0; x < 5; x++)
          if (v & (16 >> x)) r("#fffae7", [7, 34, 0, 74, 101][i] + x * 4, y * 4 + 4, 4, 4);
      });
  });
  stroke("#703b3d", 1);
}
const makeNames = () =>
  L(
    "もみじ あんず きなこ ぽんず わさび こむぎ りんご もなか ちくわ くるみ おもち ちゃちゃ あずき ぽてと かえで ゆず まろん たぬき おこげ すもも しらたま こはく みたらし だいふく",
    "Momiji Anzu Kinako Ponzu Wasabi Komugi Ringo Monaka Chikuwa Kurumi Omochi Chacha Azuki Potato Kaede Yuzu Maron Tanuki Okoge Sumomo Shiratama Kohaku Mitarashi Daifuku",
  ).split(" ");
let names = makeNames();
const nameOf = (i) =>
  names[i % names.length] + (i >= names.length ? Math.floor(i / names.length) + 1 : "");
let activeSeconds = 0,
  grip = null,
  pets = [],
  start = 0,
  mode = "sit",
  stopTimer,
  arriveTimer,
  joinNext = false;
function mount(first = Math.max(0, state.count - 12)) {
  endPickup();
  start = first;
  let root = $("#pack");
  root.replaceChildren();
  pets = [];
  for (let i = first; i < Math.min(state.count, first + 12); i++) {
    let b = document.createElement("button"),
      cv = canvas(108, 90);
    b.className = "pet";
    b.setAttribute("aria-label", nameOf(i));
    b.append(cv);
    let pet = { id: i, b, cv, pose: "sit", phase: Math.random() * 10 };
    pets.push(pet);
    root.append(b);
    bindPickup(pet);
  }
  position();
  animatePets();
}
function position() {
  let W = innerWidth,
    H = innerHeight,
    n = pets.length,
    mobile = W < 740,
    rows = n <= (mobile ? 3 : 5) ? 1 : n <= (mobile ? 8 : 10) ? 2 : 3;
  let span = W * (mobile ? 0.975 : 0.77),
    cols = Math.ceil(n / rows);
  let size = Math.min(
    H * (rows === 1 ? 0.365 : rows === 2 ? 0.257 : 0.194),
    span / (cols * 0.88 + 0.2),
  );
  let base = H * (mobile ? 0.24 : 0.229);
  if (H < 520) {
    base = H * 0.235;
    size = Math.min(size, (W * 0.68) / cols);
  }
  const sleep = mode === "nap",
    together = mode === "love" || sleep;
  for (let j = 0; j < n; j++) {
    let item = pets[j],
      b = item.b,
      row = Math.floor(j / cols),
      i = j % cols,
      count = Math.min(n - row * cols, cols);
    let flip = i < count / 2,
      near = flip ? 1 : -1;
    let x = (i - (count - 1) / 2) * (together ? 0.79 : mode === "boo" ? 0.98 : 0.9) * size;
    let y = base + (rows - 1 - row) * size * 0.6 + (sleep && i % 2 ? size * 0.085 : 0);
    if (sleep) x *= 0.83;
    if (mobile && rows > 1) y -= H * 0.032;
    let small = item.id % 4 === 1 ? 0.956 : 1;
    b.classList.remove("roaming");
    delete b.dataset.travel;
    Object.assign(item, {
      trip: null,
      invite: null,
      width: size * small,
      px: W / 2 + x,
      py: H - y,
      restUntil: performance.now() + 4100 + j * 980,
    });
    b.style.cssText =
      "width:" +
      size * small +
      "px;left:" +
      (W / 2 + x) +
      "px;bottom:" +
      y +
      "px;z-index:" +
      (row + 1);
    item.cv.classList.toggle("flip", flip);
    item.cv.style.animationDelay = -item.phase + "s";
    item.pose = mode;
    b.dataset.mode = mode;
    if (mode === "boo" && j % 2 === 1) {
      item.pose = "sit";
      b.dataset.mode = "sit";
      setTimeout(() => {
        if (mode === "boo") {
          item.pose = "boo";
          b.dataset.mode = "boo";
          animatePets();
        }
      }, 480);
    }
    item.x = W / 2 + x + near * size * 0.07;
    item.y = H - y - size * (mode === "boo" ? 1.13 : 0.77);
  }
  $("#heart").hidden = mode !== "sit" || n > 3;
  $("#heart").style.bottom = base + size * 0.8 + "px";
  $("#dock [data-do=moon]").setAttribute(
    "aria-label",
    sleep ? L("起こす", "Wake up") : L("おひるね", "Nap"),
  );
}
function animatePets(single = null) {
  let t = Date.now() / 1000;
  for (let a of single ? [single] : pets) {
    let v = t + a.phase,
      b = Math.floor(v * 4) % 15 === 0,
      w = [0, 1, 2, 1, 0, -1, -2, -1][Math.floor(v * 3) % 8];
    let im = panda(
      a.id,
      a.pose,
      b,
      a.pose === "held"
        ? reduced.matches
          ? 1
          : Math.floor(v * 16) % 8
        : a.pose === "nap"
          ? 0
          : ["walk", "climb"].includes(a.pose)
            ? Math.floor(v * 8) % 4
            : w,
    );
    if (im !== a.last) {
      a.cv.height = im.height;
      a.cv.getContext("2d").drawImage(im, 0, 0);
      a.last = im;
    }
  }
}
function burst(x, y, type) {
  let sp = document.createElement("div");
  sp.className = "burst";
  sp.style.cssText = "left:" + x + "px;top:" + y + "px;--drift:" + (Math.random() * 80 - 40) + "px";
  if (type === "heart") sp.innerHTML = art("heart");
  else sp.textContent = type;
  $("#pack").append(sp);
  setTimeout(() => sp.remove(), 1750);
}
function showPose(m, duration = 0) {
  if (mode === "boo" || mode === "love") stopCall("meadow");
  $$(".petCry").forEach((el) => el.remove());
  endPickup();
  clearTimeout(stopTimer);
  mode = m;
  position();
  animatePets();
  if (m === "sit") inviteClimber(frontWindow());
  if (duration)
    stopTimer = setTimeout(() => {
      showPose("sit");
      if (joinNext && canGrow()) addPet();
    }, duration);
}
function play(k, id) {
  if (id !== undefined) lastFriend = id;
  lastEvent = {
    heart: L(
      "なでてもらって、みんなでほっぺをくっつけた。",
      "Everyone got head pats and snuggled cheek to cheek.",
    ),
    apple: L("みんなでりんごをかじった。", "Everyone had a bite of apple."),
    moon:
      mode === "nap"
        ? L("みんなでお昼寝から起きた。", "Everyone woke up from a nap.")
        : L("仲間のしっぽを枕にして眠った。", "I used a friend’s tail as a pillow."),
    boo: L(
      "となりの子と立ち上がって威嚇しあった。どちらも引かなかった。",
      "I stood up for a standoff with my neighbor. Neither of us backed down.",
    ),
  }[k];
  if (mode === "nap" && k === "moon") {
    showPose("sit");
    notify(L("あと５分だけ……", "Five more minutes…"));
    return;
  }
  diaryEvent({ heart: "pet", apple: "apple", boo: "boo", moon: "nap" }[k], id ?? null);
  const pose = { heart: "love", apple: "eat", boo: "boo", moon: "nap" }[k];
  showPose(pose, k === "moon" ? 0 : k === "boo" ? 3800 : 2800);
  if (k === "heart") friendlyCall("pet", pets.find((a) => a.id === id) || pets[0]);
  if (k === "boo") {
    petCries();
    hiss(pets.length, "meadow");
  }
  if (k !== "moon" && state.auto && state.count < 12) {
    state.plays = (state.plays % 8) + 1;
    if (state.plays === 8) joinNext = true;
  }
  if (k === "apple") state.food = Math.min(10, state.food + 2);
  if (k === "boo") state.food = Math.max(0, state.food - 1);
  state.love = Math.min(10, state.love + 1);
  save();
  readings();
  if (k !== "boo")
    for (let a of pets) {
      let type = { love: "heart", nap: "Z", boo: "!!", eat: "♪" }[pose];
      for (let i = 0; i < (k === "heart" ? 4 : 1); i++)
        setTimeout(
          () => {
            if (mode === pose) burst(a.x - 14 + Math.random() * 22, a.y + 14, type);
          },
          i * 280 + 120 + (pose === "boo" && pets.indexOf(a) % 2 ? 480 : 0),
        );
    }
  if (id !== undefined)
    notify(
      nameOf(id) +
        L("をなでたら、みんなも寄ってきた！", " got a head pat. Everybody wants one now!"),
    );
}
function canGrow() {
  return state.auto && state.count < 12 && !grip && !$(".decision");
}
function addPet(amount = 1) {
  if ($(".decision")) return;
  if (state.count >= MAX_PANDAS) {
    notify(L("満員です。256匹でシャーッ！", "Full house! All 256 paws up!"));
    return;
  }
  amount = Math.min(amount, MAX_PANDAS - state.count);
  state.plays = 0;
  activeSeconds = 0;
  joinNext = false;
  state.count += amount;
  save();
  showPose("sit");
  mount();
  readings();
  let last = pets.at(-1);
  lastFriend = last.id;
  diaryEvent("join", last.id);
  lastEvent = nameOf(last.id) + L("が草原にやって来た。", " just arrived in the meadow.");
  last.b.animate(
    [
      { transform: "translate(-50%,100vh)" },
      { transform: "translate(-50%,-30px)" },
      { transform: "translate(-50%,0)" },
    ],
    { duration: 700 },
  );
  if (amount > 1)
    notify(L("256匹がそろった！ SHA-256 起動！", "All 256 pandas are here! SHA-256 is ready!"));
  else
    notify(
      nameOf(last.id) +
        L("が なかまになった！　", " joined the meadow! Panda #") +
        state.count +
        L("匹目", ""),
    );
  $("[data-app=guard]")?.refreshGuard?.();
  if ($("#booklist")) listPandas();
  if ($("#gearCount")) $("#gearCount").textContent = packInfo();
}
actions.add = addPet;
actions.stats = () => ($("#status").hidden = !$("#status").hidden);
actions.clock = () => ($("#clock").hidden = !$("#clock").hidden);
function refresh() {
  endPickup();
  meadow();
  position();
  clampWindows();
}
$("#unwrap").onclick = () => (season === "newyear" ? openLuckyEnvelope() : openPresent());
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) tick();
});
window.addEventListener("pageshow", tick);
launchers();
// translateDesktop draws the first clock once all the apps have loaded.
setInterval(tick, 1000);
meadow();
readings();
mount();
document.body.className = state.theme;
setInterval(animatePets, 120);
setInterval(() => {
  if (mode === "nap") {
    let a = pets[Math.floor(Math.random() * pets.length)];
    burst(a.x, a.y + 18, "Zz");
  }
}, 1700);
setInterval(() => {
  if (
    grip ||
    !state.roam ||
    mode !== "sit" ||
    document.hidden ||
    $(".window") ||
    pets.some((p) => p.trip?.placed && performance.now() < p.restUntil)
  )
    return;
  showPose(["love", "wave", "love", "wave"][Math.floor(Math.random() * 4)], 2400);

  if (mode === "love") pets.forEach((a) => burst(a.x, a.y, "heart"));
}, 24000);
setInterval(() => {
  if (document.hidden || !canGrow()) return;
  activeSeconds++;
  if (mode === "sit" && (activeSeconds >= 300 || joinNext)) addPet();
}, 1000);
addEventListener("resize", refresh);
