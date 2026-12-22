# Yomeru · よめる　0.4.0

日本語 · English · Русский
Unofficial guide for ニコニコ動画. [Guide](https://github.com/r314tive/yomeru/tree/v0.4.0) · [Release](https://github.com/r314tive/yomeru/releases/tag/v0.4.0)

## 日本語

1. ZIP を解凍し、フォルダを保管してください。PC 版 Chrome で `chrome://extensions` を開き、デベロッパー モードを有効にします。「パッケージ化されていない拡張機能を読み込む」から `manifest.json` があるフォルダを選びます。更新時は元のフォルダの中身を入れ替え、Yomeru を再読み込みします。
2. Yomeru のアイコンを押し、「ページ」→「動画投稿を練習」を開きます。「動画投稿」→「動画ファイルを選択」で `full.mp4` を選び、「入力例を使う」を試してください。「投稿する」を押しても練習画面からは送信されません。画面を閉じると下書きは消えます。
3. ニコニコのタブでアイコンを押し、「ページ」→「ボタンを探す」。照準アイコンで場所を確認し、「ヒント」で読み方と対訳を表示できます。クリックは通常どおり動作します。購入や削除の確認には「一覧」を使い、「終了」でガイドを止めます。実際のサイトでは未検証です。
4. 「EN」→「Page」→「Translate page」または「RU」→「Страница」→「Перевести страницу」で、対応するボタンやメニューの表記が変わります。動画タイトルや投稿者名にカーソルを合わせるか、本文中の日本語を 160 文字まで選択すると、推定した読みがローマ字で表示されます。入力欄は対象外です。「Rōmaji for titles」で読みの表示だけをオフにできます。元の表記に戻すには「List」、接続も終了するにはページ上で Esc を押します。

## English

1. Keep the unzipped folder. In desktop Chrome open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select the folder containing `manifest.json`. To update, replace the contents of the original folder and click **Reload** on the Yomeru card.
2. In your Niconico tab, click the Yomeru icon and choose **EN → Page → Translate page**. Recognised buttons and menus switch to English. Hover for the original. Clicks still work on the site.
3. Video titles, creator names, comments and typed text stay intact. Hover over a title or creator name, focus it with Tab, or select up to 160 Japanese characters in ordinary page text. **Rōmaji for titles** shows an approximate reading. It starts on and can be turned off separately. Editors and form fields are excluded.
4. **List** restores Japanese labels while keeping the panel connected. **Restore original**, **Esc** on the page or closing the panel disconnects. To look up one control, use **Page → Find controls → Hints**.
5. To practise offline, choose **Page → Practise uploading**. Select **動画投稿 → 動画ファイルを選択 → full.mp4**, then **Use example details**. The exercise simulates **投稿する** without sending anything. Closing it clears your draft.

## Русский

1. Распакуй ZIP в постоянную папку. В настольном Chrome открой `chrome://extensions`, включи «Режим разработчика», нажми «Загрузить распакованное расширение» и выбери папку с `manifest.json`. Для обновления замени содержимое прежней папки файлами из ZIP и перезагрузи расширение на карточке Yomeru.
2. На вкладке Niconico нажми значок Yomeru и выбери **RU → Страница → Перевести страницу**. Знакомые кнопки и меню станут русскими. Наведи курсор на перевод, чтобы увидеть оригинал. Кнопки сайта работают как обычно.
3. Названия видео, имена авторов, комментарии и введённый текст сохраняются. Наведи курсор на название или имя, перейди к нему клавишей Tab либо выдели до 160 знаков японского текста на странице. Появится примерное чтение латиницей. В полях ввода и редакторах подсказка не появляется. Чтобы отключить её, нажми **Ромадзи для названий**.
4. **Список** возвращает японские надписи и сохраняет подключение. Для отключения выбери **Вернуть оригинал**, нажми **Esc** на странице или закрой панель. Для подсказки у отдельной кнопки выбери **Страница → Найти кнопки → Подсказки**.
5. Открой **Страница → Потренироваться в загрузке**, выбери **動画投稿 → 動画ファイルを選択 → full.mp4** и нажми **Заполнить примером**. В тренажёре кнопка **投稿する** ничего не отправляет. При закрытии черновик исчезнет.

## Permissions & privacy

Desktop Chrome 116+. Permissions are unchanged from 0.3.0. `sidePanel` opens the panel, `activeTab` grants temporary access to the chosen tab and `scripting` runs the reader on request. No permanent host permissions. The reader skips unknown or conflicting labels, login and payment routes, embedded frames and text drawn into video. The integration tests use local pages. Live Niconico coverage is unverified.

Only language, theme and bookmarks persist. Translation and reading lookup make no network requests. There is no telemetry. The local dictionary is derived from MeCab IPADIC. Its NAIST copyright and ICOT terms are at the start of [native-data.js](native-data.js). Screenshot lookup runs in memory with WebAssembly SIMD. Bundled OCR and font notices are in `ocr/` and `fonts/`.
