# Yomeru 0.1.0 · よめる

Независимый русско-английский справочник по японским надписям Niconico. Работает локально. Для установки не нужен аккаунт на сайте.

## Установка в Chrome на компьютере

1. Распакуй ZIP. Сохрани папку Yomeru там, где она сможет остаться.
2. В адресной строке Chrome открой `chrome://extensions` и включи «Режим разработчика».
3. Нажми «Загрузить распакованное расширение». Выбери папку, где лежит `manifest.json`.
4. В меню расширений закрепи Yomeru и нажми его значок. Откроется боковая панель. Вверху переключаются русский и английский языки.

Если удобнее без установки, открой файл `index.html` в Chrome рядом с остальными файлами папки. Нужен актуальный браузер с поддержкой WebAssembly SIMD. Для боковой панели нужен Chrome 116 или новее.

## За минуту

- Введи «как выложить видео», 投稿 или toukou. Нажми на результат, чтобы увидеть произношение и пояснение.
- Запомни одну пару. 投稿動画 заканчивается на «видео» и ведёт к списку. 動画投稿 заканчивается на «публикация» и открывает загрузку.
- Выбери «Маршруты», чтобы разобрать процесс по шагам. В «Практике» можно без риска ошибаться.
- Если надпись не выделяется, вырежи одну кнопку или короткое меню и вставь изображение в панель с помощью Ctrl+V. Подойдёт и файл PNG, JPEG, BMP или WebP. Проверь распознавание и нажми «Разобрать надписи».
- Снимай японский текст горизонтально, по возможности на однотонном фоне. Используй фрагменты до 2,2 млн пикселей. Справочник ищет знакомые элементы интерфейса. Незнакомые фразы могут быть пропущены, а распознавание может ошибиться. Перед оплатой, удалением и публикацией сверяй исходную надпись.
- Язык, тема и избранное остаются в локальном хранилище браузера. Поиск, снимки и ответы на вопросы не отправляются и не сохраняются приложением. Внешние ссылки в справке открываются только по твоему действию.

## English

Yomeru is an independent Russian and English guide to Japanese Niconico labels. Unzip the folder, open `chrome://extensions`, enable Developer mode, click Load unpacked and select the directory containing `manifest.json`. Pin Yomeru and click its icon. Alternatively, open index.html in Chrome and keep the folder together. Chrome 116+ supports the extension. The OCR engine needs WebAssembly SIMD.

Search in English, Russian, Japanese or romaji. Choose a guide or practise using the simulated questions. Paste a cropped image into the panel or choose a file. For best recognition, use one Japanese button or a short menu in horizontal text. Review the OCR result, then look up labels. This dictionary covers selected controls. Some labels vary by device and site version. Double-check critical actions on the actual site.

## Local processing and sources

The only extension permission is sidePanel. There are no content scripts, host permissions, automatic page actions, account connections, analytics or remote model requests. Images are processed in memory. The app keeps language, theme and bookmarks in localStorage. It does not persist screenshots or searches. Links in the help panel are optional external resources. Open the info button for the reference list.

The original guide code is in plain JavaScript, CSS and HTML. No build is needed for the unpacked extension. The fonts include Onest and a subset of Noto Sans JP, licensed under the SIL OFL in fonts/. The offline OCR uses Tesseract.js-core and the tessdata_fast Japanese model. The distribution notices and download locations are in ocr/NOTICES.txt.

Yomeru is an independent project. It has no affiliation with Niconico or DWANGO.
