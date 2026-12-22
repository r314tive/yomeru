// Classic script. Only the tables in terms.js are required.
// Both search functions return references to the original seven-field records.
function romaji(text) {
  return yomeruDictionary.read(text);
}
function lookup(query) {
  return yomeruDictionary.find(query);
}
function parseLabels(text) {
  return yomeruDictionary.labels(text);
}

const yomeruDictionary = (() => {
  const kana = (s) =>
    String(s ?? '')
      .normalize('NFKC')
      .replace(/[ァ-ヶ]/gu, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const syllables = {};
  for (const [letters, sounds] of [
    ['あいうえお', 'a i u e o'],
    ['ぁぃぅぇぉ', 'a i u e o'],
    ['かきくけこ', 'ka ki ku ke ko'],
    ['がぎぐげご', 'ga gi gu ge go'],
    ['さしすせそ', 'sa shi su se so'],
    ['ざじずぜぞ', 'za ji zu ze zo'],
    ['たちつてと', 'ta chi tsu te to'],
    ['だぢづでど', 'da ji zu de do'],
    ['なにぬねの', 'na ni nu ne no'],
    ['はひふへほ', 'ha hi fu he ho'],
    ['ばびぶべぼ', 'ba bi bu be bo'],
    ['ぱぴぷぺぽ', 'pa pi pu pe po'],
    ['まみむめも', 'ma mi mu me mo'],
    ['やゆよ', 'ya yu yo'],
    ['ゃゅょ', 'ya yu yo'],
    ['らりるれろ', 'ra ri ru re ro'],
    ['わゐゑをんゔ', 'wa i e o n vu'],
  ]) {
    const values = sounds.split(' ');
    [...letters].forEach((letter, i) => {
      syllables[letter] = values[i];
    });
  }
  for (const [c, stem] of Object.entries({
    き: 'ky',
    ぎ: 'gy',
    し: 'sh',
    じ: 'j',
    ち: 'ch',
    ぢ: 'j',
    に: 'ny',
    ひ: 'hy',
    び: 'by',
    ぴ: 'py',
    み: 'my',
    り: 'ry',
  })) {
    syllables[c + 'ゃ'] = stem + 'a';
    syllables[c + 'ゅ'] = stem + 'u';
    syllables[c + 'ょ'] = stem + 'o';
  }
  Object.assign(syllables, {
    ふぁ: 'fa',
    ふぃ: 'fi',
    ふぇ: 'fe',
    ふぉ: 'fo',
    ふゅ: 'fyu',
    うぃ: 'wi',
    うぇ: 'we',
    うぉ: 'wo',
    ゔぁ: 'va',
    ゔぃ: 'vi',
    ゔぇ: 've',
    ゔぉ: 'vo',
    しぇ: 'she',
    じぇ: 'je',
    ちぇ: 'che',
    てぃ: 'ti',
    でぃ: 'di',
    てゅ: 'tyu',
    でゅ: 'dyu',
    とぅ: 'tu',
    どぅ: 'du',
    つぁ: 'tsa',
    つぃ: 'tsi',
    つぇ: 'tse',
    つぉ: 'tso',
  });
  function read(text) {
    // The direction particle へ in 次へ is pronounced "e".
    const src = kana(text).replace(/^(つぎ|まえ)へ$/u, '$1え');
    let output = '',
      double = false;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (ch === 'っ') {
        double = true;
        continue;
      }
      if (ch === 'ー') {
        output += output.match(/[aeiou]$/)?.[0] ?? '';
        continue;
      }
      const pair = i + 1 < src.length && syllables[src.slice(i, i + 2)];
      const next = pair || syllables[ch] || ch;
      if (pair) i++;
      if (double && /^[bcdfghjklmnpqrstvwxyz]/.test(next)) {
        output += next.startsWith('ch') ? 't' : next[0];
      }
      double = false;
      output += next;
      if (ch === 'ん' && /[あいうえおやゆよ]/.test(src[i + 1])) output += "'";
    }
    return output;
  }

  // Keep the search vocabulary separate from translations shown in the UI.
  const aliases = {
    検索: 'найти|искать|найти видео|поиск видео|искать видео|find|search videos|find video|строка поиска|поле поиска',
    キーワード: 'ключевое слово|по словам|по названию|keyword search|keywords',
    タグ: 'тег|тэг|теги|тэги|хештег|хэштег|поиск по тегу|искать по тегу|tag search|hashtag|tags|タグ検索|поиск по тегам|найти по тегу|тегу|тегам|тегов|по тегам|по тэгам|search by tag',
    ランキング: 'топ|популярное|чарт|тренды|ranking|top|trending|charts',
    関連動画: 'похожее|рекомендации|рекомендованные|похожие ролики|suggested|related|similar videos',
    投稿者: 'кто выложил|канал автора|создатель|автор ролика|автор|creator|author|uploaded by',
    歌ってみた: 'кавер|каверы|перепевка|перепели|utaite|cover|covers',
    再生: 'плей|смотреть видео|запустить видео|включить ролик|посмотреть|playback|watch',
    再生速度:
      'скорость видео|ускорить|замедлить|быстрее|медленнее|скорость воспроизведения|speed|slow down|speed up',
    コメント:
      'коммент|комменты|комментарий|написать комментарий|комментировать|бегущая строка|comment|danmaku comments|комментировать видео|коменты|комментариев|комментариях|commenting',
    コメント表示: 'включить комментарии|показать комментарии|текст поверх видео|turn on comments|toggle comments',
    コメント非表示:
      'убрать комменты|без комментариев|закрыть комментарии|выключить комментарии|как убрать комментарии|спрятать комменты|скрыть комментарии|отключить комменты|убрать текст|убрать бегущую строку|turn off comments|hide comments|disable danmaku|hide danmaku|コメント非表示|отключить комментарии|как выключить комментарии|выключить комменты|спрятать комментарии|убрать бегущие комментарии|отключить бегущую строку|выключить чат|mute comments|remove comments|disable comments|turn off scrolling comments',
    弾幕: 'даммаку|данмаку|поток комментариев|ливень комментариев|завеса|комментарии на весь экран|danmaku|danmu|wall of comments',
    NG設定:
      'черный список|фильтр|фильтр слов|заблокировать комментатора|скрыть слово|блокировка|mute|block user|block words|filter|ng settings',
    'いいね！': 'оценить ролик|оценить видео|лайк|лайкнуть|нравится|сердце|поставить лайк|like|likes|heart',
    ニコる:
      'оценить реплику|оценить комментарий|лайк коммента|лайкнуть комментарий|понравился комментарий|like comment|comment reaction|nicoru',
    共有: 'ссылка|скопировать ссылку|поделиться видео|отправить другу|copy link|share link',
    ビデオクリップ: 'отрывок|клип|фрагмент|вырезка|clip|share clip|クリップ',
    マイリスト:
      'в избранное|добавить в плейлист|мои списки|мои плейлисты|избранное|майлист|сохранить видео|mylist|my list|playlists|favorites|favourites|save video|плейлисты|добавить в избранное|добавить видео в плейлист|плейлистах|save to list|save to playlist',
    あとで見る:
      'потом|на потом|позже|сохранить на потом|сохранить видео на потом|save for later|отложить просмотр|посмотреть позже|посмотреть потом|смотреть потом|очередь просмотра|later|watch it later|watchlater|queue',
    シリーズ: 'серия|серии|все части|эпизоды|порядок серий|series|episodes',
    視聴履歴: 'история|недавно смотрел|история видео|просмотренные|history|recently watched',
    フォロー:
      'подписка|подписка на автора|подписаться на канал|подписаться на автора|фоллоу|subscription|subscribe|follow creator|подписаться на человека|как подписаться|следить за автором',
    フォロー中: 'мои подписки|подписки|подписан|уже подписан|subscriptions|followed accounts',
    ニコレポ: 'лента|новости подписок|новости|новые видео подписок|feed|activity|updates|nicorepo',
    マイページ: 'личный кабинет|моя страница|мой профиль|профиль|аккаунт|profile|account|mypage',
    ニコニコガレージ:
      'гараж|студия|панель автора|управление видео|кабинет|студия автора|garage|nico garage|niconico garage|studio|dashboard|manage uploads|никогараж|нико гараж|никонико гараж|niconico studio',
    投稿動画:
      'мои ролики|мои публикации|мои загрузки|загруженные видео|список моих видео|мои посты|my videos|my posts|uploaded videos|загруженное видео|загруженные ролики|список загруженных роликов|где мои видео|загруженных видео|мои видосы|uploaded|where are my videos|my uploaded videos',
    動画投稿:
      'как выложить видео|залить ролик|выложить ролик|выложить видео|залить видео|загрузить ролик|выложить|опубликовать видео|опубликовать ролик|выложить клип|залить|заливка|загрузка|загрузить|добавить видео|постить|запостить видео|upload|upload video|post video|publish video|new upload|動画を投稿する|動画を投稿|публикация ролика|загружать видео|выкладывать ролики|выкладывать|загружать|залить видос|загрузка видео|кнопка загрузки|выкладываю|добавить ролик|загрузить видос|uploading video|uploading|upload a new video|post a video|send a video',
    動画ファイルを選択:
      'выбрать файл|открыть файл|выбор файла|прикрепить видео|choose file|select file|select video|browse files|attach video',
    タイトル: 'заголовок|имя ролика|название видео|video title',
    説明文:
      'описание видео|описание ролика|ссылки|описание к видео|таймкоды|описание под видео|timestamps|credits|video description',
    サムネイル: 'превью|миниатюра|картинка|обложка|заставка|кадр|постер|preview|cover|thumbnail image',
    ジャンル: 'жанр|раздел|genre',
    下書き: 'черновики|мои черновики|drafts|my drafts|в черновиках|черновиках|искать черновики',
    下書き保存:
      'сохранить черновик на потом|в черновик|отложить в черновики|сохранить как черновик|save as draft|draft save|сохранить в черновиках|сохранить в черновики|сохранить в черновик',
    公開設定:
      'кто видит|настройки видимости|видимость|доступность|приватность|права доступа|privacy|visibility|who can see|видимость ролика|настроить приватность|кто видит видео|кому видно видео|change privacy|video visibility',
    公開: 'публичный|публично|общедоступно|для всех|открыть доступ|видно всем|public video|everyone|показать всем|открыть для всех|публичный доступ|make public',
    非公開:
      'не видно видео|почему видео не видно|невидимо|приватный|приватно|приватное видео|скрыть видео|спрятать видео|убрать видео из доступа|мои видео не видны|не видно ролик|видео не видно|ролик не видно|ролик скрыт|не видно ролика|невидимо другим|закрытый доступ|только я|только мне|никто не видит|private video|video not visible|only me|hide video|invisible|закрытая публикация|скрыть от всех|закрыть доступ|никому не показывать|доступ только мне|не видно другим|не виден ролик|почему нет моего ролика|не вижу видео|видно только мне|никто не видит видео|приватный ролик|скрыть ролик|только себе|make private|make video private|private release|no one can see my video|nobody can see my video|private mode|video private',
    公開時間設定:
      'дата публикации|время публикации|время выхода|выбрать время|время|дата|publication date|release date|release time|timing',
    すぐに公開:
      'выпустить сейчас|сразу|сейчас|опубликовать сейчас|мгновенно|сразу выложить|now|release now|immediate',
    タイマー公開:
      'таймер|таймер публикации|не выкладывать сразу|отложить|отложить публикацию|отложить видео|отложенная загрузка|отложенная публикация видео|отложка|поставить таймер|запланировать|запланировать видео|по расписанию|поставить в очередь|запланировать публикацию|запостить позже|выложить позже|выложить потом|опубликовать потом|опубликовать позже|опубликовать видео позже|опубликовать видео потом|назначить время выхода|назначить время|отложить пост|отложенный пост|schedule|timer|schedule post|schedule video|publish later|delayed release|выпустить позже|не хочу публиковать сразу|опубликовать по таймеру|запланировать выпуск видео|запланировать пост|публикация по таймеру|как поставить на таймер|отложенный выпуск|set a timer|set timer|schedule a video|schedule a post',
    ライブ公開: 'премьера|эфир|лайв|совместный просмотр|premiere|watch party',
    投稿内容を確認:
      'предпросмотр публикации|проверить пост|сверить публикацию|review before posting|check post',
    投稿する: 'опубликовать|выпустить|подтвердить пост|отправить видео|публиковать|publish|submit|post now',
    予約公開:
      'очередь публикаций|уже запланировано|запланировано|запланированное видео|стоит в очереди|отложенные публикации|расписание|scheduled posts|queued|scheduled video',
    一覧非公開:
      'скрыто в профиле|нет в профиле|скрыть из списка|нет в списке|скрыто из профиля|hidden from profile|not in list|скрыть из профиля|скрыть в профиле|скрыто из списка|hide from profile',
    審査中: 'модерация|проверка|на модерации|на рассмотрении|проверяется|pending|moderation|in review',
    編集: 'правка|редактировать|править|изменение|edit',
    編集する: 'изменить видео|настройки ролика|редактировать ролик|edit video|edit upload',
    動画を削除: 'удалить ролик|удалить пост|delete upload|remove video',
    タグ編集:
      'править теги|добавить тег|редактировать теги|тег добавить|add tag|edit tag|измени теги|исправить теги|редактирование тегов|редактировать тег|сменить тег|изменить тег|поменять теги',
    タグロック:
      'замок|замок тега|закрепленный тег|тег закреплен|закрепление|taglock|padlock|locked tag|закрепление тегов',
    タグをロック:
      'закрепить|закрепить тэг|зафиксировать тег|закрепить тег фестиваля|залочить тег|поставить замок|pin tag|lock a tag|lock',
    タグロックを解除: 'открепить|открепить тег|отпереть тег|снять замок|разблокировать тег|unlock|unpin tag',
    戻る: 'вернуться|обратно|go back|return',
    次へ: 'вперед|дальше|продолжить|продолжение|continue|next step|tsugihe',
    保存: 'сохранение|сохранить изменения|save changes',
    キャンセル: 'отменить|отказаться|отмена действия|discard',
    確認: 'проверить|подтвердить|проверка данных|confirmation|check',
    決定: 'применить|принять|ок|выбрать|apply|ok',
    完了: 'завершено|закончить|завершить|готов|finish|complete',
    閉じる: 'закрыть окно|dismiss',
    変更: 'поменять|сменить|modify',
    削除: 'стереть|удаление|удалить элемент|remove',
    設定: 'параметры|настройка|настроить|preferences|options',
    通知: 'уведомление|оповещения|уведомления|колокольчик|notification|alerts',
    エラー: 'ошибка загрузки|сбой|не работает|не получается|failed|failure|upload error|ошибки|ошибку|ошибок',
    ログイン: 'логин|вход|авторизация|войти в аккаунт|login|log in|signin|авторизоваться',
    ログアウト: 'выход|выйти из аккаунта|log out|logout',
    一覧: 'перечень|все|весь список|all items',
    動画: 'ролик|видео|видеоролик|videos|movie|vedio|видос|видосы|ролики|видосик',
    投稿: 'пост|публикация|постинг|posting',
    再生数:
      'сколько просмотров|число просмотров|счетчик просмотров|просмотры видео|view count|plays|play count|просмотры моих видео|просмотры ролика|сколько раз посмотрели|how many views',
  };

  const norm = (s) =>
    String(s ?? '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[āīūēō]/g, (c) => ({ ā: 'a', ī: 'i', ū: 'u', ē: 'e', ō: 'o' })[c])
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  const tight = (s) => s.replace(/ /g, '');
  const shortVowels = (s) => s.replace(/ou/g, 'o').replace(/([aeiou])\1+/g, '$1');
  const stop = new Set(
    (
      'как где мне это я и в на из для по мой чтобы хочу можно у с что почему никонико куда надо пожалуйста ' +
      'how to do i my the is where can a an of on please want me why what'
    ).split(' '),
  );
  const words = (s) => s.split(' ').filter((w) => w.length > 1 && !stop.has(w));
  // Only fold familiar noun/adjective endings. Chopping any two letters
  // would let «привет» match «приватность».
  function stem(token) {
    if (!/^[а-я]{5,}$/u.test(token)) return token;
    const root = token.replace(
      /(?:иями|ами|ями|ому|ему|ого|его|ыми|ими|ов|ев|ам|ям|ом|ем|ой|ей|ах|ях|ые|ый|ий|их|ых|ая|ое|ую|ия|ии|ию|ие|[аяыиуео])$/u,
      '',
    );
    return root.length >= 4 ? root : token;
  }
  const index = TERMS.map((entry) => {
    const [jp, ru, en, ruHint, enHint, , reading] = entry;
    const readings = [reading];
    if (jp === '動画投稿') readings.push('どうがをとうこう', 'どうがをとうこうする');
    const roman = readings.flatMap((r) => {
      const latin = [read(r)];
      if (r.includes('を')) latin.push(read(r.replaceAll('を', 'wo')));
      return latin.map((s) => tight(norm(s)));
    });
    const variants = (aliases[jp] || '').split('|').filter(Boolean).map(norm);
    const titles = [norm(ru), norm(en)];
    const names = [norm(jp), kana(norm(jp)), ...readings, ...roman, ...roman.map(shortVowels)];
    const vocabulary = [...new Set([...titles, ...variants].join(' ').split(' '))];
    const stems = new Set(vocabulary.map(stem));
    return {
      entry,
      jp: tight(norm(jp)),
      names,
      titles,
      variants,
      vocabulary,
      stems,
      hint: norm(ruHint + ' ' + enHint),
    };
  });

  // Longest match at the cursor. Keep separators between adjacent buttons, but
  // tolerate spaces, OCR line wraps, zero-width marks and damaged inter-glyph gaps.
  const labelMap = new Map(index.map((t) => [t.jp, t.entry]));
  // The mobile upload button includes particles absent from the desktop label.
  labelMap.set('動画を投稿する', labelMap.get('動画投稿'));
  labelMap.set('動画を投稿', labelMap.get('動画投稿'));

  // Do not decode the suffix of unknown visibility or negative action labels.
  const risky = /公開|削除|購入|支払|フォロー|登録|退会|投稿する|送信|保存|キャンセル|ロック|解約|ログイン|ログアウト/u;
  const pattern = [...labelMap.keys()].sort((a, b) => b.length - a.length).join('|');
  const jpCharacter = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
  function labels(text) {
    const src = String(text ?? '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s\p{Cf}\uFFFD□▢]+/gu, '')
      // Avoid interpreting a broken-up private status as its public suffix.
      .replace(/(非|予約|タイマー|ライブ|すぐに)[・:._\-]+(?=公開)/gu, '$1')
      .replace(/音楽・サウンド/gu,'音楽サウンド')
      .replace(/一般会員登録\(無料\)/gu,'一般会員登録無料');
    const found = new Set();
    const matches=Array.from(src.matchAll(new RegExp(pattern,'gu')));
    for (let n=0;n<matches.length;n++) {
      const match=matches[n], token=match[0], left=match.index, right=left+token.length;
      if(risky.test(token)){
        const before=src.slice(0,left), after=src.slice(right);
        const prev=matches[n-1], next=matches[n+1];
        const alongsidePrev=prev && prev.index+prev[0].length===left;
        const alongsideNext=next && next.index===right;
        if(/(?:未|限定|一部|有料|禁止|不可|無効|中止|会員限定|制限|不要|再|仮)[.:・_-]*$/u.test(before) ||
           /^(?:を|は|が|の)?(?:しない|しません|しなかった|でき|出来|解除|取り消|取消|終了|停止|中止|無効|不可|禁止|失敗|したくない|しなくて)/u.test(after)) continue;
        if(!alongsidePrev && /[一-龯々ァ-ヺーぁ-ん]$/u.test(before) && !before.endsWith('と'))continue;
        if(!alongsideNext && /^[一-龯々ァ-ヺーぁ-ん]/u.test(after) && !after.startsWith('と'))continue;
      }
      found.add(labelMap.get(token));
    }
    return [...found];
  }

  // An insertion, deletion, substitution or adjacent swap in a typed word.
  // Never apply approximate matches to Japanese labels or OCR text.
  function oneEdit(a, b) {
    if (a.length > b.length) [a, b] = [b, a];
    if (b.length - a.length > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  const lexicon = new Set(index.flatMap((row) => row.vocabulary));
  const byLength = new Map();
  for (const word of lexicon) {
    if (!/^[a-zа-я]{4,32}$/u.test(word)) continue;
    if (!byLength.has(word.length)) byLength.set(word.length, []);
    byLength.get(word.length).push(word);
  }
  function correct(word) {
    if (lexicon.has(word) || !/^[a-zа-я]{4,32}$/u.test(word)) return word;
    let match = '';
    for (const len of [word.length, word.length + 1, word.length - 1]) {
      for (const candidate of byLength.get(len) ?? []) {
        if (!oneEdit(candidate, word)) continue;
        if (match) return word; // An ambiguous typo is not a correction.
        match = candidate;
      }
    }
    return match || word;
  }

  // Prefer a complete title, then an intent phrase, then partial matches.
  // A snippet pasted from an interface may contain several separate labels.
  function find(query) {
    const raw = String(query ?? '').trim();
    if (!raw) return TERMS.slice();
    const q = norm(raw);
    if (!q) return [];
    const compact = tight(q);
    const jp = jpCharacter.test(q);
    const direct = jp ? labels(raw) : [];
    if (direct.length > 1) return direct;
    if(jp && risky.test(compact) && !direct.length && !labelMap.has(compact) &&
       !index.some(row=>row.names.includes(compact))) return [];
    const folded = jp ? kana(compact) : shortVowels(compact);
    const rawTokens = [...new Set(words(q))].slice(0, 20);
    const phrase = rawTokens.join(' ');
    const tokens = jp ? rawTokens : rawTokens.map(correct);
    const corrected = tokens.join(' ');
    const matches = [];
    for (const { entry, jp: label, names, titles, variants, vocabulary, stems, hint } of index) {
      let score = 0;
      if (compact === label) score = 1200;
      else if (names.includes(compact) || names.includes(folded)) score = 1170;
      else if (titles.includes(q)) score = 1150;
      else if (variants.includes(q)) score = 1100;
      else if (direct.includes(entry)) score = 1050;
      else if (phrase && (variants.includes(phrase) || titles.includes(phrase))) score = 1000;
      else if (corrected && (variants.includes(corrected) || titles.includes(corrected))) score = 970;
      else {
        if (names.some((k) => k.startsWith(compact) || k.startsWith(folded))) score = 800;
        else if (names.some((k) => k.includes(compact) || k.includes(folded))) score = 700;
        if (titles.some((t) => t.startsWith(q))) score = Math.max(score, 790);
        else if (titles.some((t) => t.includes(q))) score = Math.max(score, 720);
        if (variants.some((t) => t.startsWith(q))) score = Math.max(score, 710);
        else if (q.length > 2 && variants.some((t) => t.includes(q))) score = Math.max(score, 640);
        if (!jp && tokens.length) {
          let total = 0;
          for (const token of tokens) {
            if (vocabulary.includes(token)) total += 4;
            else if (token.length >= 3 && vocabulary.some((w) => w.startsWith(token))) total += 3;
            else if (stems.has(stem(token))) total += 3;
            else if (token.length >= 4 && hint.includes(token)) total += 1;
          }
          if (total > tokens.length) score = Math.max(score, (total * 145) / tokens.length);
        }
      }
      if (score) matches.push({ entry, score });
    }
    // A one-word overlap with a hint (e.g. "video") is too weak to follow an
    // exact intent match. Keep actual label and prefix matches for exploration.
    const best = matches.reduce((n, m) => Math.max(n, m.score), 0);
    const floor = best >= 970 ? (jp || best === 1170 ? 600 : 970) : 0;
    return matches
      .filter((m) => m.score >= floor)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.entry);
  }
  return { read, find, labels };
})();
