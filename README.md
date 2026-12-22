# Yomeru · よめる

**投稿動画** と **動画投稿**。同じ四文字、違う行き先。

One shows your uploads. The other starts a new one. Same four characters.

[**Chrome · v0.4.0**][zip]　[**Offline practice · HTML**][html]　[日本語](#日本語)　[English](#english)　[Русский](#русский)

Read Niconico’s buttons in English or Russian. Hover over a Japanese video title to see how it might sound.

![Yomeru translating controls on a sample page while keeping the video title in Japanese](Native.png)

<details>
<summary>元の表記を見る · Read the original labels · Посмотреть японские надписи</summary>

![A Japanese control and its translation in a Yomeru sample screen](Guide.png)

</details>

<details>
<summary>投稿を練習する · Upload practice · Тренажёр загрузки</summary>

![Sample video details with Japanese labels and optional English hints](Trainer.png)

</details>

## 日本語

Yomeru はニコニコ動画の非公式操作ガイドです。日本語のままボタンの意味を調べたり、英語・ロシア語でメニューを表示したりできます。

**画面で試す**　[Yomeru.html][html] を保存して Chrome で開きます。表示言語を「EN」に切り替え、「Page」→「Player」→「Translate」を選んでください。「星の海 / 初音ミク」にカーソルを合わせると、読み方の目安がローマ字で表示されます。HTML 版は練習用で、他のタブにはアクセスしません。

**Chrome に追加する**　[ZIP][zip] を解凍し、PC 版 Chrome の `chrome://extensions` でデベロッパー モードを有効にします。「パッケージ化されていない拡張機能を読み込む」で `manifest.json` があるフォルダを選びます。更新時は元のフォルダの中身を入れ替え、Yomeru を再読み込みします。0.3.0 から権限の追加はありません。

**ニコニコで使う**　対象のタブで Yomeru のアイコンを押します。日本語表示では「ページ」→「ボタンを探す」→「ヒント」で読み方や対訳を確認できます。「一覧」の照準アイコンでボタンの位置を確認し、「終了」でガイドを止めます。

- 「EN」では **Page → Translate page**、「RU」では **Страница → Перевести страницу** を選びます。辞書に一致したボタンやメニューの表記だけが一時的に変わります。翻訳されたボタンにカーソルを合わせると元の表記を確認できます。クリックするとサイト上で実際に操作が行われます。
- 動画タイトル、投稿者名、コメント、入力した内容はそのまま残ります。タイトルや投稿者名にカーソルを合わせるか、キーボードでフォーカスするとローマ字の読みが表示されます。本文中の短い日本語も選択できます（160 文字まで、入力欄・編集欄を除く）。固有名詞などの読みは推定です。**Rōmaji for titles** で読みの表示だけをオフにできます。
- **List** で日本語の表記に戻し、パネルの接続を保てます。ページ上で **Esc** を押すか、**Restore original** を選ぶか、パネルを閉じると接続が終了します。翻訳と読みの推定は端末内で行います。実際のサイトでの動作は未検証です。

**投稿を練習する**　[Yomeru.html][html] を保存して Chrome で開き、「ページ」→「動画投稿を練習」を選びます。アカウントも動画ファイルも不要です。

1. 「動画投稿」→「動画ファイルを選択」で練習用の `full.mp4` を選び、「入力例を使う」を押します。
2. 「公開設定」→「公開」で「すぐに公開」か「タイマー公開」を選びます。予約する場合は日本時間と端末の時刻を見比べてください。
3. 「投稿内容を確認」→「投稿する」→「タグ編集」→「タグをロック」。練習画面から動画が送信されることはありません。画面を閉じると下書きも消えます。

## English

**Try it first.** Download [Yomeru.html][html] and open it locally in Chrome. Choose **EN → Page → Player → Translate**. The player controls change to English. Hover over **星の海 / 初音ミク** below the player or focus it with Tab to see an estimated reading in Latin letters. The HTML edition works entirely on its own sample screens.

**Install.** Unpack the [extension ZIP][zip] into a folder you will keep. In desktop Chrome open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select the folder containing `manifest.json`. To update, replace the contents of the original folder and click **Reload** on the Yomeru card. Permissions are unchanged from 0.3.0.

**On Niconico**, click the Yomeru toolbar icon in the tab you want to read. Choose **EN → Page → Translate page**. For a list of matches, choose **Find controls** instead. Start again after switching tabs or reloading.

| Mode | On the page |
| --- | --- |
| Translate | Recognised buttons and menu items switch to English or Russian. Hover to see the original. Clicks still operate the site. |
| List | Restore Japanese labels and stay connected. Use the target to locate a control. Press it again for the next match. |
| Hints | Hover or focus to see a reading and translation without replacing the label. |
| Pick | Select one underlined control to look it up. Custom controls can still activate. Use List for purchases and deletion. |

**Reading titles.** Video titles, creator names, comments and text you type stay intact. In Translate, **Rōmaji for titles** is on by default. Hover over a title or creator name, focus it with the keyboard, or select a short Japanese phrase in the page text (up to 160 characters). A pop-up shows an approximate pronunciation. Names and unusual spellings can be misread. Text fields and editors are excluded. Switch **Rōmaji for titles** off to keep just the translated controls.

**Return to Japanese.** Choose **List** or change the panel language to **日本語**. To disconnect and restore the page, choose **Restore original**, press **Esc** on the page or close the panel. In other modes the disconnect button reads **Stop**.

**Practise an upload.** Download [Yomeru.html][html], open it locally in Chrome and choose **Page → Practise uploading**. The same exercise is in the extension. No account or video file needed.

1. Choose **動画投稿 → 動画ファイルを選択**, pick the sample `full.mp4` and click **Use example details**.
2. Choose **公開設定 → 公開**, then **すぐに公開** for an immediate release or **タイマー公開** to schedule one. Compare Japan time with the time on your device.
3. Choose **投稿内容を確認 → 投稿する**, then **タグ編集 → タグをロック**. The exercise sends nothing. Closing it clears your draft. Try again with hints off.

**Dictionary.** Search by Japanese text, kana, rōmaji, English or Russian. For a label you can’t select, paste a small crop into the panel. Check the recognised text before relying on it.

![Japanese, English and Russian views of the Yomeru panel](Yomeru.png)

## Русский

**投稿動画** — мои видео. **動画投稿** — загрузить видео. Открой [Yomeru.html][html] в Chrome, выбери **RU → Страница → Автор → Перевод** и посмотри, как меняются подписи. Переключись на «Плеер» и наведи курсор на **星の海 / 初音ミク** под видео, чтобы увидеть примерное чтение латиницей. В HTML-версии доступны только учебные экраны.

**Установка.** Распакуй [ZIP][zip] в постоянную папку. В настольном Chrome открой `chrome://extensions`, включи «Режим разработчика», нажми «Загрузить распакованное расширение» и выбери папку с `manifest.json`. Для обновления замени содержимое прежней папки файлами из ZIP и перезагрузи Yomeru на карточке расширения. С версии 0.3.0 разрешения не менялись.

**На Niconico** нажми значок Yomeru в нужной вкладке и выбери **RU → Страница → Перевести страницу**. Знакомые кнопки и пункты меню переключатся на русский. Наведи курсор на перевод, чтобы увидеть оригинал. Клик по кнопке выполняет действие на сайте.

**Как прочитать название.** Названия видео, имена авторов, комментарии и введённый текст остаются на месте. В режиме «Перевод» по умолчанию включены **Ромадзи для названий**. Наведи курсор на название или имя автора, перейди к нему клавишей Tab либо выдели в тексте страницы до 160 знаков на японском. Всплывёт примерное чтение латиницей. В именах и необычных написаниях возможны ошибки. В полях ввода и редакторах выделение пропускается. Выключи «Ромадзи для названий», чтобы оставить только перевод кнопок.

**Как вернуть японский.** Нажми **Список** или выбери язык панели **日本語**. Чтобы заодно отключить расширение от вкладки, выбери **Вернуть оригинал**, нажми **Esc** на странице или закрой панель. После смены вкладки или перезагрузки подключись заново.

**Как разобраться с одной кнопкой.** Выбери **Страница → Найти кнопки**. В «Списке» прицел покажет место на странице. «Подсказки» работают при наведении. В режиме «Указать» выбери одну подчёркнутую кнопку. Для оплаты и удаления используй «Список», потому что кнопки сайта могут сработать при клике. В этих режимах сеанс завершает кнопка «Отключить».

**Как потренироваться.** Скачай [Yomeru.html][html], открой в Chrome и выбери **RU → Страница → Потренироваться в загрузке**. В расширении есть тот же тренажёр. Аккаунт и видеофайл не нужны.

1. Нажми **動画投稿 → 動画ファイルを選択**, выбери учебный `full.mp4` и нажми **Заполнить примером**.
2. В **公開設定 → 公開** выбери **すぐに公開** для выхода сразу после обработки или **タイマー公開** для публикации по таймеру. Сверь время в Японии с местным.
3. Нажми **投稿内容を確認 → 投稿する**, затем **タグ編集 → タグをロック**, чтобы закрепить тег. В тренажёре ничего не отправляется. При закрытии черновик исчезнет. Попробуй пройти ещё раз без перевода.

**Границы перевода.** Yomeru сопоставляет подпись целиком с локальным словарём. Пропускает незнакомые элементы, неоднозначные подписи, страницы входа и оплаты. Перевод и чтение работают на устройстве без сетевых запросов. Совместимость с действующим сайтом пока не проверяли.

## Coverage & privacy

Desktop Chrome 116+. `sidePanel` opens the panel. [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) gives temporary access to the tab you choose. [scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting) runs the reader on request on supported Niconico pages. There are no permanent host permissions. The offline HTML has no access to other tabs.

The reader matches complete captions, including some placeholders and accessibility labels, in the main document. It skips unknown or conflicting labels and excludes login, account and payment routes. Embedded frames, closed shadow trees and text drawn into a video are outside its scope. **The integration tests use synthetic pages in Chromium. Live Niconico coverage is unverified.**

Only language, theme and bookmarks persist. Translation and pronunciation lookup make no network requests. Titles, creator names and selections stay in the tab. No telemetry. The local reading dictionary derives from [MeCab IPADIC](https://github.com/taku910/mecab/tree/61b90ba6e669dc2d7d533d4a80d206f3b31d52b1/mecab-ipadic). Its NAIST copyright and ICOT terms are preserved in the [header of native-data.js](extension/native-data.js#L1).

Images are processed in memory using local WebAssembly SIMD. [Tesseract.js-core](https://github.com/naptha/tesseract.js-core), [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast), Onest and Noto Sans JP ship with their notices.

[用語の修正 · Contribute · Исправления](CONTRIBUTING.md)　[Build & checks](TESTING.md)　[Changes](CHANGELOG.md)　[Checksums](https://github.com/r314tive/yomeru/releases/download/v0.4.0/SHA256SUMS.txt)

An independent project, unaffiliated with Niconico or DWANGO.

[zip]: https://github.com/r314tive/yomeru/releases/download/v0.4.0/Yomeru-0.4.0.zip
[html]: https://github.com/r314tive/yomeru/releases/download/v0.4.0/Yomeru.html
