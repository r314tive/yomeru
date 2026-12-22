'use strict';
(() => {
  if (globalThis.yomeruPortListener) return;
  let active;
  globalThis.yomeruPortListener = (port) => {
    if (port.name !== 'yomeru-panel' || port.sender?.id !== chrome.runtime.id) return;
    const old = active;
    active = port;
    if (old) old.disconnect();
    port.onDisconnect.addListener(() => {
      void chrome.runtime.lastError;
      if (port !== active) return;
      active = null;
      globalThis.YomeruLens?.stop();
    });
  };
  chrome.runtime.onConnect.addListener(globalThis.yomeruPortListener);
})();
