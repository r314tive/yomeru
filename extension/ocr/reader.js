// Input is a caller-provided, already cropped and scaled canvas. No tab access.
(() => {
  'use strict';
  const folder = new URL('.', document.currentScript.src);
  const local = name => new URL(name, folder).href;
  let worker, idleTimer, fallback, queue = Promise.resolve();

  function loadScript(name) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = local(name);
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Cannot open bundled OCR file ' + name));
      document.head.appendChild(script);
    });
  }

  function stop() {
    clearTimeout(idleTimer);
    if (worker) worker.terminate();
    worker = null;
  }

  async function recognize(image) {
    // Chromium restricts file:// workers. Load the same local scripts directly.
    if (folder.protocol === 'file:' || typeof Worker === 'undefined') {
      if (!fallback) fallback = Promise.all([
        loadScript('tesseract-core-simd-lstm.js'), loadScript('assets.js'), loadScript('engine.js')
      ]).catch(error => { fallback = null; throw error; });
      await fallback;
      return window.yomeruRecognize(image);
    }
    return new Promise((resolve, reject) => {
      clearTimeout(idleTimer);
      if (!worker) worker = new Worker(local('worker.js'));
      const timeout = setTimeout(() => fail('OCR timeout'), 45000);
      function fail(error) {
        clearTimeout(timeout);
        stop();
        reject(new Error(error));
      }
      worker.onmessage = ({ data }) => {
        if (data.error) return fail(data.error);
        clearTimeout(timeout);
        worker.onmessage = worker.onerror = worker.onmessageerror = null;
        idleTimer = setTimeout(stop, 60000);
        resolve(data.text);
      };
      worker.onerror = event => fail(event.message || 'Cannot initialize OCR worker');
      worker.onmessageerror = () => fail('Cannot transfer image');
      worker.postMessage(image, [image.pixels.buffer]);
    });
  }

  window.YomeruOCR = Object.freeze({
    async read(canvas) {
      const { width, height } = canvas;
      if (!width || !height || width * height > 16777216) throw new Error('Invalid crop size');
      const rgba = canvas.getContext('2d').getImageData(0, 0, width, height).data;
      const pixels = new Uint8Array(width * height);
      for (let i = 0, p = 0; i < pixels.length; i++, p += 4) {
        const luma = (77 * rgba[p] + 150 * rgba[p + 1] + 29 * rgba[p + 2]) >> 8;
        pixels[i] = 255 - Math.round((255 - luma) * rgba[p + 3] / 255);
      }
      const job = queue.then(() => recognize({ pixels, width, height }));
      queue = job.then(() => {}, () => {});
      return job;
    }
  });
})();
