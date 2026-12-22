# Yomeru · よめる　0.3.0

日本語 · English · Русский
Unofficial guide for ニコニコ動画. [GitHub](https://github.com/r314tive/yomeru)

## 日本語

1. ZIP を解凍し、フォルダを保管してください。PC 版 Chrome で `chrome://extensions` を開き、デベロッパー モードを有効にします。「パッケージ化されていない拡張機能を読み込む」から `manifest.json` があるフォルダを選びます。0.1 系から更新する場合は、元のフォルダの中身を新しい版に入れ替え、Yomeru を再読み込みします。
2. Yomeru のアイコンを押し、「ページ」→「動画投稿を練習」を開きます。「動画投稿」→「動画ファイルを選択」で `full.mp4` を選び、「入力例を使う」を試してください。「投稿する」を押しても練習画面からは送信されません。画面を閉じると下書きは消えます。
3. ニコニコのタブでアイコンを押し、「ページ」→「ボタンを探す」。照準アイコンで場所を確認し、「ヒント」で読み方と対訳を表示できます。クリックは通常どおり動作します。購入や削除の確認には「一覧」を使い、「終了」でガイドを止めます。実際のサイトでは未検証です。

## English

1. Keep the unzipped folder. In desktop Chrome open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select the folder containing `manifest.json`. To update from 0.1.x, replace the contents of the original folder with these files and click **Reload** on the Yomeru card.
2. Click the toolbar icon and choose **Page → Practise uploading**. Select **動画投稿 → 動画ファイルを選択 → full.mp4**, then **Use example details**. The exercise simulates **投稿する** without sending anything. Closing it clears your draft.
3. On Niconico, click the icon in the tab you want to read, then **Page → Find controls**. Use the target to locate an item. **Hints** shows readings and translations as you hover. Clicks work normally. **Pick** looks up one underlined label. Use **List** for purchases and deletion. Select **Stop** to disconnect.

## Русский

1. Распакуй ZIP в постоянную папку. В настольном Chrome открой `chrome://extensions`, включи «Режим разработчика», нажми «Загрузить распакованное расширение» и выбери папку с `manifest.json`. Если обновляешься с 0.1.x, замени содержимое прежней папки файлами из ZIP и перезагрузи расширение на карточке Yomeru.
2. Нажми значок Yomeru, затем **Страница → Потренироваться в загрузке**. Выбери **動画投稿 → 動画ファイルを選択 → full.mp4** и нажми **Заполнить примером**. В тренажёре кнопка **投稿する** ничего не отправляет. При закрытии черновик исчезнет.
3. На Niconico нажми значок Yomeru, затем **Страница → Найти кнопки**. Прицел показывает элемент на странице. В режиме «Подсказки» наведи курсор, чтобы увидеть перевод и чтение. Нажатия работают как обычно. «Указать» открывает перевод одной подчёркнутой кнопки. Для оплаты и удаления используй «Список». Нажми «Отключить», чтобы закончить. Работу на самом сайте пока не проверяли.

## Permissions & privacy

Desktop Chrome 116+. `sidePanel` opens the panel. Compared with 0.1.x, the page reader adds `activeTab` for temporary access to the selected tab and `scripting` for on-demand lookup on supported Niconico pages. No permanent host permissions. Page matching was tested on local fixtures in Chromium. Live Niconico coverage is unverified.

Only language, theme and bookmarks persist. No remote translation or telemetry. Screenshot lookup runs in memory with WebAssembly SIMD. Bundled OCR and font notices are in `ocr/` and `fonts/`.
