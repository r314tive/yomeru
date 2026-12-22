'use strict';
// A single local session per panel. The page never supplies display text.
function createPageTools({
  tx,
  word,
  tip,
  attr,
  ico,
  idx,
  pinBtn,
  lang,
  root,
  isPage,
  render,
  openTerm,
  dialog,
}) {
  const bridge = YomeruBridge;
  let live = null,
    example = 0,
    selected = 0,
    message = '',
    busy = false,
    stateNo = 0;
  const samples = [
    ['Плеер', 'Player', '再生 再生速度 画質 コメント表示 設定'],
    ['Поиск', 'Search', '検索 タグ検索 絞り込み 並び替え ランキング'],
    ['Чат', 'Chat', 'コメントリスト コメント設定 NGワード うぽつ ニコる'],
    ['Моё', 'Library', 'あとで見る マイリスト 視聴履歴 フォロー新着 シリーズ'],
    ['Автор', 'Studio', '投稿動画 動画投稿 下書き 公開設定 タイマー公開'],
  ];
  const areas = {
    home: ['Niconico', 'Niconico'],
    manage: ['Кабинет автора', 'Creator dashboard'],
    watch: ['Просмотр', 'Watch'],
    find: ['Поиск', 'Search'],
    community: ['Сообщество', 'Community'],
    library: ['Библиотека', 'Library'],
  };
  const notices = {
    grant: [
      'Открой Niconico и нажми значок Yomeru на панели Chrome в этой вкладке. Затем повтори поиск кнопок.',
      'Open Niconico and click the Yomeru toolbar icon in that tab. Then scan again.',
    ],
    site: [
      'Открой страницу видео, поиска или кабинета на Niconico. На других сайтах подсказки отключены.',
      'Open Niconico’s video, search or creator pages. Page hints are disabled on other sites.',
    ],
    switch: ['Вкладка изменилась. Подсказки отключены.', 'The tab changed. Page hints are off.'],
    ended: ['Подсказки отключены.', 'Hints are off.'],
    offline: [
      'Здесь можно потренироваться. Для работы на сайте открой расширение в Chrome.',
      'This is a practice page. Use the Chrome extension for live hints.',
    ],
    missing: [
      'Этой кнопки уже нет на странице. Открой нужное меню и обнови список.',
      'That label is gone. Open the relevant menu and refresh.',
    ],
    located: ['Кнопка подсвечена на странице.', 'Highlighted on the page.'],
  };
  const renderPage = () => {
    if (isPage()) render();
  };
  const action = (what, title, icon, cls = '', pressed = null) =>
    '<button data-a="page" data-v="' +
    what +
    '" class="' +
    cls +
    '"' +
    (pressed === null ? '' : ' aria-pressed="' + pressed + '"') +
    '>' +
    (icon ? ico(icon, 17) : '') +
    title +
    '</button>';
  function locate(i) {
    const t = TERMS[i];
    if (!live?.rows.some((r) => r.ja === t[0])) return '';
    return (
      '<button class="locate" data-a="locate" data-v="' +
      i +
      '" title="' +
      tx('Показать на странице', 'Show on page') +
      '" aria-label="' +
      tx('Показать на странице', 'Show on page') +
      ' · ' +
      attr(t[0]) +
      '">' +
      ico('target', 19) +
      '</button>'
    );
  }
  function status() {
    return (
      '<div id="pageMsg" role="status" class="pageMsg">' +
      (notices[message] ? tx(...notices[message]) : '') +
      '</div>'
    );
  }
  const lines = () =>
    live?.rows
      .map((r) => {
        const i = idx.get(r.ja),
          t = TERMS[i];
        if (!t) return '';
        return (
          '<div class="word"><button class="wordMain" data-a="term" data-v="' +
          i +
          '"><span lang="ja" class="jp">' +
          attr(t[0]) +
          (r.count > 1 ? '<small> ×' + r.count + '</small>' : '') +
          '</span><span class="meaning">' +
          attr(word(t)) +
          '</span></button>' +
          locate(i) +
          '</div>'
        );
      })
      .join('') ||
    '<p class="pageEmpty">' +
      tx(
        'Знакомых кнопок пока нет. Раскрой меню или попробуй распознать фрагмент скриншота.',
        'No known labels yet. Open a menu or try a cropped screenshot.',
      ) +
      '</p>';
  function paint() {
    if (live) {
      const mode = live.mode;
      root.innerHTML =
        '<section class="live"><div class="liveTop"><span class="eyebrow"><i></i>' +
        tx(...areas[live.area]) +
        '</span>' +
        action('off', tx('Отключить', 'Stop'), 'close', 'muted') +
        '</div>' +
        '<div class="modes">' +
        action('list', tx('Список', 'List'), 'words', '', mode === 'list') +
        action('labels', tx('Подсказки', 'Hints'), 'info', '', mode === 'labels') +
        action('pick', tx('Указать', 'Pick'), 'target', '', mode === 'pick') +
        '</div>' +
        '<p class="explain">' +
        (mode === 'pick'
          ? tx(
              'Выбери подчёркнутую надпись. Другие кнопки могут сработать на сайте. Esc — выход.',
              'Choose an underlined label. Other controls may still act on the site. Esc exits.',
            )
          : mode === 'labels'
            ? tx(
                'Наведи курсор на кнопку на сайте. Клики работают как обычно.',
                'Hover over a control on the site. Clicks still work normally.',
              )
            : tx(
                'Нажми на название для перевода или на прицел, чтобы найти кнопку на странице.',
                'Select a label for its meaning or use the target to locate it on the page.',
              )) +
        '</p>' +
        status() +
        '<div class="onpage"><h2>' +
        tx('На странице', 'On this page') +
        ' <span id="foundCount">' +
        live.rows.length +
        '</span></h2>' +
        action('refresh', tx('Обновить', 'Refresh'), 'refresh', 'muted') +
        '</div><div class="set" id="found">' +
        lines() +
        '</div></section>';
      return;
    }
    const [ru, en, group] = samples[example];
    const labels = group.split(' ').filter((k) => idx.has(k));
    const key = labels[selected] || labels[0],
      i = idx.get(key),
      t = TERMS[i];
    const scenes = [
      ['うぽつ', '88888888', 'ここすき', '00:32 / 03:40'],
      ['キーワード', 'タグ', '検索', ''],
      ['わこつ', 'うぽつ', '88888888', ''],
      ['マイリスト', 'あとで見る', 'シリーズ', ''],
      ['動画投稿', '下書き', '投稿動画', ''],
    ];
    const sg = scenes[example];
    const cover =
      '<div class="scenery s' +
      example +
      '" aria-hidden="true"><div class="disc"></div><div class="ridge"></div><div class="city"></div>' +
      '<div class="floatWords" lang="ja"><b>' +
      sg[0] +
      '</b><b>' +
      sg[1] +
      '</b><b>' +
      sg[2] +
      '</b></div>' +
      (example === 0 ? '<div class="runtime">' + ico('play', 15) + ' ' + sg[3] + '<i></i></div>' : '') +
      '</div>';
    const top = bridge.available
      ? '<div class="connect"><div class="eyebrow">' +
        ico('target', 16) +
        ' NICONICO</div><h2>' +
        tx('Что на этой странице?', 'What’s on this page?') +
        '</h2><p>' +
        tx(
          'Найди японские кнопки. Включи «Подсказки», чтобы видеть перевод при наведении.',
          'Find Japanese controls. Switch on Hints to see translations as you hover.',
        ) +
        '</p>' +
        action(
          'list',
          busy ? tx('Ищу…', 'Scanning…') : tx('Найти кнопки', 'Find controls'),
          'find',
          'connectGo',
        ) +
        '</div>'
      : '';
    root.innerHTML =
      '<div class="reader">' +
      top +
      status() +
      '<div class="sandbox"><div class="onpage"><h2>' +
      tx('Попробуй на примере', 'Try a sample') +
      '</h2><span class="badge">' +
      tx('Демо', 'Demo') +
      '</span></div><div class="demoTabs">' +
      samples
        .map(([a, b], n) =>
          action('ex' + n, tx(a, b, ['再生', '検索', '会話', '保存', '投稿'][n]), null, '', n === example),
        )
        .join('') +
      '</div><div class="sandboxGrid"><div class="demoFrame">' +
      cover +
      '<div class="sampleLabels" lang="ja">' +
      labels.map((k, n) => action('word' + n, attr(k), null, 'jp', k === key)).join('') +
      '</div></div>' +
      '<div class="demoReader" aria-live="polite"><div class="gapline"><strong class="jp" lang="ja">' +
      attr(key) +
      '</strong>' +
      pinBtn(i) +
      '</div>' +
      '<div class="ruby" lang="ja">' +
      t[6] +
      ' <span>· ' +
      romaji(t[6]) +
      '</span></div>' +
      '<h3>' +
      attr(word(t)) +
      '</h3><p>' +
      attr(tip(t)) +
      '</p>' +
      '<button class="viewTerm" data-a="term" data-v="' +
      i +
      '">' +
      tx('В словаре', 'See entry') +
      ico('go', 16) +
      '</button></div></div>' +
      '<div class="guidehelp">' +
      tx(
        'Нажимай японские кнопки в примере. Действия на сайте выполняешь только ты.',
        'Try the Japanese labels above. Only you perform actions on the site.',
      ) +
      '</div></div></div>';
  }
  async function connect(mode) {
    const rev = ++stateNo;
    message = '';
    busy = true;
    renderPage();
    const result = await bridge.connect(mode, lang());
    if (rev !== stateNo) return;
    busy = false;
    live = result?.rows ? result : null;
    message = result?.error || (live ? '' : 'grant');
    renderPage();
  }
  async function perform(what, v) {
    if (what === 'locate') {
      if (dialog.open) dialog.close();
      const ok = await bridge.show(TERMS[+v][0]);
      message = ok ? 'located' : 'missing';
      const msg = document.getElementById('pageMsg');
      if (msg) msg.textContent = tx(...notices[message]);
      else {
        const snack = document.getElementById('notice');
        snack.textContent = tx(...notices[message]);
        clearTimeout(snack._clear);
        snack._clear = setTimeout(() => (snack.textContent = ''), 2600);
      }
      return;
    }
    if (v === 'off') {
      stateNo++;
      bridge.stop();
      live = null;
      busy = false;
      message = 'ended';
    } else if (v.startsWith('ex')) {
      example = Number(v.slice(2));
      selected = 0;
    } else if (v.startsWith('word')) selected = Number(v.slice(4));
    else return connect(v === 'refresh' ? live?.mode || 'list' : v);
    renderPage();
    root.querySelector('[data-a="page"][data-v="' + v + '"]')?.focus({ preventScroll: true });
  }
  bridge.listen((evt) => {
    if (evt.type === 'stop') {
      stateNo++;
      live = null;
      busy = false;
      message = evt.reason;
      document.querySelectorAll('[data-a="locate"]').forEach((el) => el.remove());
      renderPage();
      return;
    }
    if (!live) return;
    if (evt.type === 'pick') {
      live.mode = 'list';
      message = '';
      renderPage();
      if (idx.has(evt.ja) && !dialog.open) openTerm(idx.get(evt.ja));
    } else if (evt.type === 'change') {
      live.rows = evt.rows;
      if (!isPage()) return;
      const node = root.querySelector('#found');
      if (!node) return;
      const focused = node.contains(document.activeElement) ? document.activeElement : null;
      node.innerHTML = lines();
      root.querySelector('#foundCount').textContent = String(evt.rows.length);
      if (focused)
        node
          .querySelector('[data-a="' + focused.dataset.a + '"][data-v="' + focused.dataset.v + '"]')
          ?.focus({ preventScroll: true });
    }
  });
  return {
    paint,
    locate,
    perform,
    language() {
      if (live) connect(live.mode);
    },
  };
}
