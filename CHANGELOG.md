# [0.4.0](https://github.com/r314tive/yomeru/releases/tag/v0.4.0)

## 日本語

- 英語・ロシア語の表示に切り替えると、対応するボタンやメニューをページ上で翻訳できます。カーソルを合わせると元の表記が分かります。日本語表示に戻すか「List」を選ぶと翻訳が解除され、ページ上で Esc を押すと接続が終了します。
- 動画タイトルや投稿者名にカーソルを合わせるか、本文中の日本語を 160 文字まで選択すると、推定した読みがローマ字で表示されます。読みの表示だけをオフにできます。コメントや入力内容は書き換えません。
- MeCab IPADIC を基にした辞書を同梱しました。翻訳と読みの推定は端末内で行い、0.3.0 から権限の追加はありません。

## English

- **Page → Translate page** temporarily replaces known Japanese controls with English or Russian labels. Hover to see the original. **List** restores the labels. **Restore original** or **Esc** on the page also disconnects.
- **Rōmaji for titles** shows an approximate reading when you hover over or focus a video title or creator name, or select up to 160 Japanese characters on the page. It starts on and can be switched off independently. Titles, comments and typed text stay intact.
- The reader uses a local dictionary derived from MeCab IPADIC. Translation and reading lookup make no network requests and use the same permissions as 0.3.0.

## Русский

- **Страница → Перевести страницу** временно меняет знакомые кнопки и меню на русские или английские. Наведи курсор на перевод, чтобы увидеть оригинал. **Список** вернёт японские надписи. **Вернуть оригинал** или **Esc** на странице заодно завершит сеанс.
- **Ромадзи для названий** показывают примерное чтение латиницей. Наведи курсор на название ролика или имя автора, перейди к нему клавишей Tab либо выдели в тексте страницы до 160 знаков на японском. Подсказка включена по умолчанию и отключается отдельно. Названия, комментарии и введённый текст сохраняются.
- В комплекте локальный словарь на основе MeCab IPADIC. Перевод и чтение работают без сетевых запросов. Разрешения остались такими же, как в 0.3.0.

# 0.3.0

## 日本語

- 「ページ」→「動画投稿を練習」で、ファイル選択からタグのロックまでを 6 ステップで体験できます。下書きの再開、予約日時の確認、ヒントなしでの再挑戦もできます。練習中の入力は画面を閉じると消えます。
- 5 つのサンプル画面で、ページ上のガイドと同じ仕組みでボタンを探せます。「投稿」→「ヒント」で「投稿動画」と「動画投稿」を比べてみてください。各画面から手順を開けます。
- ページの配色に合わせてヒントを表示し、メニューの開閉やページ内の移動に合わせて案内を更新します。選択したボタンの文字が見づらい問題と、画像認識をすぐ開き直すと結果が消える問題を修正しました。

## English

- **Page → Practise uploading** takes you from choosing a sample file to locking a tag in six steps. Resume a draft, check Japan time against local time, or try again without hints. Closing the exercise clears your entries.
- All five sample screens use the page reader’s label matching and link to a guide. Try **Studio → Hints** to compare 投稿動画 and 動画投稿.
- Hints follow the page palette. Open dictionary cards update when menus change, and the reader follows navigation within a page. Fixed low contrast on selected controls and lost results when reopening image lookup immediately.

## Русский

- **Страница → Потренироваться в загрузке**. Шесть шагов от выбора учебного файла до закрепления тега. Можно вернуться к черновику, сверить японское время с местным и повторить упражнение без перевода. При закрытии тренажёра введённые данные исчезают.
- На пяти учебных экранах работает тот же поиск надписей, что и в режиме чтения страницы. Из каждого примера можно открыть инструкцию. Попробуй **Автор → Подсказки** и сравни 投稿動画 с 動画投稿.
- Цвет подсказок подстраивается под страницу. Открытая карточка в словаре обновляется при изменении меню, а панель отслеживает переходы внутри страницы. Исправили контраст выбранной кнопки и потерю результата при быстром повторном открытии скриншота.

[Setup](README.md) · [Scope and checks](TESTING.md)
