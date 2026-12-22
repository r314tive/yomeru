'use strict';
// A page area organizes guides. An individual guide uses dictionary keys.
(() => {
  const routes = [
    [
      'player',
      'Настроить плеер',
      'Set up the player',
      [
        [
          '再生',
          'Запусти видео. Чтобы увидеть элементы управления, наведи курсор на плеер.',
          'Start the video. Move your pointer over the player to reveal the controls.',
        ],
        ['音量', 'Проверь громкость у значка динамика.', 'Find the volume control by the speaker icon.'],
        [
          '画質',
          'В настройках плеера найди качество. При медленном соединении попробуй значение пониже.',
          'Look for quality in the player settings. Try a lower setting on a slow connection.',
        ],
        [
          '再生速度',
          'Выбери скорость. Для разбора японской речи попробуй замедлить воспроизведение.',
          'Pick a playback speed. Try slowing down spoken Japanese.',
        ],
      ],
      [
        'ミュート отключает звук. Бегущий текст настраивается отдельно.',
        'ミュート turns off the audio. Scrolling comments have separate controls.',
      ],
    ],
    [
      'talk',
      'Убрать текст поверх видео',
      'Hide scrolling comments',
      [
        [
          'コメント非表示',
          'В плеере ищи значок реплики. Эта надпись означает, что комментарии можно скрыть.',
          'Look for the speech bubble in the player. This action hides the comments.',
        ],
        [
          'コメント表示',
          'Эта кнопка снова покажет комментарии. Иногда обе функции совмещены в одном переключателе.',
          'This shows the comments again. Some players use one toggle for both actions.',
        ],
        [
          'コメントリスト',
          'Для чтения отдельных реплик открой список комментариев рядом с видео.',
          'Open the comment list beside the video to read individual messages.',
        ],
      ],
      [
        'Комментарии привязаны к моменту видео. Скрытие текста не удаляет чужие сообщения.',
        'Comments are timed to the video. Hiding them does not delete anyone’s messages.',
      ],
    ],
    [
      'filter',
      'Настроить фильтры комментариев',
      'Filter comments',
      [
        ['コメント設定', 'Открой настройки комментариев в плеере.', 'Open the player’s comment settings.'],
        [
          'NG設定',
          'Найди раздел фильтров. Сначала проверь уже добавленные правила.',
          'Find the filters and review existing rules first.',
        ],
        [
          'NGワード',
          'Если хочешь скрыть определённое слово, добавь его в фильтр. Проверь, какие ещё фразы оно может затронуть.',
          'To hide a particular word, add it to the filter. Check what other phrases it might match.',
        ],
      ],
      [
        'Чем короче слово, тем больше совпадений возможно.',
        'A very short filter may match more comments than you expect.',
      ],
    ],
    [
      'results',
      'Сузить результаты поиска',
      'Narrow a search',
      [
        ['検索', 'Введи тему или имя автора.', 'Enter a topic or creator name.'],
        [
          'タグ検索',
          'Если знаешь точную метку, попробуй поиск по тегу.',
          'If you know the exact tag, try tag search.',
        ],
        [
          '絞り込み',
          'Открой фильтры. Доступные условия зависят от раздела.',
          'Open the filters. The available options depend on the section.',
        ],
        [
          '並び替え',
          'Выбери порядок результатов, например по новизне или просмотрам.',
          'Sort the results, for example by date or views.',
        ],
      ],
      [
        'Фильтр меняет набор результатов. Сортировка меняет их порядок.',
        'A filter changes which results you see. Sorting changes their order.',
      ],
    ],
    [
      'follow',
      'Следить за автором',
      'Follow a creator',
      [
        [
          '投稿者',
          'Открой профиль автора видео и проверь имя.',
          'Open the uploader’s profile and check the name.',
        ],
        [
          'フォロー',
          'Подпишись, если хочешь видеть следующие публикации автора.',
          'Follow the creator if you want to see future posts.',
        ],
        [
          'フォロー新着',
          'В ленте подписок посмотри, что вышло недавно.',
          'Look in the following feed for recent uploads.',
        ],
      ],
      [
        'フォロー中 у имени обычно означает, что ты уже подписан.',
        'フォロー中 next to a name usually means you already follow that creator.',
      ],
    ],
    [
      'lists',
      'Добавить в плейлист',
      'Add to a playlist',
      [
        [
          'マイリストに追加',
          'На странице видео выбери добавление в плейлист. Сверь название списка.',
          'Choose the playlist action on the video page and check the list name.',
        ],
        [
          'マイページ',
          'Открой свою страницу, чтобы снова найти подборку.',
          'Open your page to find the collection again.',
        ],
        [
          'マイリスト',
          'Выбери нужный список. Перед тем как поделиться, проверь его видимость.',
          'Pick the right list and review its visibility before sharing.',
        ],
      ],
      [
        'あとで見る подойдёт, если отдельный плейлист не нужен.',
        'Use あとで見る if you just want to watch later.',
      ],
    ],
    [
      'visibility',
      'Проверить видимость видео',
      'Check video visibility',
      [
        ['投稿動画', 'В кабинете автора найди нужное видео.', 'Find the video in the creator dashboard.'],
        [
          '公開設定',
          'Открой настройки видимости и прочитай текущее значение.',
          'Open the visibility settings and read the current value.',
        ],
        [
          '非公開',
          'Обрати внимание на первый знак 非. Этот статус ограничивает просмотр.',
          'Notice the first character, 非. This status restricts viewing.',
        ],
        [
          '公開',
          'Если видишь эту надпись, проверь, это текущее значение или кнопка смены доступа.',
          'Check whether this is the current status or a button that changes access.',
        ],
      ],
      [
        '一覧非公開 относится к списку. Не делай по нему вывод о доступе к самому ролику.',
        '一覧非公開 refers to listing. Check access to the actual video separately.',
      ],
    ],
    [
      'stats',
      'Прочитать статистику',
      'Read video analytics',
      [
        [
          'ニコニコガレージ',
          'Открой кабинет автора со своей страницы.',
          'Open the creator dashboard from your page.',
        ],
        ['アナリティクス', 'Выбери аналитику и нужное видео.', 'Find analytics and choose the video.'],
        [
          '集計期間',
          'Проверь период, за который собраны данные.',
          'Check which date range the report covers.',
        ],
        ['アクセス元', 'Посмотри, откуда зрители перешли к ролику.', 'Look at where viewers came from.'],
      ],
      [
        'Сравнивай одинаковые интервалы. 累計 означает накопленный итог.',
        'Compare matching periods. 累計 is a cumulative total.',
      ],
    ],
  ];
  routes.forEach(([id, ru, en, steps, hint]) => LESSONS.push({ id, ru, en, steps, hint }));
  const order = [
    'player',
    'talk',
    'filter',
    'react',
    'results',
    'find',
    'follow',
    'save',
    'lists',
    'upload',
    'visibility',
    'timer',
    'taglock',
    'stats',
  ];
  LESSONS.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
})();
