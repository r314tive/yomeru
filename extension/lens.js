// Runs in the extension's isolated world. No network access, site CSS
// changes, synthetic clicks, page text export or permanent page listeners.
(() => {
  'use strict';
  if (globalThis.YomeruLens) return;

  const control = [
    'button',
    'a[href]',
    'summary',
    'label',
    'legend',
    'select',
    'input[placeholder]',
    'textarea[placeholder]',
    'input[aria-label]',
    'input[aria-labelledby]',
    'input[title]',
    'input[type="file"]',
    'input[type="button"]',
    'input[type="submit"]',
    'input[type="reset"]',
    'input[type="checkbox"]',
    'input[type="radio"]',
    'textarea[aria-label]',
    'textarea[aria-labelledby]',
    'textarea[title]',
    '[role="button"]',
    '[role="link"]',
    '[role="tab"]',
    '[role="switch"]',
    '[role="menuitem"]',
    '[role="menuitemcheckbox"]',
    '[role="menuitemradio"]',
    '[role="option"]',
    '[role="radio"]',
    '[role="checkbox"]',
    '[role="slider"]',
    '[role="combobox"]',
    '[role="searchbox"]',
    '[tabindex][aria-label]',
    '[tabindex][aria-labelledby]',
    '[tabindex][title]',
    'nav[aria-label]',
    '[role="navigation"][aria-label]',
    '[aria-controls][aria-label]',
    '[aria-haspopup][aria-label]',
    '[aria-pressed][aria-label]',
    '[role="toolbar"][aria-label]',
    '[role="menu"][aria-label]',
    '[role="dialog"][aria-label]',
  ].join(',');
  const privateArea = [
    '[contenteditable]:not([contenteditable="false"])',
    '[role="log"]',
    '[role="feed"] [role="article"]',
    '[data-comment-id]',
    '[data-comment-body]',
    '[data-comment-text]',
    '[data-user-content]',
    '[class*="commentText" i]',
    '[class*="comment-text" i]',
    '[class*="commentBody" i]',
    '[class*="comment-body" i]',
    '[class*="commentMessage" i]',
    '[class*="comment-message" i]',
    '[class*="commentItem" i]',
    '[class*="comment-item" i]',
    '[class*="comment-row" i]',
    '[class*="commentRow" i]',
    '[class*="commentLayer" i]',
    '[class*="comment-layer" i]',
    '[class~="comment" i]',
    '[itemprop="comment"]',
    '[role="comment"]',
    '[data-comment]',
    '[data-testid*="comment-text" i]',
    '[data-testid*="comment-item" i]',
    '[class*="videoDescription" i]',
    '[class*="video-description" i]',
    'pre',
    'code',
  ].join(',');
  const editable =
    'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, [role="textbox"], [role="searchbox"], [contenteditable]:not([contenteditable="false"])';
  const skip = privateArea + ',[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"],[disabled]';
  const normal = (text) =>
    text
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s\u200b]/gu, '');
  const field = 'input,textarea,select,[role="textbox"],[role="searchbox"],[role="combobox"]';
  const container = 'nav,[role="navigation"],[role="toolbar"],[role="menu"],[role="dialog"]';
  const omitted = 'script,style,svg,noscript,template,option,rt,rp,' + field + ',' + privateArea;
  const visible = (el) => {
    if (
      !el.isConnected ||
      el.closest(skip) ||
      el.matches(':disabled,input[type="password"],input[type="hidden"]')
    )
      return false;
    if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
      return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  // Only short, complete labels on UI controls. Never read field values,
  // text in a contenteditable, arbitrary paragraphs or text from a feed.
  function caption(el) {
    if (el.matches(field + ',' + container)) return '';
    let text = '',
      budget = 32;
    function walk(node) {
      for (const n of node.childNodes) {
        if (--budget < 0 || text.length > 100) return;
        if (n.nodeType === 3) {
          const value = (state?.local?.original(n) ?? n.data).slice(0, 101);
          // A separate numeric badge is not part of the button's name.
          if (state?.local && n.parentElement !== el && /^[\s()（）0-9０-９,.，]+$/.test(value)) continue;
          text += value;
        } else if (n.nodeType === 1 && !n.matches(omitted + ',[hidden]')) {
          // Responsive controls often keep both captions in the DOM.
          const style = getComputedStyle(n);
          if (style.display !== 'none' && style.visibility !== 'hidden') walk(n);
        }
      }
    }
    walk(el);
    return budget >= 0 && text.length <= 100 ? text : '';
  }
  function identify(el, dictionary) {
    if (el.closest(skip) || el.matches('input[type="password"],input[type="hidden"]')) return;
    const read = (key) => (state?.local ? state.local.original(el, key) : el.getAttribute(key));
    if (state?.local && !state.local.allowed(el)) return;
    let alt = read('aria-label');
    // A single short label referenced by the control, never a field value,
    // a description paragraph, or content in a comment or editor.
    const ref = el.getAttribute('aria-labelledby')?.trim();
    if (ref) {
      if (ref.length > 128 || /\s/.test(ref)) return;
      const label = el.ownerDocument.getElementById(ref);
      if (!label || !state.scope.contains(label)) {
        state.missingNames.add(ref);
        return;
      }
      if (!label.matches('label,span,b,strong,legend')) return;
      state.names.add(label);
      if (label.closest(skip)) return;
      const name = caption(label);
      if (!name || (alt && normal(alt) !== normal(name))) return;
      alt = name;
    }
    const text = caption(el);
    const keys = [alt, text, read('title'), read('placeholder')];
    // A conflicting Japanese accessible name is significant, even if it is
    // not in the dictionary. Avoid falling back to a shorter visible label.
    if (alt && /[ぁ-ヿ一-龯]/u.test(alt) && (alt.length > 120 || !dictionary.has(normal(alt)))) return;
    let match;
    for (const raw of keys) {
      if (!raw || raw.length > 120) continue;
      const found = dictionary.get(normal(raw));
      if (found && match && found !== match) return;
      if (found) match = found;
    }
    // Never equate e.g. 非公開 with 公開 by a substring or fuzzy match.
    if (
      match &&
      text &&
      /[ぁ-ヿ一-龯]/u.test(text) &&
      !dictionary.has(normal(text)) &&
      /公開|削除|購入|支払|フォロー|登録|退会|投稿する|送信|保存|キャンセル|ロック|解約/u.test(match[0])
    )
      return;
    if (match && visible(el)) return match;
  }

  function element(tag, parent, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }
  function darkPage() {
    // Respect an explicit page palette even if the OS has the opposite theme.
    for (const el of [document.body, document.documentElement]) {
      if (!el) continue;
      const style = getComputedStyle(el);
      const rgb = style.backgroundColor.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/);
      if (rgb && Number(rgb[4] ?? 1) >= 0.6) return rgb[1] * 0.299 + rgb[2] * 0.587 + rgb[3] * 0.114 < 135;
      if (style.colorScheme === 'dark' || style.colorScheme === 'light') return style.colorScheme === 'dark';
    }
    return matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function overlay(mount, ru) {
    const host = element('div', mount);
    host.setAttribute('data-yomeru-lens', '');
    const shadow = host.attachShadow({ mode: 'closed' });
    const css = new CSSStyleSheet();
    css.replaceSync(`
      :host { all:initial!important; display:block!important; position:fixed!important; inset:0!important;
        z-index:2147483647!important; pointer-events:none!important; }
      * {box-sizing:border-box; pointer-events:none;
        font:400 13px/1.45 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,"Hiragino Kaku Gothic ProN","Yu Gothic UI",Meiryo,sans-serif}
      .layer {--paper:#fff; --ink:#242629; --sub:#565b62; --line:#c8cdd2; --accent:#0671c5}
      .dark {--paper:#292b2e; --ink:#f7f8f9; --sub:#c0c6ce; --line:#50545a; --accent:#68bafa}
      [hidden]{display:none!important}
      .ring,.card,.markers i,.hint {position:absolute}
      .ring {border:2px solid var(--accent); border-radius:4px; box-shadow:0 0 0 1px var(--paper)}
      .card,.hint {color:var(--ink); background:var(--paper); border-radius:4px;
        box-shadow:0 2px 8px #0003; border:1px solid var(--line); width:max-content; overflow-wrap:anywhere}
      .card {padding:7px 11px 8px; max-width:min(304px,calc(100vw - 16px)); border-top:2px solid var(--accent)}
      .card strong {display:block; font-size:15px; font-weight:700}
      .card small {display:block; color:var(--sub); font-size:12px; margin:1px 0 4px}
      .card b {font-weight:600; font-size:14px; color:var(--accent)}
      .hint {bottom:12px; left:50%; transform:translateX(-50%); max-width:94vw;
        padding:6px 10px; text-align:center}
      .hint b {font-weight:700; color:var(--accent)}
      .markers i {border-bottom:2px dotted var(--accent); filter:drop-shadow(0 1px 0 var(--paper))}
    `);
    shadow.adoptedStyleSheets = [css];
    const layer = element('div', shadow, 'layer');
    const markers = element('div', layer, 'markers');
    const hint = element('div', layer, 'hint');
    hint.hidden = true;
    element('b', hint).textContent = 'Yomeru   ';
    const prompt = element('span', hint);
    const ring = element('div', layer, 'ring');
    const card = element('div', layer, 'card');
    ring.hidden = card.hidden = true;
    card.setAttribute('role', 'status');
    const jp = element('strong', card);
    jp.lang = 'ja';
    const pronunciation = element('small', card);
    const label = element('b', card);
    label.lang = ru ? 'ru' : 'en';
    return { host, layer, markers, hint, prompt, ring, card, jp, pronunciation, label };
  }
  let state = null;
  function stop() {
    if (!state) return;
    state.controller.abort();
    state.observer?.disconnect();
    state.content?.stop();
    state.local?.restore();
    cancelAnimationFrame(state.frame);
    clearTimeout(state.timer);
    clearTimeout(state.fade);
    state.ui?.host.remove();
    state = null;
  }
  function emit(msg) {
    if (!state) return;
    try {
      if (state.onEvent) state.onEvent(msg);
      else chrome.runtime.sendMessage(msg)?.catch(() => {});
    } catch {
      stop();
    }
  }
  function scan() {
    if (!state) return [];
    const s = state;
    if (!s.scope.isConnected) {
      stop();
      return [];
    }
    const hits = new Map(),
      groups = new Map();
    s.names = new Set();
    s.missingNames = new Set();
    // showModal() makes the rest of the document inert without setting
    // the inert attribute. Do not locate a similar button behind the dialog.
    const activeModal = document.activeElement?.closest('dialog:modal');
    s.modal =
      activeModal && s.scope.contains(activeModal) ? activeModal : s.scope.querySelector('dialog:modal');
    for (const el of (s.modal || s.scope).querySelectorAll(s.controls)) {
      const row = identify(el, s.dictionary);
      if (!row) continue;
      // Avoid duplicate marks for a labelled SVG wrapper inside a button.
      const parent = el.parentElement?.closest(control);
      if (parent && hits.get(parent) === row) continue;
      hits.set(el, row);
      if (!groups.has(row[0])) groups.set(row[0], []);
      groups.get(row[0]).push(el);
    }
    s.local?.apply(hits, s.scope);
    // Drop our own synchronous substitutions, never schedule a restore/translate loop.
    if (s.local) s.observer?.takeRecords();
    s.hits = hits;
    s.groups = groups;
    if (s.target && hits.get(s.target) !== s.targetRow) s.target = null;
    const rows = Array.from(groups, ([ja, els]) => ({ id: ja, ja, count: els.length }));
    s.signature = JSON.stringify(rows);
    scheduleDraw();
    return rows;
  }
  function scheduleDraw() {
    if (state && !state.frame && (state.ui || state.target || state.mode !== 'list')) {
      state.frame = requestAnimationFrame(draw);
    }
  }
  function inView(r) {
    return (
      r.width > 1 && r.height > 1 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight
    );
  }
  function place(el, x, y, w, h) {
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  }
  function positionCard(ui, r, reading = false) {
    const w = ui.card.offsetWidth,
      h = ui.card.offsetHeight;
    const clamp = (x, limit) => Math.max(8, Math.min(limit - 8, x));
    // Keep an exercise's tooltip inside its own column when space permits.
    // The reading and guide next to a sample should remain visible.
    const sample = state.scope !== document && state.scope.getBoundingClientRect();
    const centered = r.left + (r.width - w) / 2;
    const x = clamp(
      sample && sample.width > w + 12
        ? Math.max(sample.left + 6, Math.min(centered, sample.right - w - 6))
        : centered,
      innerWidth - w,
    );
    const y = clamp(r.top + (r.height - h) / 2, innerHeight - h);
    const sides = [
      [x, r.bottom + 9],
      [x, r.top - h - 9],
      [r.right + 9, y],
      [r.left - w - 9, y],
    ];
    if (!reading && sample && r.bottom + 9 + h > sample.bottom) [sides[0], sides[1]] = [sides[1], sides[0]];
    const spot = sides.find(
      ([a, b]) => a >= 8 && b >= 8 && a + w <= innerWidth - 8 && b + h <= innerHeight - 8,
    );
    // On a very small screen prefer the outline alone over covering a control.
    if (spot) {
      ui.card.style.left = spot[0] + 'px';
      ui.card.style.top = spot[1] + 'px';
    } else ui.card.hidden = true;
    if (
      !ui.hint.hidden &&
      Math.max(r.bottom, spot ? spot[1] + h : 0) + 8 > ui.hint.getBoundingClientRect().top
    )
      ui.hint.hidden = true;
  }
  function draw() {
    const s = state;
    if (!s) return;
    s.frame = 0;
    const mount =
      s.target?.closest('dialog[open]') ||
      (s.modal?.isConnected && s.modal.open && s.modal) ||
      document.fullscreenElement ||
      document.documentElement;
    if (s.ui?.host.parentNode !== mount) {
      s.ui?.host.remove();
      s.ui = overlay(mount, s.ru);
    }
    const ui = s.ui;
    ui.layer.classList.toggle('dark', darkPage());
    ui.hint.hidden = s.mode !== 'pick';
    if (!ui.hint.hidden)
      ui.prompt.textContent = s.ja
        ? s.unknown
          ? '一致する項目がありません · Esc で終了'
          : '項目を選んでください · Esc で終了'
        : s.unknown
          ? s.ru
            ? 'Нет точного перевода   ·   Esc — выход'
            : 'No exact match   ·   Esc to exit'
          : s.ru
            ? 'Выбери надпись   ·   Esc — выход'
            : 'Pick a label   ·   Esc to exit';
    let n = 0;
    if (s.mode === 'pick' || s.mode === 'labels') {
      const positions = [];
      for (const el of s.hits.keys()) {
        const r = el.getBoundingClientRect();
        if (!inView(r)) continue;
        const x = Math.max(0, r.left + r.width / 2);
        const y = Math.max(0, r.top + r.height / 2);
        if (!el.contains(document.elementFromPoint(x, y))) continue;
        const w = Math.min(112, Math.max(10, r.width - 8));
        positions.push([x - w / 2, r.bottom - 2, w, 0]);
        if (positions.length >= 80) break;
      }
      // Batch writes after measuring controls to avoid layout thrashing.
      for (const pos of positions) {
        const mark = ui.markers.children[n++] || element('i', ui.markers);
        place(mark, ...pos);
      }
    }
    while (ui.markers.childElementCount > n) ui.markers.lastChild.remove();
    const reading = s.content?.current();
    ui.host.toggleAttribute('data-yomeru-reading', Boolean(reading));
    if (reading) {
      ui.ring.hidden = true;
      ui.card.hidden = false;
      ui.jp.textContent = reading.text;
      ui.pronunciation.textContent = s.ru ? 'Ромадзи · примерное чтение' : 'Rōmaji · estimated reading';
      ui.label.lang = 'ja-Latn';
      ui.label.textContent = reading.latin;
      positionCard(ui, reading.rect, true);
      return;
    }
    const row = s.hits.get(s.target);
    const r = row && s.target.getBoundingClientRect();
    if (!r || !inView(r)) {
      ui.ring.hidden = ui.card.hidden = true;
      return;
    }
    ui.ring.hidden = ui.card.hidden = false;
    place(ui.ring, r.left - 3, r.top - 3, r.width + 6, r.height + 6);
    if (ui.jp.textContent !== row[0] || ui.label.lang === 'ja-Latn') {
      ui.label.lang = s.ru ? 'ru' : 'en';
      ui.jp.textContent = row[0];
      ui.pronunciation.textContent = row.slice(2, 4).filter(Boolean).join(' · ');
      ui.label.textContent = row[1];
    }
    positionCard(ui, r);
  }
  function target(el, timed = false) {
    const s = state;
    if (!s) return;
    clearTimeout(s.fade);
    if (el) s.unknown = false;
    s.target = el;
    s.targetRow = s.hits.get(el);
    if (timed) s.fade = setTimeout(() => target(null), 5000);
    scheduleDraw();
  }
  function show(id) {
    if (!state) return false;
    const before = state.signature;
    scan();
    const s = state;
    if (s && s.signature !== before) emit({ type: 'yomeru:change' });
    const items = s?.groups.get(id);
    if (!items?.length) return false;
    const index = (items.indexOf(s.lastShown) + 1) % items.length;
    const el = (s.lastShown = items[index]);
    el.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
    target(el, true);
    return true;
  }
  function start({ terms, lang, mode, root, onEvent, nativeTerms, readings = false } = {}) {
    stop();
    if (!Array.isArray(terms) || !['pick', 'labels', 'list', 'native'].includes(mode)) return [];
    const native = mode === 'native';
    if (native && (!['ru', 'en'].includes(lang) || !Array.isArray(nativeTerms) || !globalThis.YomeruNative))
      return [];
    const scope = root || document;
    if (!scope?.isConnected) return [];
    const dictionary = new Map();
    const entries = native ? nativeTerms.map((t) => [t[0], t[lang === 'ru' ? 1 : 2], t[3] || '', '']) : terms;
    for (const row of entries) {
      if (!Array.isArray(row) || !row[0] || !row[1]) continue;
      const key = normal(row[0]);
      dictionary.set(key, dictionary.has(key) ? null : row.slice(0, 4));
    }
    if (!native)
      for (const [variant, canonical] of [
        ['動画を投稿する', '動画投稿'],
        ['動画を投稿', '動画投稿'],
        ['いいね', 'いいね！'],
        ['プレイヤー設定', 'プレーヤー設定'],
      ]) {
        if (!dictionary.has(normal(variant)) && dictionary.has(normal(canonical)))
          dictionary.set(normal(variant), dictionary.get(normal(canonical)));
      }
    const s = (state = {
      scope,
      dictionary,
      local: native ? globalThis.YomeruNative.create(normal, dictionary, privateArea) : null,
      controls: native ? control + ',' + globalThis.YomeruNative.extra : control,
      ru: lang === 'ru',
      ja: lang === 'ja',
      mode,
      onEvent,
      controller: new AbortController(),
      frame: 0,
      target: null,
      ui: null,
    });
    const listen = (event, fn) =>
      window.addEventListener(event, fn, { capture: true, signal: s.controller.signal });
    const inside = (el) => el instanceof Element && scope.contains(el) && !s.ui?.host.contains(el);
    if (native && readings && globalThis.YomeruReadings) {
      s.content = globalThis.YomeruReadings.attach({ scope, inside, listen, draw: scheduleDraw });
    }
    function hit(el) {
      if (!inside(el)) return null;
      for (let t = el; t && t !== scope; t = t.parentElement) {
        if (s.hits.has(t)) return t;
        if (t.matches(control) && !t.matches(container)) {
          // A radio or checkbox is often the clickable part of its label.
          // Recognize the label only for its own otherwise unnamed input.
          if (
            t.matches('input[type="radio"],input[type="checkbox"]') &&
            !t.matches('[aria-label],[aria-labelledby],[title],:disabled') &&
            !t.closest(skip)
          ) {
            const label = t.labels?.length === 1 && t.labels[0];
            if (label && s.hits.has(label)) return label;
          }
          // A nested icon with a matching accessible name is deduplicated
          // during scan. Let it resolve to its labelled outer button.
          const parent = t.parentElement?.closest(control);
          if (!s.hits.has(parent) || identify(t, dictionary) !== s.hits.get(parent)) return null;
        }
      }
      return null;
    }
    function hover(e) {
      if (s.mode === 'list') return;
      const el = hit(e.target);
      if (s.local && !el) {
        if (s.target) target(null);
        return;
      }
      if (el !== s.target) target(el);
    }
    function choose(el) {
      const row = el && identify(el, dictionary);
      if (!row || row !== s.hits.get(el)) {
        s.unknown = true;
        target(null);
        return;
      }
      s.mode = 'list';
      // Suppress the second half of a double click. It must not activate
      // the underlying site control as soon as the first pick succeeds.
      s.shield = el;
      s.until = performance.now() + 500;
      target(el, true);
      emit({ type: 'yomeru:pick', ja: row[0] });
    }
    const cancel = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    function pickElement(el) {
      // The control may have been replaced before the batched SPA scan.
      if (s.timer) changed();
      if (state === s) choose(hit(el));
    }
    function intercept(e) {
      if (!inside(e.target) || e.target.closest(editable)) return;
      if (s.mode !== 'pick') {
        if (
          s.shield &&
          performance.now() < s.until &&
          (s.shield.contains(e.target) || s.shield.control === e.target)
        )
          cancel(e);
        return;
      }
      // Unknown interactive controls also stay inert during selection.
      cancel(e);
      if (e.type === 'click' && e.button === 0) pickElement(e.target);
    }
    function keyboard(e) {
      if (root && !inside(e.target)) return;
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') {
        if (s.mode === 'list' && !s.target) return;
        if (!e.target.closest?.(editable)) cancel(e);
        emit({ type: 'yomeru:stop' });
        if (state === s) stop();
      } else if (['Enter', ' '].includes(e.key) && inside(e.target) && !e.target.closest(editable)) {
        if (s.mode !== 'pick') {
          if (e.repeat && s.shield?.contains(e.target)) cancel(e);
          return;
        }
        cancel(e);
        s.heldKey = e.key;
        if (!e.repeat) pickElement(e.target);
      }
    }
    for (const event of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'auxclick', 'dblclick'])
      listen(event, intercept);
    for (const event of ['pointerover', 'focusin']) listen(event, hover);
    for (const event of ['pointerout', 'focusout'])
      listen(event, (e) => {
        if (
          s.mode !== 'list' &&
          s.target &&
          (!(e.relatedTarget instanceof Node) || !s.target.contains(e.relatedTarget))
        )
          target(null);
      });
    listen('keydown', keyboard);
    // A site may implement Space activation on keyup rather than click.
    listen('keyup', (e) => {
      if (s.heldKey !== e.key) return;
      s.heldKey = null;
      if (inside(e.target) && !e.target.closest(editable)) cancel(e);
    });
    listen('resize', () => {
      scheduleDraw();
      // A responsive menu can change visibility without a DOM mutation.
      if (!s.timer) s.timer = setTimeout(changed, 280);
    });
    listen('scroll', scheduleDraw);
    listen('pagehide', () => {
      if (!root) emit({ type: 'yomeru:stop' });
      stop();
    });
    listen('fullscreenchange', () => {
      s.ui?.host.remove();
      s.ui = null;
      scheduleDraw();
    });
    const changed = () => {
      if (state !== s) return;
      clearTimeout(s.timer);
      s.timer = 0;
      const before = s.signature;
      scan();
      if (state === s && before !== s.signature) emit({ type: 'yomeru:change' });
    };
    s.observer = new MutationObserver((records) => {
      if (state !== s) return;
      s.content?.update(records);
      if (s.timer) return;
      const relevant = records.some((r) => {
        const owner = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        if (!owner || owner === s.ui?.host) return false;
        if (owner.closest(privateArea))
          return (
            r.type === 'attributes' &&
            owner.matches(privateArea) &&
            [...s.hits.keys(), ...s.names].some((el) => owner.contains(el))
          );
        if (
          s.names.size &&
          [...s.names].some(
            (el) => el.contains(owner) || !el.isConnected || (r.type === 'attributes' && owner.contains(el)),
          )
        )
          return true;
        if (
          s.missingNames.size &&
          (r.type === 'childList' || r.attributeName === 'id') &&
          [...s.missingNames].some((id) => scope.contains(document.getElementById(id)))
        )
          return true;
        if (r.type === 'characterData') return !!owner.closest(s.controls);
        if (r.type === 'attributes')
          return !!owner.closest(s.controls) || !!owner.querySelector(s.controls) || s.hits.has(owner);
        if (owner.closest(s.controls)) return true;
        return [...r.addedNodes, ...r.removedNodes].some(
          (n) =>
            n.nodeType === 1 && n !== s.ui?.host && (n.matches(s.controls) || n.querySelector(s.controls)),
        );
      });
      if (relevant) s.timer = setTimeout(changed, s.local ? 95 : 280);
    });
    s.observer.observe(scope, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        'aria-label',
        'aria-labelledby',
        'id',
        'href',
        'tabindex',
        'type',
        'contenteditable',
        'data-comment-id',
        'data-comment-body',
        'data-comment-text',
        'data-comment',
        'data-user-content',
        'data-testid',
        'itemprop',
        'role',
        'title',
        'placeholder',
        'translate',
        'label',
        'value',
        'data-video-title',
        'data-author',
        'hidden',
        'aria-hidden',
        'disabled',
        'aria-disabled',
        'inert',
        'open',
        'class',
        'style',
      ],
    });
    return scan();
  }
  globalThis.YomeruLens = Object.freeze({ start, scan, show, stop });
})();
