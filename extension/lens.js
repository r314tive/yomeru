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
    'input[title]',
    'input[type="file"]',
    'input[type="button"]',
    'input[type="submit"]',
    'input[type="reset"]',
    'input[type="checkbox"]',
    'input[type="radio"]',
    'textarea[aria-label]',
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
  const omitted = 'script,style,svg,noscript,template,option,' + field + ',' + privateArea;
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
        if (n.nodeType === 3) text += n.data.slice(0, 101);
        else if (n.nodeType === 1 && !n.matches(omitted + ',[hidden]')) walk(n);
      }
    }
    walk(el);
    return budget >= 0 && text.length <= 100 ? text : '';
  }
  function identify(el, dictionary) {
    if (el.closest(skip) || el.matches('input[type="password"],input[type="hidden"]')) return;
    const alt = el.getAttribute('aria-label');
    const text = caption(el);
    const keys = [alt, text, el.getAttribute('title'), el.getAttribute('placeholder')];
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
  function overlay(scope, ru) {
    const mount = scope.closest?.('dialog[open]') || document.fullscreenElement || document.documentElement;
    const host = element('div', mount);
    host.setAttribute('data-yomeru-lens', '');
    const shadow = host.attachShadow({ mode: 'closed' });
    const css = new CSSStyleSheet();
    css.replaceSync(`
      :host { all:initial!important; display:block!important; position:fixed!important; inset:0!important;
        z-index:2147483647!important; pointer-events:none!important; color-scheme:light!important; }
      * { box-sizing:border-box; pointer-events:none; font:500 13px/1.4 system-ui,"Yu Gothic UI",sans-serif; }
      [hidden]{display:none!important}
      .ring,.card,.markers i,.hint {position:absolute}
      .ring {border:2px solid #795be9; border-radius:8px; background:#b9a2ff1f; box-shadow:0 0 0 1px #fff9}
      .card,.hint {color:#fff; background:#23223b; box-shadow:0 5px 25px #15132438; border:1px solid #ffffff24}
      .card {padding:11px 15px 13px; border-radius:13px; max-width:min(330px,calc(100vw - 16px)); width:max-content;
        overflow-wrap:anywhere; max-height:calc(100vh - 16px); overflow:hidden}
      .card strong {display:block; font-size:17px; font-weight:700; color:#d8fd79}
      .card small {display:block; color:#d4cbff; font-size:12px; margin:2px 0 5px}
      .card b {font-weight:620; font-size:15px}
      .hint {bottom:14px; left:50%; transform:translateX(-50%); width:max-content; max-width:94vw;
        padding:8px 14px; border-radius:12px; text-align:center}
      .hint b {font-weight:700; color:#d8fd79}
      .markers i {border-bottom:2px dotted #8f73ee; filter:drop-shadow(0 1px 0 #ffffffe6)}
    `);
    shadow.adoptedStyleSheets = [css];
    const markers = element('div', shadow, 'markers');
    const hint = element('div', shadow, 'hint');
    hint.hidden = true;
    element('b', hint).textContent = 'Yomeru   ';
    const prompt = element('span', hint);
    const ring = element('div', shadow, 'ring');
    const card = element('div', shadow, 'card');
    ring.hidden = card.hidden = true;
    card.setAttribute('role', 'status');
    const jp = element('strong', card);
    jp.lang = 'ja';
    const pronunciation = element('small', card);
    const label = element('b', card);
    label.lang = ru ? 'ru' : 'en';
    return { host, markers, hint, prompt, ring, card, jp, pronunciation, label };
  }
  let state = null;
  function stop() {
    if (!state) return;
    state.controller.abort();
    state.observer?.disconnect();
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
    for (const el of s.scope.querySelectorAll(control)) {
      const row = identify(el, s.dictionary);
      if (!row) continue;
      // Avoid duplicate marks for a labelled SVG wrapper inside a button.
      const parent = el.parentElement?.closest(control);
      if (parent && hits.get(parent) === row) continue;
      hits.set(el, row);
      if (!groups.has(row[0])) groups.set(row[0], []);
      groups.get(row[0]).push(el);
    }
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
  function draw() {
    const s = state;
    if (!s) return;
    s.frame = 0;
    if (!s.ui?.host.isConnected) s.ui = overlay(s.scope, s.ru);
    const ui = s.ui;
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
    if (s.mode !== 'list') {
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
    const row = s.hits.get(s.target);
    const r = row && s.target.getBoundingClientRect();
    if (!r || !inView(r)) {
      ui.ring.hidden = ui.card.hidden = true;
      return;
    }
    ui.ring.hidden = ui.card.hidden = false;
    place(ui.ring, r.left - 3, r.top - 3, r.width + 6, r.height + 6);
    if (ui.jp.textContent !== row[0]) {
      ui.jp.textContent = row[0];
      ui.pronunciation.textContent = row.slice(2, 4).filter(Boolean).join(' · ');
      ui.label.textContent = row[1];
    }
    const w = ui.card.offsetWidth,
      h = ui.card.offsetHeight;
    const y = r.bottom + h + 18 <= innerHeight ? r.bottom + 10 : r.top - h - 10;
    ui.card.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + (r.width - w) / 2)) + 'px';
    ui.card.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px';
    if (s.mode === 'pick' && y + h > innerHeight - 58) ui.hint.hidden = true;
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
  function start({ terms, lang, mode, root, onEvent } = {}) {
    stop();
    if (!Array.isArray(terms) || !['pick', 'labels', 'list'].includes(mode)) return [];
    const scope = root || document;
    if (!scope?.isConnected) return [];
    const dictionary = new Map();
    for (const row of terms) {
      if (!Array.isArray(row) || !row[0] || !row[1]) continue;
      const key = normal(row[0]);
      dictionary.set(key, dictionary.has(key) ? null : row.slice(0, 4));
    }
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
    function hit(el) {
      if (!inside(el)) return null;
      for (let t = el; t && t !== scope; t = t.parentElement) {
        if (s.hits.has(t)) return t;
        if (t.matches(control) && !t.matches(container)) return null;
      }
      return null;
    }
    function hover(e) {
      if (s.mode === 'list') return;
      const el = hit(e.target);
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
    function intercept(e) {
      if (!inside(e.target) || e.target.closest(editable)) return;
      if (s.mode !== 'pick') {
        if (s.shield && performance.now() < s.until && s.shield.contains(e.target)) cancel(e);
        return;
      }
      // Unknown interactive controls also stay inert during selection.
      const owner = e.target.closest(control);
      cancel(e);
      if (!owner || (owner.matches(container) && !s.hits.has(owner))) {
        if (e.type === 'click') choose(null);
        return;
      }
      if (e.type === 'click' && e.button === 0) {
        if (!s.hits.has(owner)) changed();
        if (state === s) choose(owner);
      }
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
        const owner = e.target.closest(control);
        cancel(e);
        if (!owner || (owner.matches(container) && !s.hits.has(owner))) return;
        if (!e.repeat) choose(owner);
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
    listen('resize', () => {
      scheduleDraw();
      // A responsive menu can change visibility without a DOM mutation.
      if (!s.timer) s.timer = setTimeout(changed, 280);
    });
    listen('scroll', scheduleDraw);
    listen('pagehide', stop);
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
      if (state !== s || s.timer) return;
      const relevant = records.some((r) => {
        const owner = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        if (!owner || owner.closest(privateArea) || owner === s.ui?.host) return false;
        if (r.type === 'characterData') return !!owner.closest(control);
        if (r.type === 'attributes')
          return owner.matches(control) || !!owner.querySelector(control) || s.hits.has(owner);
        if (owner.closest(control)) return true;
        return [...r.addedNodes, ...r.removedNodes].some(
          (n) => n.nodeType === 1 && n !== s.ui?.host && (n.matches(control) || n.querySelector(control)),
        );
      });
      if (relevant) s.timer = setTimeout(changed, 280);
    });
    s.observer.observe(scope, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        'aria-label',
        'role',
        'title',
        'placeholder',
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
