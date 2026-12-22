# Yomeru · よめる

## 日本語での報告

ニコニコで見かけたボタンの表記や読み方、英訳・ロシア語訳で気になるところがあれば、[Issues](https://github.com/r314tive/yomeru/issues) で同じ報告がないか確認してから **New issue** を選んでください。日本語だけで大丈夫です。訳が思いつかなくても、どの画面で何をするボタンか分かると助かります。

**報告例**  
表記と読み　フォロー中（ふぉろーちゅう）  
場所　PC 版の投稿者プロフィール、名前の横  
気になった点　ロシア語の「Мои подписки」だと、一覧を開くボタンに見えます。  
提案　ここではすでにフォローしていることを示すので、「Вы подписаны」のほうが自然です。

投稿練習の報告には、Yomeru のバージョン、拡張機能か HTML 版か、表示言語、手順の番号、押したボタンとその結果を書いてください。実際に動画を投稿する必要はありません。

ページ上の翻訳とローマ字の読みは別の機能です。読みの報告には架空の短い例を使い、カーソルを合わせたか、キーボードで移動したか、本文を選択したかを書いてください。表示された読みと期待する読みもあると助かります。

Issue は公開されます。画像は不要です。添付する場合はボタンだけを切り抜き、名前、アイコン、コメント、入力内容、アカウント情報が写らないようにしてください。

## Contributing in English

Spotted a missing label, an odd reading or a translation that changes the meaning? Search [Issues](https://github.com/r314tive/yomeru/issues) and choose **New issue** if it hasn’t come up yet. A report in one language is enough.

**Example report**  
Label and reading　フォロー中 · ふぉろーちゅう  
Where　Desktop, next to a creator’s name on their profile  
Problem　The Russian “Мои подписки” sounds like a link to a list.  
Suggestion　“Вы подписаны” tells me I already follow this creator.

For an upload practice issue, include the Yomeru version, edition (extension or HTML), language, step number, button and what happened. Use the sample file. No real upload is needed.

For **Translate page**, include the exact control label and which language you chose. For **Rōmaji for titles**, use a short invented phrase. Include the displayed and expected readings and whether you used hover, keyboard focus or text selection. Mention if the problem appears only after a menu opens or the page updates.

Issues are public. Text alone is fine. If you include an image, crop it to the control itself. Leave out names, avatars, comments, form entries and account details.

## Как помочь по-русски

Если надписи нет в словаре, чтение вызывает сомнения или перевод сбивает с толку, поищи похожую тему в [Issues](https://github.com/r314tive/yomeru/issues). Если её ещё нет, нажми **New issue**. Можно написать по-русски. Даже без готового перевода пригодится описание того, что делает кнопка.

**Пример отчёта**  
Надпись и чтение　フォロー中 · ふぉろーちゅう  
Где видно　На компьютере, рядом с именем в профиле автора  
Что смутило　«Мои подписки» звучит как переход к списку.  
Предложение　«Вы подписаны» точнее передаёт состояние кнопки в профиле.

Если ошибка в тренажёре, укажи версию Yomeru, где возникла ошибка (расширение или HTML), язык, номер шага, кнопку и результат нажатия. Для проверки хватит учебного файла. Загружать видео на сайт не нужно.

Для ошибки в режиме «Перевод» укажи точную надпись кнопки и язык панели. Для «Ромадзи для названий» придумай короткую фразу, на которой видна ошибка. Приложи получившееся и ожидаемое чтение. Уточни, как вызвал подсказку и менялась ли страница перед этим.

Отчёт будет виден всем. Достаточно текста. Если прикладываешь скриншот, оставь только кнопку. Убери имена, аватары, комментарии, содержимое полей и данные аккаунта.

## 辞書の編集 · Editing the dictionary · Правка словаря

| File | 日本語 | English | Русский |
| --- | --- | --- | --- |
| [terms.js](extension/terms.js) | 基本用語 | Core labels | Основные надписи |
| [viewer-terms.js](extension/viewer-terms.js) | 検索・視聴・コメント | Search, playback, comments | Поиск, просмотр, комментарии |
| [creator-terms.js](extension/creator-terms.js) | 投稿・管理・アカウント | Uploads, dashboard, account | Загрузка, кабинет, аккаунт |

まず 3 ファイルで日本語の表記を検索し、既存の行を修正します。新しい用語は同じ分類の行を参考に 7 項目を入力してください。読みはひらがなで、長音符「ー」はそのまま残します。

Search all three files for the exact Japanese label. Edit the existing row or follow a nearby entry in the same category. Keep all seven fields in order. Write the reading in hiragana, keeping ー.

Сначала поищи точную японскую надпись во всех трёх файлах. Исправь существующую строку или добавь новую по образцу соседней в той же категории. Сохрани порядок семи полей. Чтение запиши хираганой, оставив знак долготы ー.

| 1 · 表記 | 2 · RU | 3 · EN | 4 · RU ヒント | 5 · EN ヒント | 6 · 分類 | 7 · 読み |
| --- | --- | --- | --- | --- | --- | --- |
| 検索 | Поиск | Search | Введи название ролика, имя автора или тему. | Type a title, creator name or topic. | `find` | けんさく |

日本語の解説も `extension/ja-terms.js` に同じ表記で追加してください。

Add a Japanese explanation under the same key in `extension/ja-terms.js`.

Добавь пояснение на японском под тем же ключом в `extension/ja-terms.js`.

## ページ上の翻訳 · In-page labels · Надписи на странице

[`extension/native-terms.js`](extension/native-terms.js)

```js
['検索', 'Поиск', 'Search'],
['動画を投稿する', 'Загрузить видео', 'Upload video', 'どうがをとうこうする'],
```

ボタンやメニューの表記全体を登録し、ロシア語訳と英訳は各 24 文字以内にしてください。基本辞書にない項目だけ、4 番目にひらがなの読みを入れます。動画タイトル、投稿者名、コメントや入力値は登録しません。

Match a whole control caption. Keep Russian and English labels within 24 characters each. Use the fourth field for a hiragana reading only when the main dictionary lacks the caption. Check for duplicates after normalising width, case and spacing. Keep titles, names, comments, account actions, payments and generic confirmations out of this table.

Добавляй надпись кнопки или меню целиком. Для русского и английского перевода отведено по 24 знака. Четвёртое поле с чтением хираганой понадобится только для надписей, которых нет в основном словаре. Проверь дубли с учётом регистра, ширины символов и пробелов. Пропускай имена, названия роликов, комментарии, операции с аккаунтом, платежи и общие подтверждения.

## ローマ字 · Rōmaji · Чтение латиницей

タイトルや本文の選択範囲の判定は [readings.js](extension/readings.js)、読みの推定は [reading-engine.js](extension/reading-engine.js) にあります。辞書を再生成する場合は MeCab IPADIC のライセンス表記を残してください。

Use [readings.js](extension/readings.js) for hover, focus and selection eligibility. Keep the 160-character limit and exclude editors. The local [reading engine](extension/reading-engine.js) estimates pronunciation. Keep the NAIST and ICOT notices at the start of [native-data.js](extension/native-data.js#L1) when rebuilding the MeCab IPADIC data with [build-lexicon.py](tools/build-lexicon.py). The `--check` option verifies the bundled data offline. Running without options downloads the pinned source archive.

В [readings.js](extension/readings.js) проверяются наведение, фокус и выделение. Сохрани предел в 160 знаков и исключения для полей ввода и редакторов. За примерное чтение отвечает [reading-engine.js](extension/reading-engine.js). При пересборке словаря MeCab IPADIC сохрани уведомления NAIST и ICOT в начале [native-data.js](extension/native-data.js#L1). Команда с `--check` проверяет словарь локально. Без аргументов скрипт скачивает архив исходников.

## ローカルテスト · Local checks · Локальная проверка

```sh
node --test tests/dictionary.test.cjs tests/lessons.test.cjs tests/native-terms.test.cjs
python tools/build-lexicon.py --check
python tests/native.py
python tests/content.py
```

[投稿練習](extension/trainer.js)を変更した場合は、[テスト環境](TESTING.md)を準備し、ZIP と HTML を作り直してから両方を確認します。

For changes to [upload practice](extension/trainer.js), follow [test setup](TESTING.md), then rebuild and check both editions.

После правок [тренажёра](extension/trainer.js) подготовь [окружение](TESTING.md), заново собери ZIP и HTML и проверь оба варианта.

```sh
python tools/build.py
python tests/trainer.py
```
