// Keep all text recognition local. Match the last relevant phrase around the edit.
const makePhrases = () => [
  [
    "newyear",
    /あけおめ|明けまして|あけまして|お?正月|元旦|初日の出|謹賀新年|🎍/,
    "wave",
    [L("あけまシャー！ 今年もいっぱいなでてね。", "Happy New Year! More head pats, please!")],
  ],
  [
    "envelope",
    /お年玉|おとしだま|ポチ袋|🧧/,
    "snack-envelope",
    [L("ぼくからだよ。中身は笹だけどね。", "For you! I hope you like bamboo.")],
  ],
  [
    "mochi",
    /おもち|お餅|鏡餅|お雑煮|おせち/,
    "wave",
    [L("ぼくの頭のは、飾りだよ？", "The one on my head is just for show!")],
  ],
  [
    "santa",
    /サンタ|クリスマス|聖夜|🎅|🎄/,
    "wave",
    [
      L("メリークリスマス！ 煙突はどっち？", "Merry Christmas! Where’s the chimney?"),
      L("くつ下、しっぽまで入るかな？", "Will my tail fit in the stocking?"),
    ],
  ],
  [
    "gift",
    /プレゼント|贈り物|🎁/,
    "snack-gift",
    [L("ひみつだよ。リボンはぼくが結んだの。", "I tied the bow myself. Don’t tell!")],
  ],
  [
    "lunch",
    /お?弁当|お?べんとう|お?ベントウ|お?べんと|ランチ|🍱/,
    "wave",
    [
      L("お弁当！ ひとくち、いい？", "Lunch! Can I have a bite?"),
      L("たまご焼き、余ってる？", "Any omelet left for me?"),
      L("そのお弁当、ふたり分？", "Is that lunch for two?"),
    ],
  ],
  [
    "rice",
    /おにぎり|おむすび|お握り|🍙|おこめ|白米|お寿司|すし|寿司|🍣/,
    "wave",
    [
      L("ちいさいの、ひとつちょうだい！", "One little one for me?"),
      L("はんぶんこ、しよ？", "Want to split it?"),
    ],
  ],
  [
    "apple",
    /りんご|林檎|リンゴ|みかん|桃|バナナ|イチゴ|いちご|ぶどう|梨|🍎|🍓|🍌|🍊/,
    "wave",
    [
      L("ひとくち、かじっていい？", "Can I have a nibble?"),
      L("いいにおい！ ぼくの分は？", "Smells good! Where’s mine?"),
    ],
  ],
  [
    "leaf",
    /笹|ササの葉|ささのは|竹の葉|たけのこ|筍|🎋/,
    "wave",
    [
      L("その笹、一本だけちょうだい！", "Just one bamboo shoot, please!"),
      L("はっぱの先っぽ、好きなの。", "I love the leafy tips."),
    ],
  ],
  [
    "sweet",
    /おやつ|和菓子|お菓子|ケーキ|プリン|クッキー|ビスケット|ドーナツ|チョコ|アイス|パフェ|おもち|大福|たい焼き|どら焼き|パンケーキ|🍦|🍰|🍩|🍮|🍪/,
    "wave",
    [
      L("おやつの時間？ ぼくにも！", "Snack time? Me too!"),
      L("甘いにおい！ ひとくちだけ。", "Smells sweet! Just one bite?"),
    ],
  ],
  [
    "meal",
    /ごはん|ご飯|食べ物|朝食|昼食|夕食|朝飯|昼飯|夕飯|晩飯|晩ごはん|おかず|お肉|焼肉|カレー|ラーメン|うどん|そばめし|蕎麦|オムライス|唐揚げ|からあげ|卵焼き|玉子焼き|たまご焼き|ハンバーガー|ハンバーグ|ピザ|パスタ|サンドイッチ|パン(?!ダ|ツ|チ)|餃子|サラダ|焼き芋|トマト|ポテト|🍚|🍕|🍜|🍞|🍛/,
    "wave",
    [
      L("味見係、空いてます！", "Official taste tester here!"),
      L("おなか、きゅるる。ちょっとだけ！", "My tummy’s rumbling. Just a bite?"),
    ],
  ],
  [
    "drink",
    /お茶|紅茶|コーヒー|珈琲|ジュース|牛乳|ミルク|カフェオレ|☕|🍵/,
    "sit",
    [
      L("お茶の時間？ となり、いい？", "Tea time? Can I sit with you?"),
      L("ぼくのお水もお願い！", "Some water for me, please!"),
    ],
  ],
  [
    "hungry",
    /おなかすい|お腹すい|お腹が?空|腹ぺこ|はらぺこ|空腹/,
    "eat",
    [
      L("りんご、半分あげる。", "Here, take half my apple."),
      L("一緒におやつにしようよ。", "Let’s have a snack together."),
    ],
  ],
  [
    "sleep",
    /ねむ[いく]|眠い|眠く|おやすみ|お休みなさい|寝よう|寝たい|お?昼寝|お?ひるね|布団|ふとん|💤/,
    "nap",
    [
      L("しっぽを枕に……すやぁ", "Tail pillow… zzz…"),
      L("起きたら、つづき書こうね。", "We can finish this after a nap."),
    ],
  ],
  [
    "comfort",
    /疲れ|つかれ|かなしい|悲し|つらい|辛い|泣き|さびし|寂し|しんど|大変|不安|落ち込|失敗|緊張|😢/,
    "love",
    [
      L("しっぽ、ぎゅってしていいよ。", "You can hug my tail."),
      L("おつかれさま。ここにいるよ。", "That was a lot. I’m here."),
    ],
  ],
  [
    "happy",
    /大好き|すきだ|ありがとう|可愛い|かわいい|うれしい|嬉し|やった|最高|合格|成功|できた|おめでとう|誕生日|🎉|❤/,
    "love",
    [
      L("うれしくて、しっぽが勝手に！", "My tail is wagging all by itself!"),
      L("ぎゅーっ！", "Big hug!"),
    ],
  ],
  [
    "rain",
    /雨|あめふり|どしゃぶり|台風|☔/,
    "sit",
    [
      L("しっぽの傘、入る？", "Want to share my tail umbrella?"),
      L("ぬれる前に、ここで雨宿り。", "Let’s shelter here until it clears."),
    ],
  ],
  [
    "cold",
    /寒い|さむい|雪|こごえ|⛄|❄/,
    "love",
    [
      L("くっつくと、あったかいよ。", "It’s warmer together."),
      L("もふもふ毛布、どうぞ。", "One fluffy blanket, coming up!"),
    ],
  ],
  [
    "sun",
    /晴れ|いい天気|おひさま|ぽかぽか|日向ぼっこ|☀/,
    "nap",
    [
      L("おひさま、ぽかぽかだぁ。", "So warm and sunny…"),
      L("ここ、昼寝にぴったり。", "Perfect spot for a nap."),
    ],
  ],
  [
    "greet",
    /おはよう|こんにちは|こんばんは|ただいま|おかえり|やっほ/,
    "wave",
    [
      L("やっほー！ こっちこっち！", "Hi! Over here!"),
      L("待ってたよ。いっしょに遊ぼ！", "I’ve been waiting for you! Let’s play!"),
    ],
  ],
  [
    "work",
    /仕事|会議|締切|しめきり|勉強|提出|作業|宿題|残業|テスト|頑張|がんば/,
    "wave",
    [
      L("応援係、到着しました！", "Your cheering squad is here!"),
      L("休憩も予定に入れてね。", "Save some time for a break."),
    ],
  ],
  [
    "play",
    /散歩|おでかけ|お出かけ|遊ぼ|走ろ|さんぽ|旅行/,
    "wave",
    [
      L("ぼくも連れてって！", "Take me with you!"),
      L("しっぽも準備できてるよ。", "My tail is ready too."),
    ],
  ],
  [
    "boo",
    /威嚇して|いかくして|がおー/,
    "boo",
    [L("しゃーーっ！ どう？ こわい？", "Rawr! Scary enough?")],
  ],
];
let phrases = makePhrases();
const englishWords = {
  newyear: "new year(?:’s|'s)?|hatsuhinode",
  envelope: "lucky envelope|otoshidama",
  mochi: "mochi|ozoni|osechi",
  santa: "santa|christmas|xmas",
  gift: "presents?|gifts?",
  lunch: "bento|lunch(?:box)?|packed lunch",
  rice: "rice|rice balls?|onigiri|sushi",
  apple: "apples?|fruits?|strawberr(?:y|ies)|bananas?|peaches|peach|grapes?|oranges?",
  leaf: "bamboo(?: shoots?)?",
  sweet:
    "snacks?|cand(?:y|ies)|cakes?|cookies?|donuts?|doughnuts?|ice cream|dessert|chocolate|pudding|pancakes?",
  meal: "food|breakfast|supper|dinner|meals?|omelet(?:te)?|pizza|cheese|burgers?|hamburgers?|soup|dishes|curry|ramen|noodles?|pasta|sandwich(?:es)?|toast|salads?|bread|fries|dumplings?",
  drink: "tea|coffee|milk|juice|cocoa|latte",
  hungry: "hungry|starving",
  sleep: "sleepy|sleep|bedtime|good ?night|nap(?:time)?|yawn|bed",
  comfort:
    "tired|exhausted|sad|lonely|stressed|anxious|worried|overwhelmed|crying|rough day|unhappy",
  happy: "happy|love|thanks|thank you|hooray|birthday|congratulations|excited|awesome|great job",
  rain: "rain(?:y|ing)?|storm(?:y)?|umbrella",
  cold: "snow(?:y|ing)?|cold|freezing",
  sun: "sun(?:ny|shine)?|warm",
  greet: "good morning|hi|hello|hey|welcome home",
  work: "work|meeting|study|homework|deadline|chores|tasks?|exam|office",
  play: "play|walk|travel|trip|adventure|park",
  boo: "paws up|roar|growl|scare me|rawr",
};
const treats = ["lunch", "rice", "apple", "leaf", "sweet", "meal", "drink"];
function reactionTo(text) {
  let part = text
    .normalize("NFKC")
    .trimEnd()
    .slice(-90)
    .replace(/[.。！!？?、…\s]+$/u, "")
    .split(/[.。！？!?\n]/)
    .at(-1);
  if (!part) return null;
  let best = null;
  for (let [kind, expr, pose, lines] of phrases) {
    for (const m of part.matchAll(
      new RegExp(expr.source + "|\\b(?:" + englishWords[kind] + ")\\b", "giu"),
    )) {
      let end = m.index + m[0].length;
      if ((best && end <= best.end) || part.length - end > 31) continue;
      let food = treats.includes(kind),
        tail = part.slice(end);
      if (
        food &&
        (/\b(?:forgot|forgotten|no|lost|finished|ran out of|out of)\b[^.]{0,16}$/i.test(
          part.slice(0, m.index),
        ) ||
          /(?:なかった|がない|はない|忘れ|食べき|売り切|売切|食べ終|空っぽ|食べられない|is gone|is empty|sold out)/i.test(
            tail,
          ))
      ) {
        best = {
          kind: "empty",
          pose: "sit",
          text: L("じゃあ、ぼくの笹わけるね。", "Here, have some of my bamboo."),
          end,
        };
        continue;
      }
      best = { kind, pose, food, end, text: lines[Math.floor(Math.random() * lines.length)] };
    }
  }
  return best;
}
function shareSnack(kind) {
  state.food = Math.min(10, state.food + 2);
  state.love = Math.min(10, state.love + 1);
  save();
  readings();
  return kind === "drink"
    ? L("ごくごく。ぷはぁ！", "Gulp gulp. Ahhh!")
    : kind === "leaf"
      ? L("しゃくしゃく。いい笹だぁ。", "Crunch! Excellent bamboo.")
      : L("もぐもぐ……しあわせ！", "Munch, munch… bliss!");
}
