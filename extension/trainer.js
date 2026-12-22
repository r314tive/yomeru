'use strict';
// A synthetic exercise. State belongs to this dialog only. No site adapter, files or storage.
function yomeruTraining({ root, tx: t, attr: esc, ico, pick, close }) {
  const clean = () => ({
    page: 0,
    picker: false,
    title: '',
    description: '',
    genre: '',
    tag: '',
    visibility: '',
    timing: '',
    date: '',
    thumb: 0,
    draft: false,
    hints: true,
    uploaded: 0,
  });
  let state = clean();
  const jp = (text) => `<span lang="ja">${text}</span>`;
  const heading = () =>
    [
      t('Начни новую загрузку', 'Start a new upload', '新しい動画を投稿しよう'),
      t('Выбери полную версию', 'Choose the full cut', 'フル版を選ぼう'),
      t('Расскажи о ролике', 'Describe your video', '動画情報を入力しよう'),
      t('Выбери время выхода', 'Set a release time', '公開方法を選ぼう'),
      t('Проверь перед отправкой', 'Check before posting', '投稿内容を確認しよう'),
      t('Закрепи тег', 'Lock the tag', 'タグをロックしよう'),
      t('Тренировка пройдена', 'Practice complete', '練習完了'),
    ][state.page];
  const button = (key, text, cls = '', attrs = '') =>
    `<button type="button" class="${cls}" data-train="${key}" ${attrs}>${text}</button>`;
  const control = (key, text, fallback, icon = 'right', on = false) => {
    const term = pick(text);
    const reading = term?.[6];
    return button(
      key,
      `<span>${jp(text)}<small class="coach">${fallback}${reading ? ' · ' + esc(romaji(reading)) : ''}</small></span>${ico(on ? 'check' : icon, 17)}`,
      'tr-option',
      `aria-pressed="${on}"`,
    );
  };
  const hint = (text) => `<p class="tr-note">${text}</p>`;
  const next = (key, label, small) =>
    button(
      key,
      `<span>${jp(label)}<small class="coach">${small}</small></span>${ico('go', 18)}`,
      'cta tr-next',
    );
  const example = {
    title: '星の海 / Sea of Stars',
    description: t('Музыка и видео — Sora', 'Music and video by Sora', '音楽・動画　Sora'),
    tag: '星空音楽祭',
  };
  const genre = ['音楽・サウンド', 'ゲーム', '自然'];
  function preview(n, time) {
    return `<span class="tr-art tr-art-${n}" aria-hidden="true"><i></i><b>${time}</b></span>`;
  }
  function fileChoice(short) {
    const name = short ? 'teaser.mp4' : 'full.mp4';
    const duration = short ? '00:30' : '03:40';
    return button(
      short ? 'teaser' : 'full',
      preview(short ? 1 : 0, duration) +
        `<span>${name}<small>${duration} · MP4</small></span>${ico('right', 16)}`,
      'tr-file',
    );
  }
  const timeStr = (ms) => new Date(ms + 9 * 3600000).toISOString().slice(0, 16);
  function jst() {
    const d = new Date(state.date + ':00+09:00');
    if (!Number.isFinite(d.getTime())) return '';
    const local = new Intl.DateTimeFormat(document.documentElement.lang, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(d);
    return `${esc(state.date.replace('T', ' '))} JST<br>${t('На устройстве', 'On this device', '端末の時刻')} · ${esc(local)}`;
  }
  const label = (ja, text) => jp(ja) + `<span class="coach">${text}</span>`;
  function fields() {
    return `<div class="tr-top">${button('example', t('Заполнить примером', 'Use example details', '入力例を使う'), 'tr-link')}</div>
    <label>${label('タイトル', t('Название', 'Title', '動画の名前'))}
    <input id="tr-title" type="text" maxlength="100" placeholder="${example.title}" value="${esc(state.title)}"></label>
    <label>${label('動画説明文', t('Описание', 'Description', '動画の紹介'))}
    <textarea id="tr-description" rows="2" maxlength="1800" placeholder="${example.description}">${esc(state.description)}</textarea></label>
    <div class="tr-pair"><label>${label('ジャンル', t('Жанр', 'Genre', '動画の種類'))}
    <select id="tr-genre"><option value="">${t('Выбрать', 'Choose', '選択')}</option>${genre.map((g) => `<option lang="ja" ${state.genre === g ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
    <label>${label('タグ', t('Один тег без #', 'One tag, no #', '1つ、# なし'))}
    <input id="tr-tag" type="text" maxlength="48" placeholder="${example.tag}" value="${esc(state.tag)}"></label></div>
    <div class="tr-thumbs">${label('サムネイル', t('Кадр обложки', 'Thumbnail', '表紙の画像'))}
    <div>${[0, 1, 2].map((n) => button('thumb' + n, preview(n, ['00:01', '01:15', '02:39'][n]), 'tr-frame', `aria-pressed="${state.thumb === n}" aria-label="${t('Кадр', 'Frame', 'シーン')} ${n + 1}"`)).join('')}</div></div>
    ${next('settings', '公開設定', t('Доступ и время', 'Visibility and timing', '公開方法を選ぶ'))}`;
  }
  function timing() {
    const pub = state.visibility === 'public',
      priv = state.visibility === 'private';
    return (
      `<div class="tr-block">${control('public', '公開', t('Для всех', 'Public', '誰でも視聴可'), 'right', pub)}
    ${control('private', '非公開', t('Только автор', 'Only you', '自分のみ'), 'lock', priv)}</div>` +
      (priv
        ? hint(
            t(
              'Это закрытая публикация. Для участия выбери 公開. Если ещё не готов, сохрани черновик.',
              'This would post privately. Choose 公開 for the event or save a draft for later.',
              '非公開では参加できません。公開を選ぶか、下書きで保存しましょう。',
            ),
          )
        : pub
          ? `<h3>${jp('公開時間設定')}</h3>
    <div class="tr-block">${control('now', 'すぐに公開', t('Сразу после обработки', 'After processing', '処理が終わり次第'), 'right', state.timing === 'now')}
    ${control('later', 'タイマー公開', t('По расписанию', 'Schedule', '日時を指定'), 'timer', state.timing === 'later')}</div>
    ${
      state.timing === 'later'
        ? `<label>${t('Время в Японии', 'Japan time', '日本時間')} · JST
    <input type="datetime-local" id="tr-date" value="${esc(state.date)}"></label><p class="tr-local" aria-live="polite">${jst()}</p>`
        : ''
    }
    ${hint(t('Таймер — с Premium или уровня 18. Если он недоступен, сохрани черновик и вернись к нему в день выхода.', 'Scheduling requires Premium or level 18. Otherwise save a draft and return on release day.', 'タイマー公開はプレミアム会員かレベル18以上で利用できます。使えない場合は下書きに保存し、当日に公開しましょう。'))}`
          : '') +
      next('review', '投稿内容を確認', t('Сверить данные', 'Review details', '入力内容を確認')) +
      button(
        'draft',
        jp('下書き保存') +
          '<span class="coach">' +
          t('Сохранить в тренажёре', 'Save in this exercise', '練習用に保存') +
          '</span>',
        'tr-link tr-draft',
      )
    );
  }
  function review() {
    const row = (field, value) => `<div><dt lang="ja">${field}</dt><dd>${value}</dd></div>`;
    return `<div class="tr-check">${preview(state.thumb, '03:40')}<div><strong>${esc(state.title)}</strong><small>full.mp4</small></div></div>
    <dl>${row('動画説明文', esc(state.description))}${row('ジャンル', state.genre)}${row('タグ', esc(state.tag))}
    ${row('公開設定', jp('公開'))}${row('公開時間設定', state.timing === 'later' ? jp('タイマー公開') + '<br>' + jst() : jp('すぐに公開'))}</dl>
    ${hint(t('На сайте следующая кнопка отправит видео. Здесь всё останется в тренажёре.', 'On the site, the next button submits the video. This exercise stays offline.', '実際のサイトでは次のボタンで投稿します。練習では送信されません。'))}
    ${next('submit', '投稿する', t('Пробная отправка', 'Simulate posting', '練習で投稿'))}
    ${button('edit', t('Изменить описание и теги', 'Edit video details', '動画情報を修正'), 'tr-link tr-draft')}`;
  }
  function body() {
    if (state.draft)
      return `<h2 tabindex="-1">${jp('下書き')}</h2>${hint(t('Черновик доступен до закрытия тренажёра. На сайте у черновиков есть срок хранения.', 'This practice draft lasts until you close the exercise. Real drafts can expire.', '練習画面を閉じると下書きは消えます。実際の下書きには保存期限があります。'))}
      ${button('resume', preview(state.thumb, '03:40') + `<span>${esc(state.title)}<small>${t('Продолжить', 'Resume', '編集を再開')}</small></span>` + ico('right', 16), 'tr-file')}`;
    switch (state.page) {
      case 0:
        return `<div class="tr-board">
          <div class="tr-bar">${ico('play', 16)} ${jp('ニコニコガレージ')}</div>
          <div class="tr-strip">${preview(0, '03:40')}<div><strong>full.mp4</strong><small>${t('Музыкальное видео', 'Music video', '音楽動画')}</small></div></div>
          <div class="tr-block">
          ${control('uploads', '投稿動画', t('Мои видео', 'My uploads', '投稿済みの動画'), 'play')}
          ${control('start', '動画投稿', t('Загрузить видео', 'Upload a video', '新しい動画を投稿'), 'upload')}
          ${control('drafts', '下書き', t('Черновики', 'Drafts', '保存した下書き'), 'guide')}
          </div></div>
          ${hint(t('Проверь свои видео и черновики, чтобы не было дублей. Если списки пусты, найди кнопку новой загрузки.', 'Check uploads and drafts for duplicates. If both are empty, find the button for a new upload.', '投稿済みの動画と下書きに同じ動画がないことを確認し、動画投稿を選びましょう。'))}`;
      case 1:
        return (
          hint(
            t(
              'Нужен клип длиной 3:40. Здесь только учебные файлы. На сайте выбор файла запускает его передачу.',
              'Choose the 3:40 clip. These are sample files. On the site, choosing a file starts the transfer.',
              '3分40秒の動画を選びましょう。練習用のファイルです。実際のサイトでは選択後に転送が始まります。',
            ),
          ) +
          (state.picker
            ? `<div class="tr-block">${fileChoice(true)}${fileChoice(false)}</div>`
            : button(
                'browse',
                ico('upload', 25) +
                  jp('動画ファイルを選択') +
                  '<small class="coach">' +
                  t('Выбрать файл', 'Choose a file', 'ファイルを選ぶ') +
                  '</small>',
                'tr-browse',
              ))
        );
      case 2:
        return (
          hint(
            t(
              'Для упражнения задай название, выбери 音楽・サウンド и один тег. На сайте сверяй поля с отметкой 必須.',
              'For this exercise add a title, choose 音楽・サウンド and enter one tag. Look for 必須 on the actual site.',
              '練習用にタイトル、音楽・サウンド、タグを一つ入力します。実際の画面では「必須」の表示をご確認ください。',
            ),
          ) + fields()
        );
      case 3:
        return (
          hint(
            t(
              'Для фестиваля ролик должен быть доступен зрителям. Выбери доступ, затем время.',
              'Viewers need to see your entry. Choose visibility, then the release time.',
              'イベントに参加する動画です。公開範囲と公開時間を選びましょう。',
            ),
          ) + timing()
        );
      case 4:
        return review();
      case 5:
        return (
          hint(
            state.timing === 'later'
              ? t(
                  'В списке появится 予約公開. Для упражнения перенесёмся в момент выхода.',
                  'Look for 予約公開 in your uploads. Now imagine the video has gone live.',
                  '一覧で予約公開を確認し、公開後の操作に進みましょう。',
                )
              : t(
                  'После обработки открой страницу ролика.',
                  'After processing, open the video page.',
                  '処理後に動画の視聴ページを開きます。',
                ),
          ) +
          `<div class="tr-check">${preview(state.thumb, '03:40')}<div><strong>${esc(state.title)}</strong><small lang="ja">公開</small></div></div>` +
          (state.editing
            ? button('lock', `<b>${esc(state.tag)}</b> ${ico('lock', 16)} ${jp('タグをロック')}`, 'tr-tag')
            : next('tags', 'タグ編集', t('Редактировать теги', 'Edit tags', 'タグを編集'))) +
          hint(
            t(
              'У нужного тега проверь замок. Золотой означает, что он уже закреплён. Повторный клик снимает защиту.',
              'Check the padlock beside the event tag. Gold means locked. Clicking again unlocks it.',
              'イベントタグの鍵が金色ならロック済みです。もう一度押すと解除されます。',
            ),
          )
        );
      case 6:
        return (
          `<div class="tr-done">${ico('check', 24)}<div><strong>${esc(state.title)}</strong><small>${ico('lock', 14)} ${esc(state.tag)}</small></div></div>` +
          hint(
            t(
              'Ничего не опубликовано. На сайте открой マイページ → ニコニコガレージ. В Yomeru выбери «Страница» → «Найти кнопки» → «Подсказки».',
              'Nothing was posted. On Niconico open マイページ → ニコニコガレージ. In Yomeru choose Page → Find controls → Hints.',
              '実際の投稿はありません。マイページからニコニコガレージを開き、Yomeru の「ページ」→「ボタンを探す」→「ヒント」を試しましょう。',
            ),
          ) +
          `<p class="tr-recap">${jp('投稿動画')} · ${t('список видео', 'your uploads', '投稿済み')}<br>${jp('動画投稿')} · ${t('новая загрузка', 'new upload', '新規投稿')}<br>${jp('投稿する')} · ${t('финальное подтверждение', 'final confirmation', '最終確認')}</p>` +
          button('finish', t('Вернуться в Yomeru', 'Back to Yomeru', 'Yomeru に戻る'), 'cta tr-next') +
          button(
            'retry',
            t('Ещё раз без перевода', 'Try again without hints', 'ヒントなしで再挑戦'),
            'tr-link tr-draft',
          )
        );
    }
  }
  function draw(focus) {
    const n = state.page;
    root.classList.toggle('no-hints', !state.hints);
    root.dataset.step = n;
    root.innerHTML = `<div class="tr-top"><strong>${n === 6 ? ico('check', 15) : '0' + (n + 1) + ' / 06'} ${t('Только пример', 'Simulation', '練習')}</strong>
    ${n < 6 ? button('hints', ico('info', 15) + t('Перевод', 'Hints', 'ヒント'), 'tr-link', `aria-pressed="${state.hints}"`) : ''}</div>
    <div class="tr-progress" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<i class="${i <= n ? 'lit' : ''}"></i>`).join('')}</div>
    ${state.draft ? '' : `<h2 tabindex="-1">${heading()}</h2>`}
    <div role="status" id="tr-feedback" tabindex="-1"></div>
    ${body()}
    <div class="tr-bottom">${n > 0 && n < 6 && !state.draft ? button('prev', ico('back', 15) + t('Назад', 'Back', '戻る'), 'tr-link') : ''}
    ${n !== 0 || state.draft ? button('reset', ico('refresh', 14) + t('Сначала', 'Restart', '最初から'), 'tr-link') : ''}</div>`;
    const target = focus ? root.querySelector('[data-train="' + focus + '"]') : root.querySelector('h2');
    target?.focus({ preventScroll: true });
    if (!focus) root.closest('dialog').scrollTop = 0;
    else target?.scrollIntoView({ block: 'nearest' });
  }
  function feedback(msg, field, ok = false) {
    const area = root.querySelector('#tr-feedback');
    area.textContent = msg;
    area.classList.toggle('tr-ok', ok);
    if (field) {
      const bad = root.querySelector('#tr-' + field);
      bad?.setAttribute('aria-invalid', 'true');
      bad?.setAttribute('aria-describedby', 'tr-feedback');
    }
    area.focus({ preventScroll: true });
    area.scrollIntoView({ block: 'nearest' });
  }
  function update(e) {
    const el = e.target;
    const field = el.id.slice(3);
    if (!['title', 'description', 'genre', 'tag', 'date'].includes(field)) return;
    state[field] = el.value;
    if (field === 'date') root.querySelector('.tr-local').innerHTML = jst();
    root.querySelector('#tr-feedback').textContent = '';
    el.removeAttribute('aria-invalid');
    el.removeAttribute('aria-describedby');
  }
  root.addEventListener('input', update);
  root.addEventListener('change', update);
  function step(n) {
    state.page = n;
    draw();
  }
  root.addEventListener('click', (e) => {
    const action = e.target.closest('button[data-train]');
    if (!action || !root.contains(action)) return;
    const k = action.dataset.train;
    if (k === 'hints') {
      state.hints = !state.hints;
      draw(k);
      return;
    }
    if (k === 'reset' || k === 'retry') {
      state = clean();
      state.hints = k !== 'retry';
      draw();
      return;
    }
    if (k === 'prev') {
      if (state.page === 1 && state.picker) {
        state.picker = false;
        return draw();
      }
      if (state.page === 5) state.editing = false;
      return step(state.page - 1);
    }
    if (k === 'uploads')
      return feedback(
        t(
          '投稿動画 — твои видео. Здесь пусто. Для новой загрузки найди обратный порядок знаков.',
          '投稿動画 lists your uploads. No videos yet. Try reversing the two pairs.',
          '投稿動画の一覧は空です。新しく投稿するには「動画投稿」を選びます。',
        ),
        null,
        true,
      );
    if (k === 'drafts')
      return feedback(
        t(
          'Черновиков пока нет. Если здесь есть нужный ролик, продолжай с него.',
          'No drafts yet. If your video appears here, resume it instead of uploading again.',
          '下書きはありません。保存済みの動画はここから編集できます。',
        ),
        null,
        true,
      );
    if (k === 'start') {
      state.picker = false;
      return step(1);
    }
    if (k === 'browse') {
      state.picker = true;
      return draw('teaser');
    }
    if (k === 'teaser')
      return feedback(
        t(
          'Это тизер на 30 секунд. Найди полную версию 03:40.',
          'This teaser lasts 30 seconds. Find the 03:40 version.',
          'これは30秒の予告です。3分40秒の動画を選んでください。',
        ),
      );
    if (k === 'full') {
      state.uploaded = Date.now();
      return step(2);
    }
    if (k === 'example') {
      Object.assign(state, example, { genre: genre[0] });
      draw(k);
      return;
    }
    if (k.startsWith('thumb')) {
      state.thumb = Number(k.at(-1));
      draw(k);
      return;
    }
    if (k === 'settings') {
      if (!state.title.trim())
        return feedback(
          t(
            'Дай ролику название в поле タイトル.',
            'Enter a title in タイトル.',
            'タイトルを入力してください。',
          ),
          'title',
        );
      if (state.genre !== genre[0])
        return feedback(
          t(
            'Найди в списке 音楽・サウンド — музыку и звук.',
            'Choose 音楽・サウンド for this music video.',
            '音楽・サウンドを選んでください。',
          ),
          'genre',
        );
      if (!state.tag.trim() || /[\s#＃]/u.test(state.tag.trim()))
        return feedback(
          t(
            'Для упражнения впиши один тег без пробелов и решётки.',
            'Use one practice tag without spaces or a hash.',
            '空白や # を入れずにタグを一つ入力してください。',
          ),
          'tag',
        );
      state.tag = state.tag.trim();
      state.title = state.title.trim();
      return step(3);
    }
    if (k === 'draft') {
      state.draft = true;
      return draw();
    }
    if (k === 'resume') {
      state.draft = false;
      return step(2);
    }
    if (k === 'private' || k === 'public') {
      state.visibility = k;
      if (k === 'private') state.timing = '';
      return draw(k);
    }
    if (k === 'now' || k === 'later') {
      state.timing = k;
      if (k === 'later' && !state.date) state.date = timeStr(Date.now() + 86400000).slice(0, 10) + 'T20:00';
      return draw(k);
    }
    if (k === 'edit') return step(2);
    if (k === 'review' || k === 'submit') {
      if (state.visibility !== 'public')
        return feedback(
          t(
            'Для участия выбери открытый доступ 公開.',
            'Choose 公開 for a public entry.',
            '公開を選んでください。',
          ),
        );
      if (!state.timing)
        return feedback(
          t(
            'Выбери публикацию сразу или по таймеру.',
            'Choose immediate or scheduled release.',
            '公開時間を選んでください。',
          ),
        );
      if (
        state.timing === 'later' &&
        (!jst() || new Date(state.date + ':00+09:00').getTime() <= Date.now())
      ) {
        if (state.page !== 3) step(3);
        return feedback(
          t(
            'Выбери будущее время по Японии.',
            'Choose a future time in Japan.',
            '日本時間で未来の日時を選んでください。',
          ),
          'date',
        );
      }
      if (
        state.timing === 'later' &&
        new Date(state.date + ':00+09:00').getTime() > state.uploaded + 30 * 86400000
      ) {
        if (state.page !== 3) step(3);
        return feedback(
          t(
            'Выбери время в пределах 30 дней от загрузки.',
            'Choose a time within 30 days of uploading.',
            'アップロードから30日以内の日時を選んでください。',
          ),
          'date',
        );
      }
      return step(k === 'review' ? 4 : 5);
    }
    if (k === 'tags') {
      state.editing = true;
      return draw('lock');
    }
    if (k === 'lock') return step(6);
    if (k === 'finish') close();
  });
  draw();
}
