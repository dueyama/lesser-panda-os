// Store a few event codes, panda indices and scores, never the user's
// words or browsing history. Render in the selected language at read time.
const diaryKey = "panda-diary-v1";
const diaryDay = (d = new Date()) =>
  Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
const diaryDate = (day) => new Date(day * 86400000);
const diaryISO = (day) => diaryDate(day).toISOString().slice(0, 10);
let diaryBook = {},
  diarySaved = true;
try {
  const previous = JSON.parse(localStorage.getItem(diaryKey));
  if (previous && typeof previous === "object" && !Array.isArray(previous)) diaryBook = previous;
} catch {}
function diaryStore() {
  try {
    localStorage.setItem(diaryKey, JSON.stringify(diaryBook));
    diarySaved = true;
  } catch {
    diarySaved = false;
  }
}
function diaryFirst() {
  return Math.min(diaryDay(), ...Object.keys(diaryBook).map(Number).filter(Number.isInteger));
}
// Missing days are fictional stay-at-home pages. Derive them only as needed
// so a long gap or a changed system clock never causes an unbounded write.
function diaryPage(day) {
  if (diaryBook[day]) return diaryBook[day];
  const before = Object.keys(diaryBook)
    .map(Number)
    .filter((n) => n < day)
    .sort((a, b) => b - a)[0];
  const prev = diaryBook[before];
  return {
    author: prev ? (prev.author + day - before) % prev.count : 0,
    count: prev?.count || 2,
    events: [],
    away: true,
  };
}
function diaryTick() {
  if (document.hidden) return;
  const day = diaryDay();
  if (diaryBook[day]) return;
  const author = diaryPage(day).author % state.count;
  diaryBook[day] = { author, count: state.count, events: [] };
  diaryStore();
  $("[data-app=diary]")?.refreshPage?.(true);
}
function diaryEvent(kind, id = null, value = 0, record = false) {
  if (document.hidden) return;
  diaryTick();
  const entry = diaryBook[diaryDay()];
  if (!entry) return;
  const rows = entry.events;
  const old = rows.find((r) => r[0] === kind);
  if (old) {
    if (kind === "climb" || (kind === "pin" && old[2] >= value)) return;
    rows.splice(rows.indexOf(old), 1);
  }
  entry.count = state.count;
  const next = [kind, id, value, (old && old[1] === id ? old[3] : 0) + 1, record];
  if (kind === "climb" && rows.length) return;
  rows.push(next);
  // Prefer achievements and gifts over a stray stroll across the title bar.
  if (rows.length > 3) {
    const casual = rows
      .slice(0, -1)
      .findIndex((row) => ["climb", "pet", "carry", "nap", "wave"].includes(row[0]));
    rows.splice(casual < 0 ? 0 : casual, 1);
  }
  diaryStore();
  $("[data-app=diary]")?.refreshPage?.();
}
function diaryLines(day, page) {
  const author = page.author,
    now = diaryDate(day);
  const pick = (a) => a[((day % a.length) + a.length) % a.length];
  const holiday =
    now.getUTCMonth() === 0 && now.getUTCDate() <= 3
      ? "newyear"
      : now.getUTCMonth() === 11 && [24, 25].includes(now.getUTCDate())
        ? "christmas"
        : "meadow";
  const signed = diaryBook[day - 1]?.stamp;
  let lines = [];
  if (signed)
    lines.push(
      L(
        "きのうのページに肉球がついてた。読んでくれたんだね。",
        "There was a paw print on yesterday’s page. You read it!",
      ),
    );
  if (page.away) {
    lines.push(
      pick([
        L(
          "お留守番。マウスの矢印が帰ってくるのを、交代で見張った。",
          "We took turns watching for the little white arrow to come home.",
        ),
        L(
          "窓がひとつも開かない日。草の上で窓の形に並んでみた。",
          "No windows today. We made a window shape out of pandas instead.",
        ),
        L(
          "草原を端から端まで歩いた。反対側も、やっぱり草原。",
          "I walked to the edge of the meadow. The other end is a meadow too.",
        ),
        L(
          "今日はお留守番。帰ってきたら見せるシャーの練習をした。",
          "I practiced my welcome-home hiss today.",
        ),
        L(
          "みんなでかくれんぼ。しましまの部分だけ、どうしても隠れない。",
          "We played hide-and-seek. The stripes always give us away.",
        ),
      ]),
    );
  } else if (!page.events.length || (!signed && page.events.length < 3)) {
    lines.push(
      holiday === "christmas"
        ? L(
            "サンタの帽子に、耳を入れる穴がふたつほしい。",
            "My Santa hat could really use two little ear holes.",
          )
        : holiday === "newyear"
          ? L(
              "あけまシャー。おじぎしたら、頭のみかんが転がった。",
              "Happy New Hiss! I bowed and the mandarin rolled off my head.",
            )
          : pick([
              L(
                "今日はぼくが日記係。鉛筆の端っこ、ちょっとかじった。",
                "It’s my turn to write. I nibbled the end of the pencil.",
              ),
              L(
                "画面が明るくなった。来てくれた！ しっぽが先にごあいさつ。",
                "The screen lit up. You’re here! My tail said hello first.",
              ),
              L(
                "日記を書く場所を探していたら、日記の上に座っていた。",
                "I looked everywhere for my diary. I was sitting on it.",
              ),
              L(
                "今日の当番はぼく。字がまがってるのは、草の上で書いたから。",
                "My turn today. The lines are wobbly because I’m writing on the grass.",
              ),
              L(
                "となりの子がのぞきこむので、しっぽでかくしながら書いてる。",
                "Someone’s peeking, so I’m hiding this page behind my tail.",
              ),
              L(
                "日記係のしるしに、笹の葉を一枚もらった。もう食べた。",
                "They gave me a bamboo leaf for being the diarist. I ate it.",
              ),
            ]),
    );
  }
  for (const [kind, id, value, n, record] of page.events) {
    const self = id === author || id === null;
    const who = self ? L("ぼく", "I") : nameOf(id);
    const line = {
      pet: L(
        who + "の頭をなでてくれた。" + (n > 1 ? n + "回も！" : "次はあごの下も。"),
        "You gave " +
          (self ? "me" : who) +
          (n > 1 ? " " + n + " head pats!" : " a head pat. Under the chin next?"),
      ),
      carry: L(
        who + "が空を飛んだ。手足をばたばたしたのは、飛び方を知ってるから。",
        who + " went flying. The wiggly paws were for steering.",
      ),
      perch: L(
        who + "を窓の上に乗せてくれた。ここ、意外と眺めがいい。",
        "You put " + (self ? "me" : who) + " on a windowsill. What a view!",
      ),
      climb: L(
        who + "が窓によじ登った。ちょっと動く山だった。",
        who + " climbed a window. A mountain that moves!",
      ),
      apple: L(
        "みんなでりんごをかじった。いちばん大きいひとくちは、ひみつ。",
        "We shared an apple. I won’t say who took the biggest bite.",
      ),
      share: L(
        who + "にひとくち分けてくれた。しっぽまでうれしそうだった。",
        "You shared a bite with " + (self ? "me" : who) + ". Even the tail was happy.",
      ),
      lunch: L(
        who + "がお弁当を分けてもらった。明日はお箸を二膳もっていこう。",
        who + " got a bite of your lunch. Tomorrow I’ll bring two pairs of chopsticks.",
      ),
      swap: L(
        who + "が文字にシャーしたら、ほんとうに字が変わった。",
        "A hiss from " + (self ? "me" : who) + " changed the words on the page.",
      ),
      edit: L(
        who + "がエディタで予定を書き直した。これで休憩の時間ができた。",
        who + " edited the schedule. There’s time for a break now.",
      ),
      web: L(
        who + "がページのまんなかで寝た。いいしおりになった。",
        who + " fell asleep on a web page. A very fluffy bookmark.",
      ),
      boo: L(
        "みんなで立ってシャーッ！ 一番びっくりしたのは、たぶんぼく。",
        "We stood up and hissed. I think I scared myself the most.",
      ),
      drill: L(
        value + "匹で威嚇した。前の子の背中しか見えなかった。",
        value + " pandas hissed at once. All I could see was the next panda’s back.",
      ),
      nap: L(
        "お昼寝をした。しっぽの枕が先に起きて歩いていった。",
        "We napped. My tail pillow woke up first and walked away.",
      ),
      join: L(
        who + "が仲間になった。草原を半歩ずつ詰めた。",
        who + " joined us. We each shuffled over half a step.",
      ),
      present: L(
        "プレゼントを開けた。箱に入ったら、ふたが閉まらない。",
        "We opened a present. I fit inside the box, except for my tail.",
      ),
      lucky: L(
        "お年玉の袋に、ぼくの肉球がぴったり入った。",
        "My paw fit perfectly in the lucky envelope.",
      ),
      sweep: L(
        "レッサースイーパー、誰も起こさずにクリア。拍手も小さめにした。",
        "A perfect sweep! We clapped quietly so no one would wake up.",
      ),
      sol: L(
        "ソリティアで５２匹、きれいに並んだ。点呼に時間がかかった。",
        "All 52 pandas lined up in Solitaire. Roll call took forever.",
      ),
      picnic: L(
        "リンゴを見て" + value + "匹がころん。着地したら、もうひとくち目をかじってた。",
        value +
          (value === 1 ? " panda rolled" : " pandas rolled") +
          " over for the apple. We took a bite as soon as we landed.",
      ),
      lastpin: L(
        who + "だけ残って「ぼくの勝ち！」って万歳。「あれ、ぼくのリンゴは？」って、耳がぺたん。",
        who +
          " did a victory dance. “Wait… where’s my apple?” Down went " +
          (self ? "my" : "both") +
          " ears.",
      ),
      strike: L(
        "10匹でころん。大きなリンゴを分けっこした。芯は、じゃんけんで決めた。",
        "All ten of us did a somersault. One enormous apple, ten happy tummies.",
      ),
      gutter: L(
        "リンゴがガターへ。いい音だったので、みんなで拍手した。",
        "The apple rolled into the gutter with a lovely rumble. We all clapped.",
      ),
      bowl: L(
        "ボーリングで" +
          value +
          "点。" +
          (record ? "新記録だ！ " : "") +
          "ぼくらの考えた遊びが、今日のおやつになった。",
        value +
          " points at bowling. " +
          (record ? "A new record! " : "") +
          "The game we invented turned into a picnic.",
      ),
      pin: L(
        "ピンボールで" +
          value +
          "点！ " +
          (record ? "自己ベストだって！ " : "") +
          "しっぽの先がまだじんじんする。",
        value +
          " points at pinball! " +
          (record ? "A new record! " : "") +
          "My tail is still tingling.",
      ),
      multi: L(
        "銀の玉が３つに増えた。手は２本しかないのに！",
        "The silver ball turned into three. I’ve only got two paws!",
      ),
    }[kind];
    if (line) lines.push(line);
  }
  const endings = [
    L("あしたのなでなで、予約しておこう。", "I’m booking tomorrow’s head pats early."),
    L("明日はお花のそばで寝よう。", "Tomorrow I’ll nap beside the flowers."),
    L("今日の笹は、ほんのり笹の味。", "Today’s bamboo had a hint of bamboo."),
    L("警備おしまい。異常なし。たぶん。", "Patrol complete. All clear. Probably."),
    L("シャーの練習は、誰も見てないときに。", "I’ll practice hissing when nobody’s watching."),
    L(
      "しっぽのしまを数えた。動くからむずかしい。",
      "Counting stripes is hard when the tail keeps moving.",
    ),
    L(
      "りんごの絵を描こうとして、おなかが鳴った。",
      "I tried to draw an apple and my tummy growled.",
    ),
    L("つづきは、あし……すぴー。", "More tomor… zzz."),
  ];
  lines.push(endings[author % 8]);
  return { lines, holiday };
}
function diary(c, w) {
  diaryTick();
  let day = w.diaryDay ?? diaryDay();
  c.innerHTML =
    '<div class="diaryNav"><button class="btn prevDay">◀</button><input type="date"><button class="btn nextDay">▶</button><button class="btn today">' +
    L("今日", "Today") +
    "</button></div>" +
    '<article class="journal"><div class="journalTop"><div><small></small><h2></h2></div><img alt=""></div><div class="journalBody"></div><div class="journalEnd"><span></span><button class="pawStamp"></button></div></article>' +
    '<div class="journalNote"><span></span><button class="eraseDiary">' +
    L("日記を消去", "Clear diary") +
    "</button></div>";
  const get = (q) => c.querySelector(q),
    input = get("input"),
    stamp = get(".pawStamp");
  get(".prevDay").setAttribute("aria-label", L("前の日", "Previous day"));
  get(".nextDay").setAttribute("aria-label", L("次の日", "Next day"));
  input.setAttribute("aria-label", L("日記の日付", "Diary date"));
  function draw() {
    const first = diaryFirst(),
      today = diaryDay();
    w.diaryDay = day = clamp(day, first, today);
    const page = diaryPage(day),
      { lines, holiday } = diaryLines(day, page);
    const date = diaryDate(day);
    input.min = diaryISO(first);
    input.max = diaryISO(today);
    input.value = diaryISO(day);
    get(".prevDay").disabled = day <= first;
    get(".nextDay").disabled = get(".today").disabled = day >= today;
    get(".journalTop small").textContent =
      date.toLocaleDateString(lang === "ja" ? "ja-JP" : "en-US", {
        weekday: "long",
        timeZone: "UTC",
      }) +
      "  ·  " +
      (page.away
        ? L("お留守番", "Home alone")
        : day === today
          ? L("執筆中", "Writing…")
          : L("思い出", "Memories"));
    get(".journalTop h2").textContent = L(
      nameOf(page.author) + " の日記",
      nameOf(page.author) + "’s diary",
    );
    get(".journalTop img").src = panda(
      page.author,
      page.stamp ? "love" : page.away ? "nap" : "wave",
      false,
      1,
      holiday,
    ).toDataURL();
    get(".journalBody").replaceChildren(
      ...lines.map((t) => {
        const p = document.createElement("p");
        p.textContent = t;
        return p;
      }),
    );
    get(".journalEnd span").textContent = traits[page.author % 8];
    stamp.disabled = !!page.stamp;
    stamp.innerHTML =
      art(page.stamp ? "stamp" : "heart") +
      (page.stamp ? L("既読の肉球", "Stamped!") : L("読んだよ", "Stamp it"));
    get(".journalNote span").textContent = diarySaved
      ? L("このブラウザだけに保存", "Saved in this browser")
      : L("保存できません・この画面のみ", "Storage unavailable · temporary");
  }
  get(".prevDay").onclick = () => {
    day--;
    draw();
  };
  get(".nextDay").onclick = () => {
    day++;
    draw();
  };
  get(".today").onclick = () => {
    day = diaryDay();
    draw();
  };
  input.onchange = () => {
    if (input.value && input.validity.valid) day = input.valueAsNumber / 86400000;
    draw();
  };
  stamp.onclick = () => {
    const page = (diaryBook[day] = diaryPage(day));
    page.stamp = true;
    diaryStore();
    draw();
    playCall("pet", "diary");
    if (!reduced.matches)
      stamp.animate?.(
        [
          { transform: "rotate(-12deg) scale(1.25)" },
          { transform: "rotate(-4deg) scale(.92)" },
          { transform: "rotate(-4deg) scale(1)" },
        ],
        { duration: 320 },
      );
  };
  get(".eraseDiary").onclick = () =>
    confirmAction(
      c,
      L("日記を消す？", "Clear the diary?"),
      L(
        "過去の日記とスタンプが消えます。今日から書き直します。",
        "Erase all entries and stamps and start fresh today.",
      ),
      L("消去", "Erase"),
      () => {
        diaryBook = {};
        day = diaryDay();
        diaryTick();
        draw();
      },
    );
  w.refreshPage = (roll, force = false) => {
    if (roll && day === diaryDay() - 1) day++;
    if (roll || force || day === diaryDay()) draw();
  };
  w.clean = () => {
    stopCall("diary");
    delete w.refreshPage;
  };
  draw();
}
diaryTick();
document.addEventListener("visibilitychange", diaryTick);
window.addEventListener("storage", (e) => {
  if (e.key !== diaryKey) return;
  try {
    const incoming = JSON.parse(e.newValue);
    if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) return;
    diaryBook = incoming;
    $("[data-app=diary]")?.refreshPage?.(false, true);
  } catch {}
});
