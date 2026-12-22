# Yomeru · よめる

**投稿動画** と **動画投稿**。同じ四文字、違う行き先。

One shows your uploads. The other starts a new one. Same four characters.

[**Chrome · v0.2.0**](https://github.com/r314tive/yomeru/releases/download/v0.2.0/Yomeru-0.2.0.zip)　[**Offline demo · HTML**](https://github.com/r314tive/yomeru/releases/download/v0.2.0/Yomeru.html)　[日本語](#日本語)　[English](#english)　[Русский](#русский)

![A sample player with a Japanese label highlighted by Yomeru and its reading and English meaning beside it.](Guide.png)

## 日本語

Yomeru はニコニコ動画の非公式操作ガイドです。たとえば「コメント非表示」にカーソルを合わせると、読み方と英語・ロシア語の対訳が表示されます。海外の友人に操作を説明したいときにも使えます。

1. まずは [Yomeru.html](https://github.com/r314tive/yomeru/releases/download/v0.2.0/Yomeru.html) を保存して Chrome で開き、「サンプルで試す」で気になるボタンを押してみてください。
2. 実際のページで使うには [ZIP](https://github.com/r314tive/yomeru/releases/download/v0.2.0/Yomeru-0.2.0.zip) を解凍し、PC 版 Chrome の `chrome://extensions` でデベロッパー モードを有効にします。「パッケージ化されていない拡張機能を読み込む」で manifest.json があるフォルダを選んでください。
3. ニコニコのタブで Yomeru のアイコンを押し、「ページ」→「ボタンを探す」。照準アイコンで場所を確認し、「ヒント」で読み方を表示できます。「選んで調べる」では下線のある項目を一つ選べます。

購入や削除の確認には「一覧」をお使いください。通常のクリックがそのまま反映される場合があります。画像認識も端末内で行います。画面例はテスト用です。実際のサイトでは未検証のため、[表記や訳の修正](CONTRIBUTING.md)を歓迎します。

## English

Yomeru helps you read the Japanese controls on Niconico. Learn where a label is, what it sounds like and what happens when you press it. The original Japanese stays in place.

1. **Try it first.** Download [Yomeru.html](https://github.com/r314tive/yomeru/releases/download/v0.2.0/Yomeru.html) and open it locally in Chrome. Pick **Player**, **Search**, **Chat**, **Library** or **Studio**, then select a Japanese label.
2. **Add the panel.** Unpack the [extension ZIP](https://github.com/r314tive/yomeru/releases/download/v0.2.0/Yomeru-0.2.0.zip) into a folder you will keep. In desktop Chrome open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select the folder containing manifest.json.
3. **On Niconico**, click the Yomeru icon in the toolbar and choose **Page → Find controls**. If you switch tabs or reload, click the icon in the new tab and start again.

| Mode | On the page |
| --- | --- |
| List | Use the target to locate a control. Press it again for the next match. |
| Hints | Hover or focus to see a reading and translation. Clicks work normally. |
| Pick | Select one underlined control to look it up. Esc exits. For purchases and deletion, use List. Custom controls can still activate. |

**322 entries · 14 guides · 15 practice questions.** Search by Japanese text, kana, romaji, English or Russian. For a label you can’t select, paste a small crop into the panel. Check the recognised text before relying on it.

![Japanese, English and Russian views of the Yomeru panel](Yomeru.png)

## Русский

**投稿動画** — мои видео. **動画投稿** — загрузить видео. Увидел на сайте одну из этих кнопок и забыл, какая из них какая? Наведи курсор и прочитай подсказку.

1. [Без установки](https://github.com/r314tive/yomeru/releases/download/v0.2.0/Yomeru.html) можно попробовать пять учебных экранов. Скачай HTML, открой в Chrome и выбери **RU**. Попробуй найти, как убрать текст с видео или сохранить ролик на потом.
2. Для работы на сайте распакуй [ZIP](https://github.com/r314tive/yomeru/releases/download/v0.2.0/Yomeru-0.2.0.zip) в постоянную папку. В `chrome://extensions` включи «Режим разработчика», нажми «Загрузить распакованное расширение» и выбери папку с manifest.json.
3. На вкладке Niconico нажми значок Yomeru, затем **Страница → Найти кнопки**. В «Списке» прицел покажет место на странице. «Подсказки» работают при наведении. «Указать» открывает словарную статью по одной подчёркнутой кнопке. Нажми Esc для выхода из этого режима.

Видео загружаются на самом Niconico. В справочнике можно пройти инструкцию и посмотреть перевод. Для оплаты и удаления используй режим «Список» и сверяй оригинал. Нестандартные кнопки сайта могут сработать при клике.

## Coverage & privacy

Desktop Chrome 116+. The extension uses `sidePanel`, [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) and [scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting). No permanent host permissions. Page lookup starts on request, on supported Niconico hosts. Stop it with **Stop** or close the panel. The offline HTML has no page access.

Matching uses known controls and their accessible labels in the main document. Video subtitles, free-form comments, embedded frames and arbitrary page text are outside its scope. The examples above are local test scenes. **The integration was tested on local fixtures in Chromium. Live Niconico coverage is unverified.**

Language, theme and bookmarks stay in the browser. No telemetry or translation server. Images are processed in memory using local WebAssembly SIMD. [Tesseract.js-core](https://github.com/naptha/tesseract.js-core), [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast), Onest and Noto Sans JP ship with their notices.

[用語の修正 · Contribute · Исправления](CONTRIBUTING.md)　[Build & checks](TESTING.md)　[Checksums](https://github.com/r314tive/yomeru/releases/download/v0.2.0/SHA256SUMS.txt)

An independent project, unaffiliated with Niconico or DWANGO.
