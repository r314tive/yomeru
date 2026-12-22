// All interaction with the current video site stays in the side panel.
// Without the extension runtime, the standalone HTML leaves this adapter inactive.
'use strict';
const YomeruBridge = (() => {
  const available = !!(globalThis.chrome?.runtime?.id && chrome.scripting && chrome.tabs);
  const supported = new Set([
    'www.nicovideo.jp',
    'nicovideo.jp',
    'sp.nicovideo.jp',
    'www.upload.nicovideo.jp',
    'upload.nicovideo.jp',
    'garage.nicovideo.jp',
    'live.nicovideo.jp',
    'ch.nicovideo.jp',
    'm.nicovideo.jp',
  ]);
  function section(url) {
    try {
      const u = new URL(url);
      const path = decodeURIComponent(u.pathname).replaceAll('\\', '/');
      // Some SPA routers use #/path or #!/path without a document change.
      const fragment = decodeURIComponent(u.hash.slice(1).split('?')[0])
        .replace(/^!/, '')
        .replaceAll('\\', '/');
      const restricted = /(?:^|\/)(?:login|account|payment|oauth|checkout|password|billing)(?:[/?;]|$)/i;
      if (
        u.protocol !== 'https:' ||
        u.port ||
        !supported.has(u.hostname) ||
        u.username ||
        u.password ||
        restricted.test(path) ||
        restricted.test(fragment)
      )
        return '';
      if (
        /^(?:garage|(?:www\.)?upload)\./.test(u.host) ||
        /^\/(?:garage|upload|my\/video)(?:\/|$)/.test(path)
      )
        return 'manage';
      if (/^live\./.test(u.host)) return 'community';
      if (/^\/watch\//.test(path)) return 'watch';
      if (/^\/(?:search|tag|ranking|genre)(?:\/|$)/.test(path)) return 'find';
      if (/^\/(?:my|user|mylist|series)(?:\/|$)/.test(path)) return 'library';
      return 'home';
    } catch {
      return '';
    }
  }
  let session,
    pending = 0,
    changed = () => {},
    debounce;
  const valid = (rows) =>
    Array.isArray(rows)
      ? rows
          .filter(
            (row) =>
              row &&
              typeof row.ja === 'string' &&
              row.id === row.ja &&
              Number.isSafeInteger(row.count) &&
              row.count > 0 &&
              TERMS.some((t) => t[0] === row.ja),
          )
          .slice(0, TERMS.length)
      : [];
  function stop(reason = '') {
    pending++;
    clearTimeout(debounce);
    const old = session;
    session = undefined;
    if (old) {
      try {
        old.port.disconnect();
      } catch {}
      if (reason) changed({ type: 'stop', reason });
    }
  }
  function invoke(s, command, arg) {
    return chrome.scripting
      .executeScript({
        target: { tabId: s.tabId, documentIds: [s.doc] },
        func: (cmd, value) => {
          const lens = globalThis.YomeruLens;
          if (!lens) return null;
          if (cmd === 'start') return lens.start(value);
          if (cmd === 'scan') return lens.scan();
          if (cmd === 'show') return lens.show(value);
          if (cmd === 'stop') {
            lens.stop();
            return true;
          }
          return null;
        },
        args: [command, arg ?? null],
      })
      .then((entries) => entries[0]?.result);
  }
  async function connect(mode, lang, readings = true) {
    stop();
    const rev = pending;
    if (!available) return { error: 'offline' };
    let s;
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (rev !== pending) return;
      if (!tab?.url) return { error: 'grant' };
      const area = section(tab.url);
      if (!area || !Number.isInteger(tab.id)) return { error: 'site' };
      // Pin the isolated script and cleanup port to a single top-level document.
      const files = ['lens.js', 'lifetime.js'];
      if (mode === 'native') {
        files.unshift('native.js');
        if (readings) files.unshift('native-data.js', 'reading-engine.js', 'readings.js');
      }
      const [entry] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files,
      });
      if (rev !== pending) return;
      if (!entry?.documentId) throw Error();
      const [current] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (rev !== pending) return;
      if (current?.id !== tab.id || current.windowId !== tab.windowId || current.url !== tab.url)
        return { error: 'switch' };
      const doc = entry.documentId;
      s = { tabId: tab.id, win: tab.windowId, doc, area, mode };
      const port = chrome.tabs.connect(tab.id, { name: 'yomeru-panel', documentId: doc });
      s.port = port;
      session = s;
      port.onDisconnect.addListener(() => {
        void chrome.runtime.lastError;
        if (session === s) stop('grant');
      });
      const terms = TERMS.map((t) => [
        t[0],
        lang === 'ja' ? t[2] + ' · ' + t[1] : t[lang === 'ru' ? 1 : 2],
        t[6],
        romaji(t[6]),
      ]);
      const nativeTerms = mode === 'native' ? YomeruReadings.controls(NATIVE_TERMS) : null;
      const rows = await invoke(s, 'start', { terms, lang, mode, nativeTerms, readings });
      if (session !== s) {
        if (session?.doc !== s.doc) void invoke(s, 'stop').catch(() => {});
        return;
      }
      if (!Array.isArray(rows)) throw Error();
      return { area: s.area, mode, rows: valid(rows) };
    } catch {
      if (rev !== pending) return;
      if (session === s) stop();
      return { error: 'grant' };
    }
  }
  async function show(ja) {
    const s = session;
    if (!s || !TERMS.some((t) => t[0] === ja)) return false;
    try {
      return (await invoke(s, 'show', ja)) === true && s === session;
    } catch {
      if (session === s) stop('grant');
      return false;
    }
  }
  if (available) {
    chrome.tabs.onActivated.addListener(({ tabId, windowId }) => {
      if (session?.win === windowId && session.tabId !== tabId) stop('switch');
    });
    // Moving a tab into another window can keep its document and port alive.
    const releaseTab = (tabId) => {
      if (session?.tabId === tabId) stop('switch');
    };
    chrome.tabs.onDetached.addListener(releaseTab);
    chrome.tabs.onRemoved.addListener(releaseTab);
    chrome.tabs.onUpdated.addListener((tabId, change) => {
      if (session?.tabId !== tabId) return;
      // pushState may also report 'loading'. The document-scoped port and
      // pagehide listener terminate the session on a real document change.
      if (!change.url) return;
      // Single-page navigation may keep the same document and port alive.
      const area = section(change.url);
      if (!area) return stop('switch');
      if (area !== session.area) {
        session.area = area;
        changed({ type: 'area', area });
      }
    });
    chrome.runtime.onMessage.addListener((msg, sender) => {
      const s = session;
      if (
        !s ||
        sender.id !== chrome.runtime.id ||
        sender.tab?.id !== s.tabId ||
        sender.documentId !== s.doc ||
        sender.frameId !== 0
      )
        return;
      if (msg?.type === 'yomeru:stop') stop('ended');
      if (msg?.type === 'yomeru:pick' && TERMS.some((t) => t[0] === msg.ja)) {
        s.mode = 'list';
        changed({ type: 'pick', ja: msg.ja });
      }
      if (msg?.type === 'yomeru:change') {
        clearTimeout(debounce);
        debounce = setTimeout(async () => {
          if (session !== s) return;
          try {
            const rows = await invoke(s, 'scan');
            if (session === s && Array.isArray(rows)) changed({ type: 'change', rows: valid(rows) });
          } catch {
            if (session === s) stop('switch');
          }
        }, 240);
      }
    });
    window.addEventListener('pagehide', () => stop());
  }
  return {
    available,
    section,
    connect,
    show,
    stop,
    listen(fn) {
      changed = fn;
    },
  };
})();
