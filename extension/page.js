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
  rehearse = () => '',
}) {
  const bridge = YomeruBridge;
  let live = null,
    example = 0,
    sampleMode = '',
    selected = 0,
    message = '',
    pendingMode = '',
    readings = true,
    stateNo = 0;
  const samples = [
    ['Плеер', 'Player', '再生 再生速度 画質 コメント表示 設定', 'player'],
    ['Поиск', 'Search', '検索 タグ検索 絞り込み 並び替え ランキング', 'results'],
    ['Чат', 'Chat', 'コメントリスト コメント設定 NGワード コメント非表示 ニコる', 'talk'],
    ['Моё', 'Library', 'あとで見る マイリスト 視聴履歴 フォロー新着 シリーズ', 'save'],
    ['Автор', 'Studio', '投稿動画 動画投稿 下書き 公開設定 タイマー公開', 'upload'],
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
      'Открой Niconico и нажми значок Yomeru на панели Chrome в этой вкладке. Затем попробуй снова.',
      'Open Niconico and click the Yomeru toolbar icon in that tab. Then try again.',
    ],
    site: [
      'Открой страницу видео, поиска или кабинета на Niconico. На других сайтах Yomeru не работает.',
      'Open a Niconico video, search or creator page. Yomeru only works on Niconico.',
    ],
    switch: ['Вкладка изменилась. Yomeru отключён.', 'The tab changed. Yomeru disconnected.'],
    ended: ['Yomeru отключён. На странице снова оригинал.', 'Yomeru disconnected. Original labels restored.'],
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
  // Entries can appear while a dictionary result or guide is already open.
  // Update just the locator buttons so typing, selection and scroll survive.
  function syncLocators() {
    const activeKeys = new Set(live.rows.map((r) => r.ja));
    for (const button of root.querySelectorAll('.words .wordMain, .walk .stepLabel')) {
      const i = Number(button.dataset.v);
      const existing = button.parentElement.querySelector('[data-a="locate"]');
      if (!activeKeys.has(TERMS[i][0])) existing?.remove();
      else if (!existing) button.insertAdjacentHTML('afterend', locate(i));
    }
    if (dialog.open) {
      const term = dialog.querySelector('h1.jp');
      if (!term) return;
      const current = dialog.querySelector('[data-a="locate"]');
      if (!activeKeys.has(term.textContent)) current?.remove();
      else if (!current)
        dialog
          .querySelector('#body p')
          ?.insertAdjacentHTML('afterend', locateTerm(idx.get(term.textContent)));
    }
  }
  function locateTerm(i) {
    if (!locate(i)) return '';
    return (
      '<button class="next" data-a="locate" data-v="' +
      i +
      '">' +
      ico('target') +
      tx('Показать на странице', 'Show on page') +
      '</button>'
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
      (live?.mode === 'native' && lang() !== 'ja'
        ? tx(
            'В списке появятся кнопки из словаря. Чтобы увидеть больше, раскрой меню на Niconico.',
            'Buttons with dictionary entries appear here. Open a menu on Niconico to see more.',
          )
        : tx(
            'Знакомых кнопок пока нет. Раскрой меню или попробуй распознать фрагмент скриншота.',
            'No known labels yet. Open a menu or try a cropped screenshot.',
          )) +
      '</p>';
  // A fixed set of labelled controls for each local exercise. No site actions here.
  function samplePanel(labels, key) {
    const item = (n, icon) => action('word' + n, attr(labels[n]), icon, 'jp', labels[n] === key);
    const clock = (at) => '<time>' + at + '</time>';
    const thumbs = '<div class="thumbnails" aria-hidden="true"><i>03:40</i><i>01:05</i><i>04:26</i></div>';
    switch (example) {
      case 0:
        return (
          '<div class="scenery" aria-hidden="true"><div class="disc"></div><div class="ridge"></div><div class="city"></div>' +
          '<div class="floatWords"><b>うぽつ</b><b>88888888</b><b>ここすき</b></div>' +
          '<div class="runtime">' +
          ico('play', 14) +
          ' 00:32 / 03:40<i></i></div></div>' +
          '<div class="controls">' +
          item(0) +
          item(1) +
          item(2) +
          item(3) +
          item(4) +
          '</div>' +
          (sampleMode === 'native'
            ? '<a class="videoTitle" data-yomeru-sample-title tabindex="0" lang="ja">星の海 / 初音ミク</a>'
            : '')
        );
      case 1:
        return (
          '<div class="sampleRow"><span class="sampleQuery">音楽</span>' +
          item(0, 'find') +
          '</div>' +
          '<div class="sampleRow">' +
          item(1) +
          item(2) +
          item(3) +
          item(4) +
          '</div>' +
          thumbs
        );
      case 2:
        return (
          '<div class="sampleRow">' +
          item(0) +
          item(1) +
          '</div>' +
          '<div class="sampleRow">' +
          clock('00:01') +
          item(3) +
          item(4, 'react') +
          '</div>' +
          '<div class="sampleRow">' +
          clock('00:32') +
          '<span>ここすき</span></div>' +
          '<div class="sampleRow">' +
          clock('01:05') +
          '<span>88888888</span></div>' +
          '<div class="sampleRow">' +
          item(2) +
          '</div>'
        );
      case 3:
        return (
          '<div class="sampleRow"><strong>マイページ</strong></div>' +
          '<div class="sampleRow">' +
          item(0, 'timer') +
          item(1, 'save') +
          item(2) +
          '</div>' +
          thumbs +
          '<div class="sampleRow">' +
          item(3) +
          item(4) +
          '</div>'
        );
      case 4:
        return (
          '<div class="sampleRow"><strong>ニコニコガレージ</strong>' +
          item(1, 'upload') +
          '</div>' +
          '<div class="sampleRow">' +
          item(0) +
          item(2) +
          '</div>' +
          '<div class="sampleRow"><div class="sampleThumb">03:40</div>' +
          '<div class="sampleCol">' +
          item(3, 'lock') +
          item(4, 'timer') +
          '</div></div>'
        );
    }
  }
  function instructions(mode) {
    if (mode === 'native')
      return tx(
        'Наведи на перевод, чтобы увидеть оригинал. «Список» вернёт японские надписи без отключения.',
        'Hover over a translation to see the original. Choose List to restore Japanese labels without disconnecting.',
      );
    if (mode === 'pick')
      return tx(
        'Выбери подчёркнутую надпись. Другие кнопки могут сработать на сайте. Esc — выход.',
        'Choose an underlined label. Other controls may still act on the site. Esc exits.',
      );
    if (mode === 'labels')
      return tx(
        'Наведи курсор на кнопку на сайте. Клики работают как обычно.',
        'Hover over a control on the site. Clicks still work normally.',
      );
    return tx(
      'Нажми на название для перевода или на прицел, чтобы найти кнопку на странице.',
      'Select a label for its meaning or use the target to locate it on the page.',
    );
  }
  function readingTools() {
    return (
      '<div class="readingTools">' +
      action('readings', tx('Ромадзи для названий', 'Rōmaji for titles'), null, 'readingToggle', readings) +
      (readings
        ? '<p>' +
          tx(
            'Наведи на название видео или имя автора либо выдели фразу. Чтение в подсказке примерное.',
            'Hover over a video title or creator name, or select a phrase. The pop-up shows an approximate reading.',
          ) +
          '</p>'
        : '') +
      '</div>'
    );
  }
  function connectPanel() {
    if (!bridge.available) return '';
    const japanese = lang() === 'ja';
    return (
      '<div class="connect"><div><h2>' +
      tx('Niconico на русском', 'Niconico in English', 'このページのボタンを調べる') +
      '</h2><p>' +
      tx(
        'Знакомые кнопки и меню будут на русском до отключения. Комментарии и названия видео останутся как есть.',
        'Known buttons and menus appear in English until you disconnect. Comments and video titles stay as they are.',
        'ニコニコのボタンを探して、読み方と対訳を確認できます。画面上の表記を翻訳するには、上の言語を EN または RU に切り替えてください。',
      ) +
      '</p></div><div class="connectActions">' +
      (japanese
        ? ''
        : action(
            'native',
            pendingMode === 'native'
              ? tx('Перевожу…', 'Translating…')
              : tx('Перевести страницу', 'Translate page'),
            'page',
            'connectNative',
          )) +
      action(
        'list',
        pendingMode === 'list' ? tx('Ищу…', 'Scanning…') : tx('Найти кнопки', 'Find controls'),
        'find',
        'connectGo',
      ) +
      '</div></div>'
    );
  }
  function paint() {
    if (live) {
      const mode = live.mode === 'native' && lang() === 'ja' ? 'list' : live.mode;
      root.innerHTML =
        '<section class="live"><div class="liveTop"><span class="eyebrow"><i></i>' +
        tx(...areas[live.area]) +
        '</span>' +
        action(
          'off',
          mode === 'native' ? tx('Вернуть оригинал', 'Restore original') : tx('Отключить', 'Stop'),
          'close',
          'muted',
        ) +
        '</div>' +
        '<div class="modes">' +
        action('list', tx('Список', 'List'), 'words', '', mode === 'list') +
        (lang() === 'ja' ? '' : action('native', tx('Перевод', 'Translate'), 'page', '', mode === 'native')) +
        action('labels', tx('Подсказки', 'Hints'), 'info', '', mode === 'labels') +
        action('pick', tx('Указать', 'Pick'), 'target', '', mode === 'pick') +
        '</div>' +
        '<p class="explain">' +
        instructions(mode) +
        '</p>' +
        (mode === 'native' ? readingTools() : '') +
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
    const [, , group, guideId] = samples[example];
    const labels = group.split(' ');
    const key = labels[selected] || labels[0],
      i = idx.get(key),
      t = TERMS[i];
    const route = LESSONS.findIndex((l) => l.id === guideId);
    const demoNative = sampleMode === 'native';
    root.innerHTML =
      '<div class="reader">' +
      connectPanel() +
      status() +
      rehearse() +
      '<div class="sandbox"><div class="onpage demoTop"><h2>' +
      tx('Пример', 'Try a sample') +
      '</h2><div class="demoTools">' +
      (lang() === 'ja'
        ? ''
        : action('demoNative', tx('Перевод', 'Translate'), null, 'demoNative', demoNative)) +
      action('demoHints', tx('Подсказки', 'Hints'), null, 'demoHints', sampleMode === 'labels') +
      '</div></div><div class="demoTabs">' +
      samples
        .map(([a, b], n) =>
          action('ex' + n, tx(a, b, ['再生', '検索', '会話', '保存', '投稿'][n]), null, '', n === example),
        )
        .join('') +
      '</div><div class="sandboxGrid"><div class="demoFrame"><div class="sampleLabels s' +
      example +
      (demoNative ? ' translated' : '') +
      '" lang="ja">' +
      samplePanel(labels, key) +
      '</div></div>' +
      '<div class="demoReader" aria-live="polite"><div class="gapline"><strong class="jp" lang="ja">' +
      attr(key) +
      '</strong>' +
      pinBtn(i) +
      '</div>' +
      '<div class="ruby" lang="ja">' +
      t[6] +
      (demoNative ? '' : ' <span>· ' + romaji(t[6]) + '</span>') +
      '</div>' +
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
      '</button></div>' +
      '<button class="openGuide" data-a="guide" data-v="' +
      route +
      '">' +
      ico('guide', 17) +
      '<span>' +
      attr(LESSONS[route][lang()]) +
      '</span>' +
      ico('right', 16) +
      '</button></div>' +
      '<div class="guidehelp">' +
      (demoNative
        ? example === 0
          ? tx(
              'Наведи на японское название под плеером или выбери его клавишей Tab. В подсказке появится примерное чтение латиницей.',
              'Hover over the Japanese title under the player or focus it with Tab to see an approximate reading in Latin letters.',
            )
          : tx(
              'Наведи на перевод, чтобы увидеть японскую надпись. Выключи «Перевод», чтобы вернуть оригинал.',
              'Hover over a translation to see the Japanese label. Turn off Translate to restore the original.',
            )
        : sampleMode === 'labels'
          ? tx(
              'Наведи курсор на японскую кнопку или перейди к ней клавишей Tab.',
              'Hover over a Japanese button or focus it with Tab.',
              'デモのボタンにカーソルを合わせるか、Tab キーで移動してください。',
            )
          : tx(
              'Нажимай японские кнопки в примере. Действия на сайте выполняешь только ты.',
              'Try the Japanese labels above. Only you perform actions on the site.',
            )) +
      '</div></div></div>';
    if (sampleMode) {
      YomeruLens.start({
        root: root.querySelector('.sampleLabels'),
        lang: lang(),
        mode: sampleMode,
        readings: true,
        nativeTerms: demoNative ? YomeruReadings.controls(NATIVE_TERMS) : undefined,
        terms: labels.map((ja) => {
          const entry = TERMS[idx.get(ja)];
          return demoNative ? [ja, word(entry)] : [ja, word(entry), entry[6], romaji(entry[6])];
        }),
        onEvent(evt) {
          if (evt.type !== 'yomeru:stop') return;
          sampleMode = '';
          renderPage();
          root.querySelector(demoNative ? '.demoNative' : '.demoHints')?.focus({ preventScroll: true });
        },
      });
    }
  }
  async function connect(mode) {
    if (mode === 'native' && lang() === 'ja') mode = 'list';
    const rev = ++stateNo;
    message = '';
    pendingMode = mode;
    sampleMode = '';
    renderPage();
    const result = await bridge.connect(mode, lang(), readings);
    if (rev !== stateNo) return;
    pendingMode = '';
    live = result?.rows ? result : null;
    message = result?.error || (live ? '' : 'grant');
    if (live) syncLocators();
    else {
      readings = true;
      document.querySelectorAll('[data-a="locate"]').forEach((el) => el.remove());
    }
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
    if (pendingMode && ['list', 'native', 'pick', 'labels', 'refresh', 'readings'].includes(v)) return;
    if (v === 'readings') {
      if (live?.mode !== 'native' || lang() === 'ja') return;
      readings = !readings;
      await connect('native');
      if (isPage() && document.activeElement === document.body)
        root.querySelector('.readingToggle')?.focus({ preventScroll: true });
      return;
    }
    if (v === 'off') {
      stateNo++;
      bridge.stop();
      live = null;
      pendingMode = '';
      readings = true;
      message = 'ended';
    } else if (v === 'demoNative' || v === 'demoHints') {
      if (v === 'demoNative' && lang() === 'ja') return;
      const next = v === 'demoNative' ? 'native' : 'labels';
      sampleMode = sampleMode === next ? '' : next;
    } else if (v.startsWith('ex')) {
      example = Number(v.slice(2));
      selected = 0;
    } else if (v.startsWith('word')) selected = Number(v.slice(4));
    else return connect(v === 'refresh' ? live?.mode || 'list' : v);
    renderPage();
    root.querySelector('[data-a="page"][data-v="' + v + '"]')?.focus({ preventScroll: true });
    if (v.startsWith('word')) {
      const meaning = root.querySelector('.demoReader h3');
      if (meaning && meaning.getBoundingClientRect().bottom > innerHeight)
        meaning.scrollIntoView({ block: 'nearest' });
    }
  }
  bridge.listen((evt) => {
    if (evt.type === 'stop') {
      stateNo++;
      live = null;
      pendingMode = '';
      readings = true;
      message = evt.reason;
      document.querySelectorAll('[data-a="locate"]').forEach((el) => el.remove());
      renderPage();
      return;
    }
    if (!live) return;
    if (evt.type === 'area') {
      live.area = evt.area;
      message = '';
      renderPage();
    } else if (evt.type === 'pick') {
      live.mode = 'list';
      message = '';
      renderPage();
      if (idx.has(evt.ja) && !dialog.open) openTerm(idx.get(evt.ja));
    } else if (evt.type === 'change') {
      live.rows = evt.rows;
      syncLocators();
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
    locateTerm,
    perform,
    language() {
      if (sampleMode === 'native' && lang() === 'ja') sampleMode = '';
      if (pendingMode || live) connect(pendingMode || live.mode);
    },
  };
}
