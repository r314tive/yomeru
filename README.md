# Yomeru · よめる

**投稿動画** と **動画投稿**。同じ四文字、違う行き先。

One shows your uploads. The other starts a new one. Same four characters.

[**Chrome · v0.3.0**][zip]　[**Offline practice · HTML**][html]　[日本語](#日本語)　[English](#english)　[Русский](#русский)

![A Japanese control and its translation in a Yomeru sample screen](Guide.png)

<details>
<summary>投稿を練習する · Upload practice · Тренажёр загрузки</summary>

![Sample video details with Japanese labels and optional English hints](Trainer.png)

</details>

## 日本語

Yomeru はニコニコ動画の非公式操作ガイドです。ボタンの読み方や意味を日本語・英語・ロシア語で確認できます。

**投稿を練習する**　[Yomeru.html][html] を保存して Chrome で開き、「ページ」→「動画投稿を練習」を選びます。アカウントも動画ファイルも不要です。

1. 「動画投稿」→「動画ファイルを選択」で練習用の `full.mp4` を選び、「入力例を使う」を押します。
2. 「公開設定」→「公開」で「すぐに公開」か「タイマー公開」を選びます。予約する場合は日本時間と端末の時刻を見比べてください。
3. 「投稿内容を確認」→「投稿する」→「タグ編集」→「タグをロック」。練習画面から動画が送信されることはありません。画面を閉じると下書きも消えます。

**Chrome に追加する**　[ZIP][zip] を解凍し、PC 版 Chrome の `chrome://extensions` でデベロッパー モードを有効にします。「パッケージ化されていない拡張機能を読み込む」で `manifest.json` があるフォルダを選びます。0.1 系から更新する場合は、元のフォルダの中身を新しい版に入れ替え、Yomeru の再読み込みボタンを押します。ページの操作ガイド用に `activeTab` と `scripting` が加わります。

**ニコニコで使う**　対象のタブで Yomeru のアイコンを押し、「ページ」→「ボタンを探す」→「ヒント」。ボタンにカーソルを合わせると読み方や対訳が表示されます。クリックは通常どおり動作します。購入や削除の確認には「一覧」を使い、「終了」でガイドを止めます。実際のサイトでの動作は未検証です。

## English

Yomeru helps you read the Japanese controls on Niconico. Try **Studio → Hints** and hover over 投稿動画 and 動画投稿 to compare the readings and translations.

**Practise an upload.** Download [Yomeru.html][html], open it locally in Chrome and choose **Page → Practise uploading**. The same exercise is in the extension. No account or video file needed.

1. Choose **動画投稿 → 動画ファイルを選択**, pick the sample `full.mp4` and click **Use example details**.
2. Choose **公開設定 → 公開**, then **すぐに公開** for an immediate release or **タイマー公開** to schedule one. Compare Japan time with the time on your device.
3. Choose **投稿内容を確認 → 投稿する**, then **タグ編集 → タグをロック**. The exercise sends nothing. Closing it clears your draft. Try again with hints off.

**Install.** Unpack the [extension ZIP][zip] into a folder you will keep. In desktop Chrome open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select the folder containing `manifest.json`.

**Updating from 0.1.x?** Replace the contents of the original extension folder with the new files, then click **Reload** on the Yomeru card. The page reader adds two permissions, `activeTab` and `scripting`.

**On Niconico**, click the Yomeru toolbar icon in the tab you want to read, then choose **Page → Find controls**. After a tab switch or reload, start again.

| Mode | On the page |
| --- | --- |
| List | Use the target to locate a control. Press it again for the next match. |
| Hints | Hover or focus to see a reading and translation. Clicks work normally. |
| Pick | Select one underlined control to look it up. Esc exits. Use List for purchases and deletion. Custom controls can still activate. |

**322 entries · 14 guides · 15 questions.** Search by Japanese text, kana, romaji, English or Russian. For a label you can’t select, paste a small crop into the panel. Check the recognised text before relying on it.

![Japanese, English and Russian views of the Yomeru panel](Yomeru.png)

## Русский

**投稿動画** — мои видео. **動画投稿** — загрузить видео. Наведи курсор на каждую кнопку в примере **Автор → Подсказки** и сравни чтение.

**Как потренироваться.** Скачай [Yomeru.html][html], открой в Chrome и выбери **RU → Страница → Потренироваться в загрузке**. В расширении есть тот же тренажёр. Аккаунт и видеофайл не нужны.

1. Нажми **動画投稿 → 動画ファイルを選択**, выбери учебный `full.mp4` и нажми **Заполнить примером**.
2. В **公開設定 → 公開** выбери **すぐに公開** для выхода сразу после обработки или **タイマー公開** для публикации по таймеру. Сверь время в Японии с местным.
3. Нажми **投稿内容を確認 → 投稿する**, затем **タグ編集 → タグをロック**, чтобы закрепить тег. В тренажёре ничего не отправляется. При закрытии черновик исчезнет. Попробуй пройти ещё раз без перевода.

**Установка.** Распакуй [ZIP][zip] в постоянную папку. В настольном Chrome открой `chrome://extensions`, включи «Режим разработчика», нажми «Загрузить распакованное расширение» и выбери папку с `manifest.json`.

**Обновление с 0.1.x.** Замени содержимое прежней папки расширения файлами из нового ZIP. В `chrome://extensions` нажми кнопку перезагрузки на карточке Yomeru. Для подсказок на странице добавились два разрешения, `activeTab` и `scripting`.

**На Niconico** нажми значок Yomeru, затем **Страница → Найти кнопки**. В «Списке» прицел покажет место на странице. «Подсказки» работают при наведении. В режиме «Указать» выбери одну подчёркнутую кнопку. Для оплаты и удаления используй «Список», потому что кнопки сайта могут сработать при клике. Нажми «Отключить», чтобы закончить. Работу на самом сайте пока не проверяли.

## Coverage & privacy

Desktop Chrome 116+. `sidePanel` opens the panel. [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) gives temporary access to the tab you choose. [scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting) runs the reader when you request it on a supported Niconico page. There are no permanent host permissions. Select **Stop** or close the panel to disconnect. The offline HTML has no page access.

The reader matches known controls and their accessible labels in the main document. Subtitles, free-form comments, embedded frames and arbitrary page text are outside its scope. **Testing used local fixtures in Chromium. Live Niconico coverage is unverified.**

Only language, theme and bookmarks persist. No telemetry or translation server. Images are processed in memory using local WebAssembly SIMD. [Tesseract.js-core](https://github.com/naptha/tesseract.js-core), [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast), Onest and Noto Sans JP ship with their notices.

[用語の修正 · Contribute · Исправления](CONTRIBUTING.md)　[Build & checks](TESTING.md)　[Changes](CHANGELOG.md)　[Checksums](https://github.com/r314tive/yomeru/releases/download/v0.3.0/SHA256SUMS.txt)

An independent project, unaffiliated with Niconico or DWANGO.

[zip]: https://github.com/r314tive/yomeru/releases/download/v0.3.0/Yomeru-0.3.0.zip
[html]: https://github.com/r314tive/yomeru/releases/download/v0.3.0/Yomeru.html
