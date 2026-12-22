'use strict';
(() => {
  const $ = (s) => document.querySelector(s),
    root = $('#content'),
    modal = $('#modal'),
    box = $('#query');
  const attr = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
    );
  const storage = {
    get(k, d) {
      try {
        return JSON.parse(localStorage.getItem('yomeru.' + k)) ?? d;
      } catch {
        return d;
      }
    },
    set(k, d) {
      try {
        localStorage.setItem('yomeru.' + k, JSON.stringify(d));
      } catch {}
    },
  };
  const locale = navigator.language.slice(0, 2);
  let lang = storage.get('locale', locale);
  if (!['ru', 'en', 'ja'].includes(lang)) lang = 'en';
  const savedPins = storage.get('pins', []);
  const systemTone = globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
  let theme = storage.get('tone', systemTone),
    tab = 'page',
    category = 'all',
    active = 0,
    currentStep = 0,
    opened = false,
    focusWord = null,
    modalPage = '',
    pins = new Set(Array.isArray(savedPins) ? savedPins.filter((k) => TERMS.some((t) => t[0] === k)) : []),
    q = 0,
    ans = -1,
    right = 0,
    list = QUIZ.slice(),
    scanned = null;
  const tx = (a, b, c) => (lang === 'ja' ? (c ?? JA[b] ?? b) : lang === 'ru' ? a : b),
    word = (t) => (lang === 'ja' ? t[2] + ' · ' + t[1] : t[lang === 'ru' ? 1 : 2]),
    tip = (t) => (lang === 'ja' ? JP_TIPS.get(t[0]) || t[4] : t[lang === 'ru' ? 3 : 4]),
    tr = (p) => tx(...p);
  const idx = new Map(TERMS.map((t, i) => [t[0], i])),
    pick = (k) => TERMS[idx.get(k)];
  const paths = {
    target: 'M12 2V7M12 17V22M2 12H7M17 12H22M20 12a8 8 0 1 1-16 0a8 8 0 0 1 16 0M12 12h.01',
    page: 'M4 4H20V20H4ZM4 9H20M14 9V20',
    play: 'M6 4L20 12L6 20Z',
    refresh: 'M20 11A8 8 0 1 0 18 18M20 4V11H14',
    guide: 'M3 4H9Q12 4 12 7Q12 4 15 4H21V19H15Q12 19 12 21Q12 19 9 19H3Z M12 7V20',
    words: 'M4 5H20M4 10H20M4 15H15M4 20H13M18 14L21 17L18 20',
    quiz: 'M13 2L4 14H11L10 22L20 9H13Z',
    find: 'M17 17L22 22M19 11a8 8 0 1 1-16 0a8 8 0 1 1 16 0',
    info: 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 16V11M12 7V7.3',
    scan: 'M3 8V5Q3 3 5 3H8M16 3H19Q21 3 21 5V8M21 16V19Q21 21 19 21H16M8 21H5Q3 21 3 19V16M7 8H17M12 8V17M9 17H15',
    right: 'M9 5L16 12L9 19',
    go: 'M4 12H20M14 6L20 12L14 18',
    back: 'M20 12H4M10 6L4 12L10 18',
    timer: 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6V12L16 14',
    taglock: 'M3 4L12 3L21 12L12 21L3 12ZM8 8H8.3V8.3H8Z',
    save: 'M6 3H18V21L12 17L6 21Z',
    react: 'M12 21L3.8 12.5C-2 5 7 0 12 6C17 0 26 5 20.2 12.5Z',
    close: 'M6 6L18 18M6 18L18 6',
    moon: 'M20.5 14A9 9 0 1 1 10 3A8 8 0 0 0 20.5 14Z',
    sun: 'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
    check: 'M4 12L10 18L20 6',
    upload: 'M4 16V21H20V16M12 16V3M6 9L12 3L18 9',
    lock: 'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
  };
  const ico = (k, n = 18) =>
    '<svg width="' +
    n +
    '" height="' +
    n +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    paths[k] +
    '"/></svg>';
  const cats = () => ({
    all: tx('Все', 'All'),
    star: tx('Избранное', 'Saved'),
    basics: tx('Основное', 'Basics'),
    find: tx('Поиск', 'Discovery'),
    watch: tx('Просмотр', 'Watching'),
    comments: tx('Комментарии', 'Comments'),
    community: tx('Сообщество', 'Community'),
    account: tx('Аккаунт', 'Account'),
    library: tx('Библиотека', 'Library'),
    create: tx('Загрузка', 'Uploading'),
    publish: tx('Публикация', 'Publishing'),
    manage: tx('Кабинет', 'Dashboard'),
  });
  function named(el, name) {
    el.title = name;
    el.setAttribute('aria-label', name);
  }
  const rehearse = () =>
    '<button class="rehearse" data-a="rehearse">' +
    ico('upload', 20) +
    '<span><b>' +
    tx('Потренироваться в загрузке', 'Practise uploading', '動画投稿を練習') +
    '</b><small>' +
    tx(
      'Пробный ролик · без публикации',
      'Sample video · nothing is posted',
      'サンプル動画のみ・投稿されません',
    ) +
    '</small></span>' +
    ico('right', 16) +
    '</button>';
  const pages = createPageTools({
    tx,
    word,
    tip,
    attr,
    ico,
    idx,
    pinBtn: (i) => pinBtn(i),
    lang: () => lang,
    root,
    isPage: () => tab === 'page' && !box.value.trim(),
    render,
    openTerm: detail,
    dialog: modal,
    rehearse,
  });
  function refresh() {
    document.documentElement.lang = lang;
    document.documentElement.dataset.tone = theme;
    $('#lang').value = lang;
    named($('#lang'), tx('Язык', 'Language', '言語'));
    $('#theme').innerHTML = ico(theme === 'day' ? 'moon' : 'sun', 18);
    named($('#theme'), tx('Сменить тему', 'Switch theme'));
    $('#info').innerHTML = ico('info', 18);
    named($('#info'), tx('О справочнике', 'About'));
    $('#glass').innerHTML = ico('find', 19);
    $('#resetQ').innerHTML = ico('close');
    named($('#resetQ'), tx('Очистить', 'Clear'));
    $('#scan').innerHTML = ico('scan', 21) + '<span>' + tx('Скриншот', 'Screenshot') + '</span>';
    named($('#scan'), tx('Прочитать текст на картинке', 'Read text in an image'));
    box.placeholder = tx('Поиск по смыслу или 日本語', 'Search by meaning or 日本語');
    named(box, tx('Искать по фразе или задаче', 'Find a label or task'));
    $('#close').innerHTML = ico('close');
    named($('#close'), tx('Закрыть', 'Close'));
    $('#foot').innerHTML =
      '<span>' +
      ico('lock', 13) +
      tx('Перевод на устройстве', 'On-device lookup') +
      '</span><button data-a="about">' +
      tx('О словаре', 'About') +
      ' · 0.4.0</button>';
    render();
  }
  function render() {
    // The sample uses the same lens as the website, in this document only.
    globalThis.YomeruLens?.stop();
    const query = box.value.trim();
    $('#resetQ').hidden = !box.value;
    $('#tabs').innerHTML = Object.entries({
      page: tx('Страница', 'Page'),
      guide: tx('Маршруты', 'Guides'),
      words: tx('Словарь', 'Dictionary'),
      quiz: tx('Практика', 'Practice'),
    })
      .map(
        ([id, title]) =>
          '<button data-a="tab" data-v="' +
          id +
          '" aria-pressed="' +
          (id === (query ? 'words' : tab)) +
          '">' +
          ico(id, 16) +
          title +
          '</button>',
      )
      .join('');
    if (query || tab === 'words') dictionary(query);
    else if (tab === 'guide') guide();
    else if (tab === 'page') pages.paint();
    else practice();
  }
  function guide() {
    const l = LESSONS[active];
    const groups = new Map([
      [0, tx('Плеер и комментарии', 'Player and comments')],
      [4, tx('Поиск и библиотека', 'Discovery and library')],
      [9, tx('Кабинет автора', 'Creator dashboard')],
    ]);
    const icons = {
      talk: 'words',
      find: 'find',
      player: 'play',
      filter: 'scan',
      results: 'find',
      follow: 'react',
      lists: 'save',
      visibility: 'lock',
      stats: 'words',
    };
    const tasks = LESSONS.map((item, n) => {
      const i = n;
      const title = groups.has(i) ? '<h2 class="group">' + groups.get(i) + '</h2>' : '';
      return (
        title +
        '<button data-a="guide" data-v="' +
        i +
        '" class="task ' +
        (active === i ? 'active' : '') +
        '">' +
        '<span class="glyph">' +
        ico(icons[item.id] || item.id, 19) +
        '</span><span>' +
        item[lang] +
        '<small class="jp" lang="ja">' +
        item.steps[0][0] +
        '</small></span><i class="arrow">' +
        ico('right', 15) +
        '</i></button>'
      );
    }).join('');
    const steps = l.steps
      .map(
        ([ja, ru, en, jp], i) =>
          '<li class="step"' +
          (opened && currentStep === i ? ' aria-current="step"' : '') +
          '><span class="num">' +
          (i + 1) +
          '</span><div><button class="stepLabel" data-a="term" data-v="' +
          idx.get(ja) +
          '"><span class="jp" lang="ja">' +
          ja +
          '</span><span class="sub">' +
          word(pick(ja)) +
          '</span></button>' +
          pages.locate(idx.get(ja)) +
          '<p>' +
          tx(ru, en, jp) +
          '</p></div></li>',
      )
      .join('');
    const next =
      active + 1 < LESSONS.length
        ? '<button class="next" data-a="guide" data-v="' +
          (active + 1) +
          '">' +
          LESSONS[active + 1][lang] +
          ico('go') +
          '</button>'
        : '<button class="next" data-a="tab" data-v="quiz">' +
          tx('Проверить себя', 'Practise') +
          ico('go') +
          '</button>';
    root.innerHTML =
      '<div class="layout ' +
      (opened ? 'opened' : '') +
      '"><div class="tasklist">' +
      tasks +
      '<div class="hometip">' +
      ico('scan', 17) +
      '<div>' +
      tx('Не получается выделить текст? ', 'Can’t select text? ') +
      '<button data-a="scan">' +
      tx('Вставь фрагмент скриншота.', 'Paste a cropped screenshot.') +
      '</button></div></div></div><div class="walk set"><button class="back" data-a="back">' +
      ico('back') +
      tx('Все маршруты', 'All guides') +
      '</button><div class="eyebrow soft">' +
      tx('Маршрут ', 'Guide ') +
      String(active + 1).padStart(2, '0') +
      ' / ' +
      LESSONS.length +
      '</div><h1>' +
      l[lang] +
      '</h1><div class="guidehelp">' +
      tx(
        'Выполняй шаги на Niconico. Здесь нажми на название кнопки, чтобы узнать, как оно читается.',
        'Follow the steps on Niconico. Select a label here to see how to read it.',
      ) +
      '</div>' +
      (['upload', 'timer', 'visibility', 'taglock'].includes(l.id) ? rehearse() : '') +
      '<ol>' +
      steps +
      '</ol><div class="hint"><b>' +
      ico('info', 15) +
      tx('На заметку', 'Good to know') +
      '</b>' +
      tr(l.hint) +
      '</div>' +
      next +
      '</div></div>';
  }
  const pinBtn = (i) =>
    '<button class="pin" data-a="pin" data-v="' +
    i +
    '" aria-pressed="' +
    pins.has(TERMS[i][0]) +
    '" aria-label="' +
    tx('Сохранить', 'Bookmark') +
    ' ' +
    TERMS[i][0] +
    '">' +
    ico('save', 19) +
    '</button>';
  function wordrow(t) {
    const i = idx.get(t[0]);
    return (
      '<div class="word"><button class="wordMain" data-a="term" data-v="' +
      i +
      '"><span lang="ja" class="jp">' +
      t[0] +
      '</span><span class="meaning">' +
      word(t) +
      '</span></button>' +
      pages.locate(i) +
      pinBtn(i) +
      '</div>'
    );
  }
  function dictionary(query) {
    const matching = !!query && scanned === query;
    const items = query
      ? matching
        ? parseLabels(query)
        : lookup(query)
      : TERMS.filter((t) => category === 'all' || (category === 'star' ? pins.has(t[0]) : t[5] === category));
    const buttons = query
      ? ''
      : '<div class="chips">' +
        Object.entries(cats())
          .map(
            ([k, name]) =>
              '<button data-a="category" data-v="' +
              k +
              '" aria-pressed="' +
              (category === k) +
              '">' +
              (k === 'star' ? ico('save', 14) : '') +
              name +
              '</button>',
          )
          .join('') +
        '</div>';
    const empty =
      category === 'star' && !query
        ? tx(
            'Нажми закладку рядом с нужным словом. Оно останется в этом браузере.',
            'Save a label with the bookmark icon. It will stay in this browser.',
          )
        : tx(
            'Такого совпадения пока нет. Попробуй короткое слово или вставь один японский фрагмент.',
            'No match yet. Try a short keyword or paste a single Japanese label.',
          );
    root.innerHTML =
      '<div class="words">' +
      buttons +
      '<div class="topline"><h2>' +
      (matching
        ? tx('Надписи на снимке', 'Labels in image')
        : query
          ? tx('Результаты', 'Results')
          : tx('Словарь', 'Dictionary')) +
      '</h2><span class="badge">' +
      items.length +
      ' / ' +
      TERMS.length +
      '</span></div>' +
      (matching
        ? '<div class="matchnote">' +
          tx(
            'Показаны знакомые надписи. Проверь их перед действием.',
            'Only recognised labels appear here. Check them before acting.',
          ) +
          '</div>'
        : '') +
      '<div class="set">' +
      (items.length
        ? items.map(wordrow).join('')
        : '<div class="empty">' +
          empty +
          '<button class="cta" data-a="tab" data-v="words">' +
          tx('Все слова', 'All labels') +
          '</button></div>') +
      '</div></div>';
  }
  function show(title, html, type) {
    modalPage = type;
    $('#mTitle').textContent = title;
    $('#body').innerHTML = html;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function detail(i) {
    focusWord = i;
    const t = TERMS[i];
    const routes = LESSONS.map((l, j) => {
      const step = l.steps.findIndex((s) => s[0] === t[0]);
      if (step < 0) return '';
      const inGuide = opened && tab === 'guide' && !box.value.trim() && j === active;
      const label = inGuide
        ? tx('Вернуться к шагу ', 'Back to step ') + (step + 1)
        : tx('Инструкция · ', 'Guide · ') + l[lang] + tx(' · шаг ', ' · step ') + (step + 1);
      const aria = inGuide ? label + ' · ' + l[lang] : label;
      return (
        '<button class="next" data-a="guide" data-v="' +
        j +
        '" data-step="' +
        step +
        '" aria-label="' +
        attr(aria) +
        '">' +
        label +
        ico('go') +
        '</button>'
      );
    }).join('');
    show(
      cats()[t[5]],
      '<div class="gapline"><h1 class="jp" lang="ja">' +
        t[0] +
        '</h1>' +
        pinBtn(i) +
        '</div><div class="reading"><span lang="ja">' +
        t[6] +
        '</span> · ' +
        attr(romaji(t[6])) +
        '</div><h2>' +
        word(t) +
        '</h2><p>' +
        tip(t) +
        '</p>' +
        pages.locateTerm(i) +
        routes,
      'term',
    );
  }
  function practice() {
    let b = '';
    if (q === list.length) {
      b =
        '<div class="face">✳</div><h1>' +
        tx('Готово', 'Finished') +
        ' · ' +
        right +
        ' / ' +
        list.length +
        '</h1><button class="cta" data-a="again">' +
        tx('Ещё раз', 'Try again') +
        ico('go') +
        '</button>';
    } else {
      const t = list[q],
        done = ans !== -1,
        ok = ans === t.correct;
      b =
        '<div class="topline"><b>' +
        tx('Выбери вариант', 'Choose a label') +
        '</b><span class="muted">' +
        (q + 1) +
        ' / ' +
        list.length +
        '</span></div><progress max="' +
        list.length +
        '" value="' +
        (q + Number(done)) +
        '"></progress><h2>' +
        tr(t.q) +
        '</h2>';
      b += t.options
        .map(
          (s, i) =>
            '<button class="choice ' +
            (!done ? '' : i === t.correct ? 'good' : i === ans ? 'bad' : '') +
            '" data-a="ans" data-v="' +
            i +
            '" ' +
            (done ? 'disabled' : '') +
            '><span class="badge">' +
            (done && i === t.correct ? ico('check', 16) : 'ABC'[i]) +
            '</span><span class="jp" lang="ja">' +
            s +
            '</span></button>',
        )
        .join('');
      if (done)
        b +=
          '<div class="hint" role="status"><b>' +
          (ok
            ? tx('Верно', 'Correct')
            : tx('Правильный вариант — ', 'Correct label · ') + t.options[t.correct]) +
          '</b>' +
          tr(t.why) +
          '</div><button class="cta" data-a="next">' +
          (q === list.length - 1 ? tx('Показать результат', 'See results') : tx('Дальше', 'Next')) +
          ico('go') +
          '</button>';
    }
    root.innerHTML = '<div class="center set quiz">' + b + '</div>' + rehearse();
  }
  function info() {
    show(
      'Yomeru · 0.4.0',
      '<h2>' +
        tx('Японский на Niconico', 'Japanese on Niconico') +
        '</h2><p>' +
        tx(
          'Независимый справочник. Введи «отложить», douga или 動画. Нажми японскую надпись, чтобы узнать чтение и смысл. В практике можно спокойно ошибаться.',
          'Independent guide. Try “schedule”, douga or 動画. Pick a Japanese label to see its reading and meaning. Practise without affecting your account.',
        ) +
        '</p><p>' +
        tx(
          'В расширении кнопка «Найти кнопки» запускает поиск знакомых надписей на текущей странице Niconico. Перевод и распознавание снимков работают локально. Чтобы убрать подсказки, нажми Esc на странице. Важные действия сверяй с оригиналом.',
          'In the extension, Find controls looks for familiar labels on the current Niconico page. Translation and screenshot recognition run locally. Press Esc on the page to turn hints off. Check important actions against the original.',
        ) +
        '</p><p>' +
        tx(
          'Выбери RU или EN и нажми «Перевести страницу». Знакомые кнопки изменятся прямо на сайте. Наведи курсор на имя или заголовок либо выдели короткую фразу для примерного чтения. Текст обрабатывается в этой вкладке.',
          'Choose EN or RU and click Translate page. Matching controls change in place. Hover over a title or creator name, or select a short phrase for an estimated reading. Text stays in this tab.',
          'EN または RU を選ぶと、対応するボタンを直接翻訳できます。動画名や投稿者名にカーソルを合わせるか、短い文章を選択するとローマ字の読み方が表示されます。読みは推定で、処理はこのタブ内で完結します。',
        ) +
        '</p><details><summary>' +
        tx('Как подключить в Chrome', 'Add to Chrome') +
        '</summary><p>' +
        tx(
          'Распакуй папку. Открой chrome://extensions, включи режим разработчика, нажми «Загрузить распакованное расширение» и выбери папку с manifest.json. Значок Yomeru открывает боковую панель.',
          'Unzip the folder. At chrome://extensions, turn on Developer mode, select Load unpacked and pick the folder with manifest.json. Click the Yomeru icon for the side panel.',
        ) +
        '</p></details><details><summary>' +
        tx('Источники и лицензии', 'Sources and licences') +
        '</summary><p class="muted">' +
        tx(
          'Разметка на ПК и в приложении может различаться. Внешние ссылки открываются по клику.',
          'Desktop and mobile labels can differ. External links open only on request.',
        ) +
        '</p><ul>' +
        SOURCES.map(
          ([name, url]) =>
            '<li><a href="' +
            attr(url) +
            '" target="_blank" rel="noopener noreferrer">' +
            attr(name) +
            '</a></li>',
        ).join('') +
        '</ul><a href="ocr/NOTICES.txt" target="_blank" rel="noopener">Tesseract OCR</a> · <a href="ocr/TOOLCHAIN.txt" target="_blank" rel="noopener">Toolchain</a> · <a href="fonts/Onest.txt" target="_blank" rel="noopener">Onest</a> · <a href="fonts/Japanese.txt" target="_blank" rel="noopener">Noto Sans JP</a> · <a href="IPADIC.txt" target="_blank" rel="noopener">MeCab IPADIC</a></details>',
      'info',
    );
  }
  function clear() {
    box.value = '';
    scanned = null;
  }
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('button[data-a]');
    if (!el) return;
    const key = el.dataset.a,
      v = el.dataset.v,
      i = Number(v);
    if (key === 'page' || key === 'locate') return pages.perform(key, v);
    if (key === 'rehearse') return startTraining();
    if (key === 'term') return detail(i);
    if (key === 'pin') {
      const name = TERMS[i][0];
      pins.has(name) ? pins.delete(name) : pins.add(name);
      storage.set('pins', [...pins]);
      el.setAttribute('aria-pressed', String(pins.has(name)));
      if (category === 'star' && !box.value && tab === 'words') {
        render();
        if (!modal.open) root.querySelector('.pin,.empty button')?.focus();
      }
      return;
    }
    if (key === 'about') return info();
    if (key === 'scan') return scan();
    if (key === 'category') category = v;
    if (key === 'tab') {
      clear();
      tab = v;
      category = 'all';
      opened = false;
    }
    if (key === 'guide') {
      if (modal.open) modal.close();
      clear();
      tab = 'guide';
      active = i;
      currentStep = Number(el.dataset.step ?? 0);
      opened = true;
    }
    if (key === 'back') opened = false;
    if (key === 'ans' && ans === -1) {
      ans = i;
      if (ans === list[q].correct) right++;
    }
    if (key === 'next') {
      q++;
      ans = -1;
    }
    if (key === 'again') {
      q = right = 0;
      ans = -1;
      for (let j = list.length - 1; j > 0; j--) {
        const k = Math.floor(Math.random() * (j + 1));
        [list[j], list[k]] = [list[k], list[j]];
      }
    }
    render();
    if (['guide', 'back', 'tab', 'next', 'again'].includes(key)) window.scrollTo(0, 0);
    if (key === 'ans') root.querySelector('[data-a="next"]')?.focus();
    if (key === 'next' || key === 'again') root.querySelector('.choice,[data-a="again"]')?.focus();
    if (key === 'tab') document.querySelector('#tabs [aria-pressed="true"]')?.focus();
    if (key === 'category') root.querySelector('.chips [aria-pressed="true"]')?.focus();
    if (key === 'back') root.querySelector('.tasklist [data-v="' + active + '"]')?.focus();
    if (key === 'guide') {
      const step = root.querySelector('.step[aria-current="step"]');
      step?.querySelector('button')?.focus({ preventScroll: true });
      if (
        step &&
        (el.hasAttribute('data-step') ||
          step.getBoundingClientRect().bottom > innerHeight ||
          matchMedia('(min-width: 761px)').matches)
      ) {
        step.scrollIntoView({ block: 'center' });
      }
    }
  });
  box.addEventListener('input', () => {
    scanned = null;
    render();
  });
  $('#resetQ').onclick = () => {
    clear();
    render();
    box.focus();
  };
  $('#lang').onchange = () => {
    lang = $('#lang').value;
    storage.set('locale', lang);
    pages.language();
    refresh();
  };
  $('#theme').onclick = () => {
    theme = theme === 'day' ? 'night' : 'day';
    storage.set('tone', theme);
    refresh();
  };
  $('#info').onclick = info;
  $('#close').onclick = () => modal.close();
  document.addEventListener('keydown', (e) => {
    if (modal.open || e.isComposing) return;
    if (e.key === 'Escape') {
      if (document.activeElement === $('#lang')) return;
      if (box.value) $('#resetQ').click();
      else if (tab === 'guide' && opened) root.querySelector('.back')?.click();
    }
    if (e.key === 'Enter' && document.activeElement === box && box.value.trim() && !e.isComposing) {
      e.preventDefault();
      root.querySelector('.wordMain')?.click();
    }
    if (
      e.key === '/' &&
      document.activeElement !== $('#lang') &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      document.activeElement !== box
    ) {
      e.preventDefault();
      box.focus();
    }
  });
  modal.addEventListener('close', () => {
    // The browser queues the close event. Reopening with a paste or a drop
    // can start the next recognition job before the previous event arrives.
    if (modal.open) return;
    modalPage = '';
    $('#body').replaceChildren();
    if (focusWord != null) {
      root
        .querySelectorAll('button[data-a="pin"]')
        .forEach((el) => el.setAttribute('aria-pressed', String(pins.has(TERMS[+el.dataset.v][0]))));
      focusWord = null;
    }
    generation++;
  });
  let generation = 0;
  function scan() {
    generation++;
    show(
      tx('Скриншот', 'Screenshot'),
      '<h2>' +
        tx('Что написано на кнопке?', 'What does this button say?') +
        '</h2><p>' +
        tx(
          'Вырежи одну кнопку или короткий список. Вставь сюда через Ctrl+V или выбери файл.',
          'Crop a button or short menu. Paste here with Ctrl+V or choose a file.',
        ) +
        '</p><button class="drop" id="drop">' +
        ico('scan', 29) +
        tx('Выбрать фрагмент', 'Choose image') +
        '</button><canvas id="capture" width="1" height="1" hidden></canvas><button id="example">' +
        tx('Попробовать на примере', 'Try a sample') +
        '</button><div id="scanStatus" role="status" class="muted">' +
        tx(
          'Текст распознаётся на устройстве. Снимок не сохраняется.',
          'Processed on this device. The image is never saved.',
        ) +
        '</div><div hidden id="parsed"><label for="readout">' +
        tx('Исправь текст, если нужно', 'Correct the text if needed') +
        '</label><textarea rows="3" maxlength="1600" lang="ja" id="readout" spellcheck="false"></textarea><button class="cta" id="accept">' +
        tx('Разобрать надписи', 'Look up labels') +
        ico('go') +
        '</button></div>',
      'scan',
    );
    $('#example').onclick = async () => {
      const ticket = generation;
      const canvas = document.createElement('canvas');
      canvas.width = 175;
      canvas.height = 112;
      const g = canvas.getContext('2d');
      g.fillStyle = '#24233c';
      g.fillRect(0, 0, 175, 112);
      g.font = '550 18px NicoJ, sans-serif';
      await document.fonts.load(g.font, '投稿動画 動画投稿 タイマー公開');
      if (ticket !== generation) return;
      g.fillStyle = '#fff';
      ['投稿動画', '動画投稿', 'タイマー公開'].forEach((label, i) => g.fillText(label, 16, 30 + 31 * i));
      canvas.toBlob((f) => {
        if (f && ticket === generation) readImage(f);
      }, 'image/png');
    };
    const drop = $('#drop');
    drop.onclick = () => $('#file').click();
    drop.ondragover = (e) => {
      e.preventDefault();
      drop.classList.add('drag');
    };
    drop.ondragleave = () => drop.classList.remove('drag');
    drop.ondrop = (e) => {
      e.preventDefault();
      drop.classList.remove('drag');
      if (e.dataTransfer.files[0]) readImage(e.dataTransfer.files[0]);
    };
    $('#accept').onclick = () => {
      let raw = $('#readout').value.trim().slice(0, 1600);
      if (!raw) return;
      scanned = parseLabels(raw).length ? raw : null;
      box.value = raw.replace(/[\n\r]+/g, ' ');
      if (scanned) scanned = box.value;
      tab = 'words';
      category = 'all';
      modal.close();
      render();
      window.scrollTo(0, 0);
    };
  }
  async function readImage(file) {
    if (!modal.open) scan();
    const id = ++generation,
      st = $('#scanStatus'),
      c = $('#capture'),
      out = $('#readout');
    st.textContent = tx('Читаю надпись…', 'Reading the label…');
    $('#parsed').hidden = true;
    c.hidden = true;
    out.value = '';
    $('#accept').disabled = true;
    out.oninput = () => {
      $('#accept').disabled = !out.value.trim();
    };
    $('#example').disabled = true;
    try {
      if (!/^image\/(png|jpe?g|bmp|webp)$/i.test(file.type) || file.size > 14000000) {
        st.textContent = tx(
          'Выбери PNG, JPEG, BMP или WebP до 14 МБ.',
          'Choose a PNG, JPEG, BMP or WebP under 14 MB.',
        );
        return;
      }
      const img = await createImageBitmap(file);
      if (id !== generation) {
        img.close();
        return;
      }
      if (img.width * img.height > 2200000 || img.width > 3000 || img.height > 1800) {
        img.close();
        st.textContent = tx(
          'Вырежи одну кнопку или меню поменьше, чтобы текст читался чётко.',
          'Crop a smaller menu or a single button for better results.',
        );
        return;
      }
      const scale = Math.min(3, 2400 / img.width, 1800 / img.height),
        w = Math.round(img.width * scale),
        h = Math.round(img.height * scale);
      c.width = w + 24;
      c.height = h + 24;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 12, 12, w, h);
      img.close();
      const ocr = document.createElement('canvas');
      ocr.width = c.width;
      ocr.height = c.height;
      const work = ocr.getContext('2d', { willReadFrequently: true });
      work.drawImage(c, 0, 0);
      let pix = ctx.getImageData(12, 12, w, h),
        a = pix.data,
        sum = 0;
      for (let i = 0; i < a.length; i += 4) sum += a[i] + a[i + 1] + a[i + 2];
      if (sum / (w * h * 3) < 127) {
        for (let i = 0; i < a.length; i += 4) {
          a[i] = 255 - a[i];
          a[i + 1] = 255 - a[i + 1];
          a[i + 2] = 255 - a[i + 2];
        }
        work.putImageData(pix, 12, 12);
      }
      c.hidden = false;
      const before = ctx.getImageData(12, 12, w, h).data;
      let lo = 255,
        hi = 0;
      for (let i = 0; i < before.length; i += 4) {
        const gray = (77 * before[i] + 150 * before[i + 1] + 29 * before[i + 2]) >> 8;
        lo = Math.min(lo, gray);
        hi = Math.max(hi, gray);
      }
      if (hi - lo < 12) {
        st.textContent = tx(
          'Текст не виден. Вставь снимок поконтрастнее.',
          'No text is visible. Try a higher-contrast crop.',
        );
        return;
      }
      const text = (await YomeruOCR.read(ocr)).trim();
      if (id !== generation) return;
      out.value = text;
      $('#parsed').hidden = false;
      out.oninput();
      st.textContent = text
        ? tx('Проверь иероглифы по картинке.', 'Check the characters against the image.')
        : tx('Текст не распознан. Попробуй крупнее.', 'No text found. Try a larger crop.');
    } catch (err) {
      if (id === generation)
        st.textContent = tx(
          'Проверь, что папка ocr на месте. Попробуй небольшой PNG или JPEG с чётким текстом.',
          'Keep the ocr folder beside the app. Try a small, clear PNG or JPEG crop.',
        );
    } finally {
      if (id === generation) $('#example').disabled = false;
    }
  }
  $('#scan').onclick = scan;
  $('#file').onchange = (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) readImage(f);
  };
  document.addEventListener('dragover', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) e.preventDefault();
  });
  document.addEventListener('drop', (e) => {
    if (e.defaultPrevented) return;
    const f = e.dataTransfer?.files?.[0];
    if (!f) return;
    e.preventDefault();
    if (!modal.open || modalPage === 'scan') readImage(f);
  });
  document.addEventListener('paste', (e) => {
    const f = e.clipboardData?.files?.[0];
    if (f?.type.startsWith('image/') && (!modal.open || modalPage === 'scan')) {
      e.preventDefault();
      readImage(f);
    }
  });
  function startTraining() {
    show(
      tx('Тренажёр загрузки', 'Upload practice', '動画投稿の練習'),
      '<div id="training"></div>',
      'training',
    );
    yomeruTraining({ root: $('#training'), tx, attr, ico, pick, close: () => modal.close() });
  }
  refresh();
  if (globalThis.location?.hash === '#upload') startTraining();
})();
