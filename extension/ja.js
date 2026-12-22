'use strict';
const JA = Object.freeze({
  All: 'すべて',
  Saved: 'ブックマーク',
  Basics: '基本操作',
  Discovery: '動画を探す',
  Watching: '視聴',
  Comments: 'コメント',
  Community: '交流',
  Account: 'アカウント',
  Library: 'マイページ',
  Uploading: '動画投稿',
  Publishing: '公開設定',
  Dashboard: '動画管理',
  'Switch theme': 'テーマを切り替える',
  About: 'このアプリについて',
  Clear: 'クリア',
  Screenshot: '画像から',
  'Read text in an image': '画像内の文字を読み取る',
  'Search by meaning or 日本語': '日本語・英語・ロシア語で検索',
  'Find a label or task': '用語や操作を検索',
  Close: '閉じる',
  'On-device lookup': '端末内で処理',
  Page: 'ページ',
  Guides: '操作ガイド',
  Dictionary: '用語集',
  Practice: 'クイズ',
  'Player and comments': 'プレーヤーとコメント',
  'Discovery and library': '検索とマイページ',
  'Creator dashboard': '投稿・管理',
  'Go to step 1': '手順1へ',
  Practise: 'クイズに挑戦',
  'Can’t select text? ': '文字を選択できないときは、',
  'Paste a cropped screenshot.': '画像を切り抜いて貼り付けてください。',
  'All guides': 'ガイド一覧',
  'Guide ': 'ガイド ',
  'Follow the steps on Niconico. Select a label here to see how to read it.':
    '操作はニコニコの画面で行います。ここでは項目名を押すと、読み方と対訳を確認できます。',
  'Good to know': 'ヒント',
  Bookmark: 'ブックマーク',
  'Save a label with the bookmark icon. It will stay in this browser.':
    'しおりのアイコンを押すと、このブラウザに用語を保存できます。',
  'No match yet. Try a short keyword or paste a single Japanese label.':
    '一致する項目がありません。短い語句か、ボタンの表記だけで検索してみてください。',
  'Labels in image': '画像から見つかった用語',
  Results: '検索結果',
  'Only recognised labels appear here. Check them before acting.':
    '用語集にある項目のみ表示しています。操作の前に元の表記を確認してください。',
  'All labels': '用語一覧',
  'Back to step ': '戻る · 手順 ',
  'Guide · ': 'ガイド · ',
  ' · step ': ' · 手順 ',
  'Show on page': 'ページ上で表示',
  Finished: '終了',
  'Try again': 'もう一度',
  'Choose a label': 'どれを選ぶ？',
  Correct: '正解！',
  'Correct label · ': '正解は ',
  'See results': '結果を見る',
  Next: '次へ',
  'Japanese on Niconico': 'ニコニコ動画のことば',
  'Independent guide. Try “schedule”, douga or 動画. Pick a Japanese label to see its reading and meaning. Practise without affecting your account.':
    'ニコニコ動画の非公式操作ガイドです。動画、douga、video などで検索すると、読み方や英語・ロシア語の対訳を確認できます。クイズやデモはアカウントに影響しません。',
  'In the extension, Find controls looks for familiar labels on the current Niconico page. Translation and screenshot recognition run locally. Press Esc on the page to turn hints off. Check important actions against the original.':
    '拡張機能で「ボタンを探す」を押すと、開いているニコニコのページから既知の項目を探します。画像認識や対訳の表示は端末内で行います。ページ上で Esc を押すとガイドを終了できます。重要な操作は元の表記も確認してください。',
  'Add to Chrome': 'Chrome での使い方',
  'Unzip the folder. At chrome://extensions, turn on Developer mode, select Load unpacked and pick the folder with manifest.json. Click the Yomeru icon for the side panel.':
    'ZIP を解凍し、chrome://extensions でデベロッパー モードを有効にします。「パッケージ化されていない拡張機能を読み込む」から manifest.json があるフォルダを選び、Yomeru のアイコンを押します。',
  'Sources and licences': '参考資料とライセンス',
  'Desktop and mobile labels can differ. External links open only on request.':
    'パソコンとスマートフォンでは表記が異なる場合があります。リンクを押すと外部サイトが開きます。',
  'What does this button say?': '画像の文字を調べる',
  'Crop a button or short menu. Paste here with Ctrl+V or choose a file.':
    'ボタンや短いメニューの画像を Ctrl+V で貼り付けるか、ファイルを選んでください。',
  'Choose image': '画像を選択',
  'Try a sample': 'サンプルで試す',
  'Processed on this device. The image is never saved.': 'この端末内で処理します。画像は保存されません。',
  'Correct the text if needed': '読み取り結果を確認・修正',
  'Look up labels': '用語を調べる',
  'Reading the label…': '読み取り中…',
  'Choose a PNG, JPEG, BMP or WebP under 14 MB.':
    '14 MB 未満の PNG、JPEG、BMP または WebP を選んでください。',
  'Crop a smaller menu or a single button for better results.':
    'ボタン一つ分など、もう少し小さく切り抜いてください。',
  'No text is visible. Try a higher-contrast crop.':
    '文字を判別できません。背景と文字の明暗差が大きい画像をお試しください。',
  'Check the characters against the image.': '画像と読み取り結果を見比べてください。',
  'No text found. Try a larger crop.': '文字が見つかりません。少し大きく切り抜いてください。',
  'Keep the ocr folder beside the app. Try a small, clear PNG or JPEG crop.':
    'ocr フォルダがあることを確認し、文字の鮮明な PNG または JPEG でお試しください。',
  Player: '再生',
  Search: '検索',
  Chat: 'コメント',
  Studio: '投稿',
  Watch: '視聴',
  Niconico: 'ニコニコ',
  'Open Niconico and click the Yomeru toolbar icon in that tab. Then scan again.':
    'ニコニコを開いたタブで Chrome のツールバーから Yomeru を押し、もう一度お試しください。',
  'Open Niconico’s video, search or creator pages. Page hints are disabled on other sites.':
    'ニコニコの視聴、検索、動画管理ページでお試しください。他のサイトでは利用できません。',
  'The tab changed. Page hints are off.': 'タブの変更によりガイドを終了しました。',
  'Hints are off.': 'ガイドを終了しました。',
  'This is a practice page. Use the Chrome extension for live hints.':
    'ここではデモを試せます。実際のページでは Chrome 拡張機能をご利用ください。',
  'That label is gone. Open the relevant menu and refresh.':
    '項目が見つかりません。メニューを開いて一覧を更新してください。',
  'Highlighted on the page.': 'ページ上で強調表示しました。',
  'No known labels yet. Open a menu or try a cropped screenshot.':
    '該当する項目がありません。メニューを開くか、画像から検索してください。',
  Stop: '終了',
  List: '一覧',
  Hints: 'ヒント',
  Pick: '選んで調べる',
  'Choose an underlined label. Other controls may still act on the site. Esc exits.':
    '下線のある項目を選んでください。他の操作はサイトに反映される場合があります。Esc で終了します。',
  'Hover over a control on the site. Clicks still work normally.':
    'サイトのボタンにカーソルを合わせると対訳が表示されます。クリックすると通常どおり動作します。',
  'Select a label for its meaning or use the target to locate it on the page.':
    '項目を押すと解説が開きます。照準アイコンでページ上の位置を確認できます。',
  'On this page': 'ページ内の項目',
  Refresh: '更新',
  'What’s on this page?': 'このページのボタンを調べる',
  'Find Japanese controls. Switch on Hints to see translations as you hover.':
    'ニコニコの画面で日本語の項目を探せます。「ヒント」をオンにして項目にマウスを合わせると、対訳が表示されます。',
  'Scanning…': '検索中…',
  'Find controls': 'ボタンを探す',
  Demo: 'デモ',
  'See entry': '解説を見る',
  'Try the Japanese labels above. Only you perform actions on the site.':
    '上のボタンを押して対訳を確認できます。デモでは実際の操作は行われません。',
});
