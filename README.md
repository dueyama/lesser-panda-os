# レッサーパンダOS SHA-256

[ブラウザで遊ぶ](https://lesser-panda-os.dueyama.chatgpt.site/) · [English](#red-panda-os-sha-256)

「仕事」と書くと「おひるね」に書き換えられる、ドット絵のデスクトップです。
SHA は「シャーッ！」、256 は飼えるレッサーパンダの上限です。

## 遊び方

- **四季の草原**　端末の日付で春は桜、夏はひまわり、秋は紅葉、冬は椿が登場します。設定の「季節」で今日だけ景色を変えることもできます。
- **お正月（1月1日〜3日）**　初日の出と鏡餅で新年をお祝い。時計の下のお年玉で運試し。エディタに「あけおめ」「お年玉」と書くと反応します。
- **クリスマス（12月24日〜25日）**　時計の下のプレゼントを何度か開けてみよう。エディタには「サンタ」や「プレゼント」と書いてみてね。
- **なでる、つまむ**　クリックでなでて、長押しやドラッグで抱っこ。ウィンドウの上にも置けます。鳴き声は初期設定でオフ。右上のスピーカーでオンにできます。
- **仕事をする**　エディタに「仕事」や「お弁当」と書いて、少し待ってみてください。大事なメモは先にテキストファイルで保存しておきましょう。
- **警備を頼む**　上部の「SHA-256」から「256匹で訓練」を選ぶと、助っ人が集合します。実際のセキュリティ機能はありません。
- **仕事をあきらめる**　下のゲームパッドから「レッサースイーパー」と、52枚すべてがレッサーパンダの「ソリティア」で遊べます。

表示言語はブラウザに合わせて日本語か英語になります。設定から手動でも切り替えられます。
メモや設定はブラウザに保存されます。笹ブラウザの外部ページや検索はそれぞれのサイトに接続します。
おしゃべりは定型応答で、ChatGPT に会話が自動送信されることはありません。

## 手元で動かす

Python 3.9 以降の標準ライブラリだけで、音声とフォントを含む単一の HTML を生成できます。
リポジトリのルートで次のコマンドを実行してください。

```sh
python3 build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

[http://127.0.0.1:8000/](http://127.0.0.1:8000/) を開きます。静的ホスティングには生成した `dist/index.html` を使えます。
ソースは `src/`、鳴き声とフォントは `assets/` にあります。編集したら再度ビルドしてください。

## ライセンス

- コード、ドット絵、同梱の効果音には、作者が許諾できる権利の範囲で [MIT License](LICENSE) を適用します。開発には AI を使用しました。鳴き声は OpenAI の Sound で生成した動物の効果音を編集したものです。
- [DotGothic16](https://github.com/fontworks-fonts/DotGothic16) は The DotGothic16 Project Authors によるフォントです。フォントには [SIL Open Font License 1.1](assets/fonts/OFL.txt) が適用されます。

ビルドした HTML を配布するときは、末尾のコメントにある両方の著作権表示とライセンス文を残してください。

## Red Panda OS SHA-256

[Play in your browser](https://lesser-panda-os.dueyama.chatgpt.site/)

A pixel desktop where red pandas change “work” to “nap” in your notes.
The meadow follows your device’s local calendar. Try a different season in Settings until midnight.
On January 1–3, open a New Year envelope for a fortune or type “Happy New Year” in the editor.
On December 24–25, open a gift under the clock or type “Santa” in the editor.
Click to pet a panda, drag one onto a window, or type “lunch” in the editor.
The speaker enables sound. Open the gamepad for Lesser Sweeper and Solitaire.
The SHA-256 button summons a 256-panda hiss drill. It provides no security protection.

Run the two commands above with Python 3.9 or later. The build uses only the standard library.
It creates a self-contained `dist/index.html` for static hosting. No account or API key is required.

Code, pixel art and bundled sound effects are available under the [MIT License](LICENSE)
to the extent the author can grant those rights. Development was AI-assisted.
The animal sounds were generated with OpenAI Sound and edited for the game.
The bundled DotGothic16 font remains under the [SIL Open Font License 1.1](assets/fonts/OFL.txt).
Keep both notices when redistributing the generated HTML.
