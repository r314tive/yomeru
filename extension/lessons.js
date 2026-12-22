const LESSONS = [
  {
    id: 'upload',
    ru: 'Как загрузить видео',
    en: 'How to upload a video',
    steps: [
      [
        '投稿動画',
        'Сначала проверь свои видео. На ПК список находится в マイページ → ニコニコガレージ.',
        'Check your uploads first. On desktop, go to マイページ → ニコニコガレージ.',
      ],
      [
        '下書き',
        'Загляни в черновики. Если ролик уже там, продолжи с него.',
        'Check your drafts. If the video is there, resume that draft.',
      ],
      [
        '動画投稿',
        'Если ролика нет в обоих списках, нажми 動画投稿 вверху справа в кабинете автора на Niconico.',
        'If neither list has the video, click 動画投稿 at the top right of the Niconico creator dashboard.',
      ],
      [
        '動画ファイルを選択',
        'В форме Niconico нажми 動画ファイルを選択. Перед выбором файла сверь версию и длительность.',
        'Click 動画ファイルを選択 on Niconico. Check the version and duration before choosing the file.',
      ],
      [
        'タイトル',
        'Дай ролику название. Ниже добавь описание, обложку и теги.',
        'Name the video. Add a description, thumbnail and tags.',
      ],
      [
        '投稿内容を確認',
        'Проверь доступ и время выхода. Для отправки останется шаг 投稿する.',
        'Review visibility and timing. The final submission step is 投稿する.',
      ],
    ],
    hint: [
      'Последняя пара знаков даёт подсказку. 投稿動画 заканчивается на 動画 «видео», а 動画投稿 на 投稿 «публикация».',
      'Read the last two characters. 投稿動画 ends in 動画 (video), while 動画投稿 ends in 投稿 (posting).',
    ],
  },
  {
    id: 'timer',
    ru: 'Назначить время выхода',
    en: 'Schedule a release',
    steps: [
      [
        '公開設定',
        'В форме новой загрузки открой настройки доступа.',
        'Open visibility settings on the new upload form.',
      ],
      [
        '公開',
        'Выбери открытый доступ. Время настраивается отдельно.',
        'Choose public visibility. Set the time separately.',
      ],
      [
        '公開時間設定',
        'Открой выбор времени. すぐに公開 означает «сразу».',
        'Open release timing. すぐに公開 means “right away”.',
      ],
      [
        'タイマー公開',
        'Укажи будущую дату в пределах 30 дней с загрузки файла. Сверь часовой пояс. Если время уже прошло, ролик выйдет сразу.',
        'Choose a future time within 30 days of uploading the file. Check the time zone. A time in the past releases the video immediately.',
      ],
      [
        '投稿する',
        'На последнем экране ещё раз сверь время и подтверди.',
        'On the last screen, double-check the time before submitting.',
      ],
      [
        '予約公開',
        'Найди этот статус в списке видео. Таймер уже стоит.',
        'Look for this status in your uploads. It means the timer is set.',
      ],
    ],
    hint: [
      'Таймер доступен с Premium или с 18-го уровня аккаунта. После публикации в режиме 非公開 добавить таймер нельзя.',
      'Scheduling requires Premium or account level 18+. Once you post privately with 非公開, you can’t add a timer.',
    ],
  },
  {
    id: 'taglock',
    ru: 'Закрепить тег',
    en: 'Lock a tag',
    steps: [
      [
        'タグ編集',
        'На странице своего видео открой редактор тегов. На ПК он под названием.',
        'Open the tag editor on your video page. On desktop, look under the title.',
      ],
      [
        'タグ',
        'Найди нужную метку или добавь её. Сверь написание.',
        'Find the tag or add it if it’s missing. Check the spelling.',
      ],
      [
        'タグをロック',
        'Выбери тег и закрепи его. На ПК ищи значок замка.',
        'Select the tag and lock it. On desktop, look for a padlock.',
      ],
      [
        'タグロック',
        'Закрытый замок означает, что зрители не смогут убрать эту метку.',
        'A closed padlock means viewers can’t remove this tag.',
      ],
    ],
    hint: [
      'Видишь タグロックを解除? Это действие снимает защиту. Если хочешь сохранить тег, всё уже готово.',
      'See タグロックを解除? That unlocks the tag. If you want it to stay locked, you’re done.',
    ],
  },
  {
    id: 'find',
    ru: 'Найти музыку по тегу',
    en: 'Find music by tag',
    steps: [
      [
        '検索',
        'Открой поиск. Для примера возьмём вокальные каверы.',
        'Open search. Let’s find some vocal covers.',
      ],
      [
        '歌ってみた',
        'Введи это выражение без решётки и запусти поиск.',
        'Enter this phrase without a hash sign and run the search.',
      ],
      [
        'タグ',
        'В результатах выбери поиск по метке. Так попадутся и ролики без этих слов в названии.',
        'Switch to tag results to include videos whose titles don’t contain the phrase.',
      ],
      [
        '投稿者',
        'Понравился голос? Нажми на имя под роликом, чтобы открыть профиль того, кто его загрузил.',
        'Like the voice? Select the uploader’s name to explore their profile.',
      ],
    ],
    hint: [
      'Если помнишь только пару слов из названия, выбери キーワード. Для точной метки подходит タグ.',
      'Use キーワード for a few words from the title. Use タグ for a specific tag.',
    ],
  },
  {
    id: 'save',
    ru: 'Сохранить на потом',
    en: 'Save for later',
    steps: [
      [
        'あとで見る',
        'Нет времени досмотреть? Отложи видео в отдельную очередь.',
        'Short on time? Put the video in your watch-later queue.',
      ],
      [
        'マイリスト',
        'Для постоянной подборки добавь ролик в свой плейлист. Можно сразу начать с этого шага.',
        'For a lasting collection, add it to a playlist. You can go straight to this step.',
      ],
      [
        '視聴履歴',
        'Забыл сохранить то, что смотрел вчера? Загляни в историю просмотров.',
        'Forgot to save something you watched yesterday? Check your watch history.',
      ],
    ],
    hint: [
      'В マイリスト ты собираешь ролики разных авторов. В シリーズ автор сам задаёт порядок своих видео.',
      'A マイリスト can mix creators. In a シリーズ, one creator orders their own videos.',
    ],
  },
  {
    id: 'react',
    ru: 'Оценить ролик или реплику',
    en: 'Like a video or comment',
    steps: [
      [
        'いいね！',
        'Чтобы поддержать сам ролик, выбери лайк у видео.',
        'Use the video’s like button to show you enjoyed the upload.',
      ],
      [
        'コメント',
        'Если понравилась конкретная шутка, найди её в комментариях.',
        'If a particular joke made you laugh, find it in the comments.',
      ],
      [
        'ニコる',
        'Выбери эту реакцию у нужной реплики. Лайк получит комментарий.',
        'Use this reaction on the line you liked. It goes to that comment.',
      ],
    ],
    hint: [
      'うぽつ в начале видео — зрители благодарят автора за загрузку. Это зрительский сленг.',
      'At the start of a video, うぽつ is viewer slang for “Thanks for uploading!”',
    ],
  },
];

