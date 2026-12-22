// Temporary, reversible UI labels. Keep the site's elements, listeners, markup and form values.
(() => {
  'use strict';
  if (globalThis.YomeruNative) return;
  const content = [
    '[data-user-content]',
    '[data-comment]',
    '[data-video-title]',
    '[data-author]',
    'a[href*="/watch/"]',
    'a[href*="/user/"]',
    'a[href*="/tag/"]',
    'a[href*="/series/"]',
    'a[href*="/mylist/"]',
    'a[href*="/channel/"]',
    '[class*="videoTitle" i]',
    '[class*="video-title" i]',
    '[class*="videoCard-title" i]',
    '[class*="userName" i]',
    '[class*="user-name" i]',
    '[class*="authorName" i]',
    '[class*="channelName" i]',
    '[class*="playlistTitle" i]',
    '[class*="tagItem" i]',
    '[class*="tag-item" i]',
    '[data-testid*="video-title" i]',
    '[itemprop="name"]',
    '[itemprop="description"]',
    '[itemprop="author"]',
    '[translate="no"]',
    'h1',
    'ruby',
    'code',
    'pre',
    'script',
    'style',
    'svg',
    'iframe',
    'object',
    'textarea:not([placeholder]):not([aria-label]):not([title])',
  ].join(',');
  const extra = [
    '[role=heading]:not([aria-level="1"])',
    'nav h2',
    'nav h3',
    'aside h2',
    'aside h3',
    'form h2',
    'form h3',
    'dialog h2',
    'dialog h3',
    '[role=dialog] h2',
    '[role=dialog] h3',
    'nav > strong',
    '[role=menu] > strong',
    '.sampleRow > strong',
    '[aria-haspopup="menu"]',
    '[role=tablist] [role=tab]',
    '[role=toolbar] [tabindex]',
    '[role=menu] [tabindex]',
    '[role=menu] [role=menuitem]',
    '[role=tooltip]',
  ].join(',');
  function create(normal, dictionary, excluded) {
    // All keys are ordinary text nodes or a short allowlist of attributes.
    // Read through our previous translation without undoing it on every scan.
    const changes = new Map();
    const current = (node, key) => (key ? node.getAttribute(key) : node.data);
    const set = (node, key, value) => {
      if (key) node.setAttribute(key, value);
      else node.data = value;
    };
    function original(node, key = '') {
      const record = changes.get(node)?.get(key);
      const value = current(node, key);
      return record && value === record.translated ? record.source : value;
    }
    function allowed(el) {
      return (
        !el.closest(content) &&
        !el.closest(excluded) &&
        !el.isContentEditable &&
        !el.matches('input[type=password],input[type=hidden],input[autocomplete=one-time-code]')
      );
    }
    let keep;
    function remember(node, key, row) {
      const source = original(node, key);
      if (!source || source.length > 120 || dictionary.get(normal(source)) !== row) return;
      const translated = source.replace(/\S(?:[\s\S]*\S)?/u, () => row[1]);
      if (translated === source) return;
      let list = keep.get(node);
      if (!list) keep.set(node, (list = new Map()));
      list.set(key, { source, translated });
    }
    function text(el, row) {
      if (el.matches('input,textarea,select,[role=textbox],[role=searchbox],[role=combobox]')) return;
      // Do not collapse a label split across styled or interactive descendants.
      const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let count = 0;
      for (let node = walker.nextNode(); node && ++count <= 40; node = walker.nextNode()) {
        const owner = node.parentElement;
        if (
          !original(node)?.trim() ||
          !allowed(owner) ||
          owner.closest('select,textarea,[role=textbox],rt,rp,script,style,[hidden],[aria-hidden=true]')
        )
          continue;
        const interactive = owner.closest('button,a[href],label,summary,[role=button]');
        if (interactive && interactive !== el && el.contains(interactive)) continue;
        remember(node, '', row);
      }
    }
    function apply(hits, scope) {
      keep = new Map();
      for (const [el, row] of hits) {
        if (!allowed(el)) continue;
        text(el, row);
        for (const attr of ['aria-label', 'placeholder', 'title']) remember(el, attr, row);
        const id = el.getAttribute('aria-labelledby');
        if (id && !/\s/.test(id)) {
          const label = el.ownerDocument.getElementById(id);
          if (
            label &&
            scope.contains(label) &&
            allowed(label) &&
            label.matches('span,label,strong,legend,b') &&
            !label.closest('a,button,[role=button]')
          )
            text(label, row);
        }
      }
      // An option without a value attribute submits its label. Leave it untouched.
      for (const el of scope.querySelectorAll('select > option[value],select > optgroup > option[value]')) {
        if (
          !allowed(el) ||
          el.hasAttribute('label') ||
          el.childNodes.length !== 1 ||
          el.firstChild.nodeType !== 3
        )
          continue;
        const src = original(el.firstChild);
        const row = src.length <= 120 && dictionary.get(normal(src));
        if (row) remember(el.firstChild, '', row);
      }
      for (const [node, props] of changes) {
        for (const [key, record] of props) {
          if (!keep.get(node)?.has(key) && current(node, key) === record.translated)
            set(node, key, record.source);
        }
      }
      changes.clear();
      for (const [node, props] of keep) {
        for (const [key, record] of props)
          if (current(node, key) !== record.translated) set(node, key, record.translated);
        changes.set(node, props);
      }
      keep = null;
    }
    function restore() {
      for (const [node, props] of changes) {
        for (const [key, record] of props)
          if (current(node, key) === record.translated) set(node, key, record.source);
      }
      changes.clear();
    }
    return { original, allowed, apply, restore };
  }
  globalThis.YomeruNative = Object.freeze({ create, extra });
})();
