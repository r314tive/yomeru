// Word lookup happens here, in the same isolated world as the visible text.
// No title, author or selection passes through the extension messaging bridge.
(() => {
  'use strict';
  if (globalThis.YomeruReadings) return;
  function controls(rows) {
    const kana = new Map(TERMS.map((t) => [t[0], t[6]]));
    return rows.map((t) => [t[0], t[1], t[2], t[3] || kana.get(t[0]) || '']);
  }
  const names = [
    'a[href*="/watch/"]',
    'a[href*="/user/"]',
    'a[href*="/channel/"]',
    '[class*="videoTitle" i]',
    '[class*="video-title" i]',
    '[data-video-title]',
    '[class*="userName" i]',
    '[class*="user-name" i]',
    '[class*="authorName" i]',
    '[class*="channelName" i]',
    '[data-author]',
    '[data-testid*="video-title" i]',
    '[itemprop="author"] [itemprop="name"]',
    'main h1[itemprop="headline"]',
    '[data-yomeru-sample-title]',
  ].join(',');
  const editor =
    'input, textarea, select, [role=textbox], [role=searchbox], [contenteditable]:not([contenteditable=false]), [data-private], [data-yomeru-lens], [inert], [hidden], [aria-hidden=true]';
  const excluded =
    editor +
    ', [role=log], [role=comment], [data-comment], [data-comment-id], [data-user-content], [class*="commentText" i], [class*="comment-body" i]';
  const japanese = (s) => s && s.length <= 160 && /[ぁ-ヿ一-龯々ｦ-ﾟ]/u.test(s);
  function attach({ scope, inside, listen, draw }) {
    const matches = (el) =>
      el.matches(names) || (el.matches('h1') && /^\/(?:watch|user|series|mylist)\//.test(location.pathname));
    let source,
      ready,
      delay,
      revision = 0,
      closed = false;
    const valid = (el) => inside(el) && el.isConnected && !el.closest(excluded);
    function title(el) {
      if (!el || !valid(el) || !matches(el)) return '';
      // Read only a short title, never a whole result card or its nested forms.
      const nested = el.querySelector(
        '[data-video-title], [class*="videoTitle" i], [class*="video-title" i], [itemprop="name"]',
      );
      const part = nested || el;
      if (
        !valid(part) ||
        part.querySelector('input,textarea,select,[contenteditable],[role=textbox],button,form')
      )
        return '';
      const caption = part.getAttribute('title') || part.getAttribute('aria-label');
      if (caption && japanese(caption)) return caption.trim();
      let text = '',
        count = 0;
      const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (++count > 30 || text.length > 160) return '';
        if (!node.parentElement.closest('rt,rp,svg,style,script,time,' + excluded))
          text += node.data.slice(0, 161);
      }
      return text.trim();
    }
    function clear() {
      clearTimeout(delay);
      revision++;
      source = ready = null;
      draw();
    }
    function offer(item) {
      if (!japanese(item.text)) return clear();
      if (source && !item.range && item.el === source.el && item.text === source.text) return;
      clear();
      source = item;
      const id = revision;
      delay = setTimeout(
        async () => {
          if (id !== revision || closed) return;
          try {
            const latin = await globalThis.YomeruRomanizer.read(item.text);
            if (closed || id !== revision) return;
            if (!latin || latin === item.text) return clear();
            ready = { ...item, latin };
            draw();
          } catch {
            if (id === revision) clear();
          }
        },
        item.range ? 85 : 180,
      );
    }
    function enter(e) {
      if (source?.range && !document.getSelection()?.isCollapsed) return;
      if (!inside(e.target)) return clear();
      const el = e.target.closest(names + ',h1');
      if (el && valid(el)) offer({ el, text: title(el) });
      else if (source) clear();
    }
    function exit(e) {
      if (!source || source.range || (e.relatedTarget instanceof Node && source.el.contains(e.relatedTarget)))
        return;
      clear();
    }
    function selection() {
      const sel = document.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount !== 1) {
        if (source?.range) clear();
        return;
      }
      const range = sel.getRangeAt(0);
      const base = range.commonAncestorContainer;
      const el = base.nodeType === 1 ? base : base.parentElement;
      if (
        !el ||
        !inside(el) ||
        !el.isConnected ||
        el.closest(editor) ||
        el.closest('button,label,[role=button],[role=menuitem],[role=tab],nav') ||
        document.activeElement?.closest(editor) ||
        el.querySelector(editor) ||
        (base.nodeType !== 3 && el.childElementCount > 24)
      )
        return clear();
      if (base.nodeType === 3 && range.endOffset - range.startOffset > 160) return clear();
      const text = range.toString().trim();
      offer({ el, text, range: range.cloneRange() });
    }
    function update(records) {
      if (!source) return;
      const { el, range } = source;
      if (!el.isConnected) return clear();
      if (!records.some((r) => el.contains(r.target) || (r.type === 'attributes' && r.target.contains(el))))
        return;
      if (range) selection();
      else offer({ el, text: title(el) });
    }
    function current() {
      if (!ready || !ready.el.isConnected) return null;
      const rect = (ready.range || ready.el).getBoundingClientRect();
      if (
        !rect.height ||
        !rect.width ||
        rect.right < 0 ||
        rect.left > innerWidth ||
        rect.bottom < 0 ||
        rect.top > innerHeight
      )
        return null;
      return { ...ready, rect };
    }
    for (const ev of ['pointerover', 'focusin']) listen(ev, enter);
    for (const ev of ['pointerout', 'focusout']) listen(ev, exit);
    listen('selectionchange', selection);
    listen('blur', (ev) => {
      if (ev.target === window) clear();
    });
    return {
      current,
      update,
      stop() {
        closed = true;
        revision++;
        clearTimeout(delay);
        source = ready = null;
        globalThis.YomeruRomanizer?.release();
      },
    };
  }
  globalThis.YomeruReadings = Object.freeze({ controls, attach });
})();