const QUIZ = [
  {
    q: [
      'Связь оборвалась сразу после нажатия «投稿する». Где проверить, принят ли ролик?',
      'Your connection dropped just after you clicked 投稿する. Where can you check whether the submission went through?',
    ],
    options: ['動画投稿', '投稿動画', '視聴履歴'],
    correct: 1,
    why: [
      '投稿動画 открывает твои видео. 動画投稿 начинает новую загрузку.',
      '投稿動画 lists your uploads. 動画投稿 starts a new one.',
    ],
  },
  {
    q: [
      'Список роликов и черновики пусты. Как начать загрузку первого клипа?',
      'Your uploads and drafts are empty. How do you start uploading your first clip?',
    ],
    options: ['動画投稿', '投稿動画', '投稿者'],
    correct: 0,
    why: [
      'У 動画投稿 в конце 投稿 — действие «публикация». 投稿者 означает автора.',
      '動画投稿 ends in 投稿, the act of posting. 投稿者 means the uploader.',
    ],
  },
  {
    q: [
      'Описание ещё сырое. Хочешь вернуться завтра и закончить оформление. Что выбрать?',
      'You want to finish writing the description tomorrow. Which option keeps your work in progress?',
    ],
    options: ['非公開', '投稿する', '下書き保存'],
    correct: 2,
    why: [
      '下書き保存 сохраняет черновик. У него есть срок хранения. 非公開 означает приватную публикацию.',
      '下書き保存 saves a draft that can expire. 非公開 is a private post.',
    ],
  },
  {
    q: [
      'Клип должен выйти в пятницу в 20:00 без эфира. Что выбрать в форме?',
      'The clip should go live on Friday at 8 pm without a watch party. What do you choose in the form?',
    ],
    options: ['予約公開', 'タイマー公開', 'ライブ公開'],
    correct: 1,
    why: [
      'Таймер задают через タイマー公開. Позже в списке появится статус 予約公開.',
      'Set the time with タイマー公開. The uploads list will then show 予約公開.',
    ],
  },
  {
    q: [
      'Дата уже введена и форма отправлена. Какая надпись у ролика подтверждает, что он ждёт своего часа?',
      'You set a date and submitted the form. Which status confirms that the video is waiting for release?',
    ],
    options: ['予約公開', '審査中', 'タイマー公開'],
    correct: 0,
    why: [
      '予約公開 подтверждает отложенный выход. 審査中 сообщает о проверке платформой.',
      '予約公開 confirms the schedule. 審査中 means the platform is reviewing the video.',
    ],
  },
  {
    q: [
      'Хочешь впервые показать записанный клип в эфире вместе со зрителями. Какой режим подойдёт?',
      'You want viewers to watch a prerecorded clip together in a live broadcast at release. Which mode fits?',
    ],
    options: ['すぐに公開', 'タイマー公開', 'ライブ公開'],
    correct: 2,
    why: [
      'ライブ公開 добавляет совместный просмотр. Обычный таймер задаёт время выхода.',
      'ライブ公開 adds a live watch party. A standard timer just schedules release.',
    ],
  },
  {
    q: [
      'Зритель прислал рабочую ссылку на ролик, которого нет в списке профиля автора. Какой статус это объясняет?',
      'A viewer shared a working video link, yet the video is missing from the creator’s profile list. Which status explains this?',
    ],
    options: ['一覧非公開', '非公開', '下書き'],
    correct: 0,
    why: [
      '一覧 означает «список». 一覧非公開 скрывает видео из списка, а 非公開 оставляет доступ только автору.',
      '一覧 means “list”. 一覧非公開 hides the video from that list. 非公開 limits viewing to the uploader.',
    ],
  },
  {
    q: [
      'У фестивального тега уже стоит замок. Какое действие случайно снимет защиту?',
      'A festival tag already has a padlock. Which action would remove its protection?',
    ],
    options: ['タグ編集', 'タグをロック', 'タグロックを解除'],
    correct: 2,
    why: [
      '解除 означает «снять». Чтобы оставить тег закреплённым, ничего менять не нужно.',
      '解除 means “release”. If the tag should stay locked, leave it as it is.',
    ],
  },
  {
    q: [
      'Тебе нужны все ролики с меткой жанра, даже если его название не упомянуто в заголовке. Какой поиск выбрать?',
      'You want videos marked with a genre even if the title never mentions it. Which search mode fits?',
    ],
    options: ['キーワード', 'タグ', 'ランキング'],
    correct: 1,
    why: [
      'タグ ищет по меткам. キーワード удобно для слов из названия.',
      'タグ searches by tag. キーワード helps when you remember words from the title.',
    ],
  },
  {
    q: [
      'До конца поездки две минуты, а концерт идёт час. Как быстро отложить его до вечера?',
      'Your train arrives in two minutes, but the concert is an hour long. Where can you queue it for tonight?',
    ],
    options: ['あとで見る', 'シリーズ', '視聴履歴'],
    correct: 0,
    why: [
      'あとで見る — отдельная очередь. В 視聴履歴 находятся уже просмотренные видео.',
      'あとで見る is the watch-later queue. 視聴履歴 shows videos you played before.',
    ],
  },
  {
    q: [
      'Собираешь в одну подборку каверы пяти исполнителей. Что использовать?',
      'You want one collection of covers by five different singers. What should you use?',
    ],
    options: ['シリーズ', 'フォロー', 'マイリスト'],
    correct: 2,
    why: [
      'В マイリスト ты сам выбираешь видео разных авторов. シリーズ составляет автор из своих роликов.',
      'Your マイリスト can mix creators. A シリーズ groups a creator’s own uploads.',
    ],
  },
  {
    q: [
      'На дропе по экрану пролетела смешная фраза. Как отметить именно её?',
      'A funny line flew across the screen when the beat dropped. How do you like that specific line?',
    ],
    options: ['共有', 'ニコる', 'いいね！'],
    correct: 1,
    why: [
      'ニコる относится к реплике зрителя. いいね！ относится к ролику.',
      'ニコる reacts to a viewer’s comment. いいね！ likes the video.',
    ],
  },
  {
    q: [
      'Трек понравился целиком. Хочешь оставить одну реакцию под самим видео. Что нажать?',
      'You loved the whole track. Which button gives the video itself a like?',
    ],
    options: ['ニコる', 'フォロー', 'いいね！'],
    correct: 2,
    why: [
      'いいね！ поддерживает ролик. フォロー оформляет подписку на автора.',
      'いいね！ likes the video. フォロー follows its creator.',
    ],
  },
  {
    q: [
      'В начале клипа зрители благодарят автора за загрузку. Какое короткое слово ты, скорее всего, увидишь?',
      'Viewers are thanking the creator for uploading the clip. Which short expression might you see?',
    ],
    options: ['うぽつ', '弾幕', 'ニコる'],
    correct: 0,
    why: [
      'うぽつ — неформальное «спасибо за загрузку». 弾幕 называют целую стену комментариев.',
      'うぽつ is an informal thank-you. 弾幕 describes a wall of comments.',
    ],
  },
  {
    q: [
      'Вчера послушал отличный ремикс, но не запомнил название и ничего не сохранил. Где искать?',
      'Yesterday you played a great remix, forgot its title and never saved it. Where should you look?',
    ],
    options: ['投稿動画', '視聴履歴', 'あとで見る'],
    correct: 1,
    why: [
      '視聴履歴 хранит историю просмотров. В あとで見る попадают ролики, которые ты сам отложил.',
      '視聴履歴 is your watch history. あとで見る only includes videos you saved for later.',
    ],
  },
];
