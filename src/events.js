function eventLanguage(text, previousNames) {
  const pairs = [
    ["SHA-256（シャー）威嚇警備隊", "SHA-256 Hiss Patrol"],
    ["」に威嚇した。", "."],
    ["おしゃべり", "Chat"],
    ["おすそわけをおねだりした。", "I asked for a bite."],
    ["おすそわけをもらって大満足。", "Someone shared a snack and I’m very happy."],
    ["おひるね", "Nap"],
    ["おやすみの返事の途中で眠った。", "I fell asleep halfway through saying good night."],
    ["おやつ", "Snack"],
    ["おやつを待っている。", "I’m waiting for a snack."],
    ["が", " climbed onto the "],
    [
      "が抱っこされて、手足をばたばたさせながら",
      " was picked up, wiggled all four paws, and landed ",
    ],
    ["が草原にやって来た。", " just arrived in the meadow."],
    ["このOSについて", "About Red Panda OS"],
    ["そっと寄り添った。", "I snuggled up."],
    [
      "となりの子と立ち上がって威嚇しあった。どちらも引かなかった。",
      "I stood up for a standoff with my neighbor. Neither of us backed down.",
    ],
    ["なかまのようす", "Panda status"],
    ["なかまを呼ぶ", "Invite a panda"],
    ["なかま図鑑", "Panda Book"],
    [
      "なでてもらって、みんなでほっぺをくっつけた。",
      "Everyone got head pats and snuggled cheek to cheek.",
    ],
    ["なでる", "Pet everyone"],
    ["に着地した。", "."],
    ["のウィンドウによじ登った。", " window."],
    ["みんなでお昼寝から起きた。", "Everyone woke up from a nap."],
    ["みんなでりんごをかじった。", "Everyone had a bite of apple."],
    ["もみじとあんずが草原の真ん中で再会した。", "Momiji and Anzu reunited in the meadow."],
    ["エディタ", "Editor"],
    [
      "エディタでおすそわけをもらって、にこにこしている。",
      "Someone shared a snack with me in the Editor. I’m all smiles.",
    ],
    [
      "エディタで予定を書き換えて、休憩をすすめた。",
      "I changed the plan in the Editor to make room for a break.",
    ],
    [
      "エディタで文字を威嚇して書き換えた。",
      "I growled at the words in the Editor and changed them.",
    ],
    ["エディタに遊びに来た。", "I visited the Editor. "],
    ["ゴミ箱", "Trash"],
    ["ヘルプ", "Help"],
    ["マイファイル", "Files"],
    ["仲間のしっぽを枕にして眠った。", "I used a friend’s tail as a pillow."],
    ["威嚇しあう", "Paws up!"],
    ["文章のとなりで寝始めた。", "I fell asleep next to the words."],
    ["時計", "Clock"],
    ["書いている人に声をかけた。", "I said hi to the writer."],
    ["窓の上", "on a window"],
    ["笹をあげる", "Share bamboo"],
    ["笹ブラウザ", "Bamboo Web"],
    [
      "笹ブラウザのページに向かって、両手をあげて威嚇した。",
      "I raised my paws at a page in Bamboo Web.",
    ],
    ["笹ブラウザのページの真ん中で眠りこんだ。", "I fell asleep in the middle of a web page."],
    ["草原", "in the meadow"],
    [
      "草原でとなりの子と、しっぽの長さをくらべていた。",
      "I was comparing tail lengths with my neighbor in the meadow.",
    ],
    ["設定", "Settings"],
    ["警備隊みんなで「", "Our whole patrol hissed at "],
    ["高いところ", "up high"],
  ];
  const from = lang === "ja" ? 1 : 0;
  for (const pair of pairs.sort((a, b) => b[from].length - a[from].length)) {
    if (text.includes(pair[from])) text = text.replace(pair[from], pair[1 - from]);
  }
  previousNames.forEach((name, i) => {
    if (text.startsWith(name)) text = names[i] + text.slice(name.length);
  });
  return text;
}
