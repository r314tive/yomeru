# Yomeru · よめる

**投稿動画** is where your videos are. **動画投稿** is how you upload one.

Same four characters. I wanted to know which one to click.

[**Download for Chrome**](https://github.com/r314tive/yomeru/releases/download/v0.1.0/Yomeru-0.1.0.zip) · [**Single offline HTML**](https://github.com/r314tive/yomeru/releases/download/v0.1.0/Yomeru.html) · [Русский](#русский) · [日本語](#日本語)

Yomeru is a small Japanese reading guide for Niconico. Keep it beside the video, look up a label in English or Russian and see how to read it in hiragana and romaji. If you can’t select the text, paste a cropped screenshot.

![Three views of Yomeru — guides in English, a Russian watch-later walkthrough and Japanese screenshot recognition](Yomeru.png)

## Try it in a minute

1. Download [Yomeru.html](https://github.com/r314tive/yomeru/releases/download/v0.1.0/Yomeru.html) and open it locally in Chrome. There is nothing to install.
2. Select **Screenshot → Try a sample → Look up labels**. Open the first two results and compare where 動画 appears.
3. Try `watch later`, `toukou` or `非公開`. Press **Enter** to open the first result and **Esc** to go back.

The dictionary has 74 entries. Six guides cover uploading, scheduling, locking a tag, finding music, saving videos and reacting to comments. Practice has 15 short questions. You can try every option without touching your account.

## Chrome side panel

Unzip [Yomeru-0.1.0.zip](https://github.com/r314tive/yomeru/releases/download/v0.1.0/Yomeru-0.1.0.zip) into a folder you want to keep. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select the folder containing `manifest.json`. Pin Yomeru and click its icon. Use **RU** or **EN** to switch languages.

Chrome 116+ on desktop. OCR requires WebAssembly SIMD. The only extension permission is `sidePanel`. Yomeru can’t read tabs or log in to Niconico. Images are processed in memory. Language, theme and bookmarks are kept locally.

For best results, crop a single button or a short menu with horizontal text. You can edit the recognised characters before lookup. Unfamiliar labels can be missed. Check the original before publishing, paying or deleting anything.

[See the release timer guide](Guide.png) · [Build, tests and limitations](TESTING.md) · [Report a missing label](https://github.com/r314tive/yomeru/issues)

## Русский

**投稿動画 — мои видео. 動画投稿 — загрузить видео.** Переставили местами две пары иероглифов, и вот ты уже загружаешь ролик, который пришёл искать.

Я сделал Yomeru, чтобы постепенно научиться читать интерфейс Niconico. Можно искать по смыслу, например «выложить ролик» или «убрать комменты». Нажмите на японскую надпись, чтобы увидеть чтение и пояснение.

- **Без установки.** Скачайте [Yomeru.html](https://github.com/r314tive/yomeru/releases/download/v0.1.0/Yomeru.html), откройте в браузере и выберите **RU**. Для начала попробуйте **Скриншот → Попробовать на примере**.
- **В боковой панели Chrome.** Распакуйте [архив](https://github.com/r314tive/yomeru/releases/download/v0.1.0/Yomeru-0.1.0.zip). В `chrome://extensions` включите «Режим разработчика», нажмите «Загрузить распакованное расширение» и выберите папку с `manifest.json`. Закрепите Yomeru и нажмите на значок.
- **Когда надпись не выделяется.** В Windows вырежьте кнопку через **Win + Shift + S**, щёлкните в панели и нажмите **Ctrl + V**. Сверьте текст с оригиналом. Скриншот остаётся на компьютере.

Если не хватает кнопки, [пришлите её надпись](https://github.com/r314tive/yomeru/issues) и укажите, где она встречается. На скриншоте можно оставить только саму кнопку.

## 日本語

「投稿動画」と「動画投稿」。同じ四文字でも、順番が変わると意味も変わります。

Yomeru は、ニコニコ動画の画面に出てくる日本語を英語とロシア語で学べる非公式ガイドです。ボタンの画像から文字を読み取り、ひらがなとローマ字で読み方を確認できます。画像の処理はすべて端末内で行います。

---

An independent project by [r314tive](https://github.com/r314tive). No affiliation with Niconico or DWANGO. OCR uses [Tesseract.js-core](https://github.com/naptha/tesseract.js-core) and [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast). Onest and Noto Sans JP ship with their font licences. Third-party notices are included in both downloads.

