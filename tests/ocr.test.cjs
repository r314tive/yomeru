'use strict';
// Run from the repository root with Node.js 22+ and no installed packages:
// node --test tests/ocr.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../extension/ocr');
const examples = {
  upload: '動画投稿',
  private: '非公開',
  schedule: 'タイマー公開',
  save: '下書き保存',
  menu: '投稿動画\nタグ編集\n公開時間設定',
};

// The fixtures are binary P5 grayscale images. Only this known subset of PGM
// is needed. Supply the actual RGBA bytes to the caller-facing read(canvas).
function fixture(name) {
  const file = fs.readFileSync(path.join(__dirname, 'fixtures', name + '.pgm'));
  const header = /^P5\n(\d+) (\d+)\n255\n/.exec(file.subarray(0, 40).toString('latin1'));
  assert.ok(header, 'Bad PGM fixture ' + name);
  const [width, height] = header.slice(1).map(Number);
  const pixels = file.subarray(header[0].length);
  assert.equal(pixels.length, width * height);
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < pixels.length; i++) {
    data.fill(pixels[i], 4 * i, 4 * i + 3);
    data[4 * i + 3] = 255;
  }
  return { width, height, getContext: () => ({ getImageData: () => ({ data }) }) };
}

// Minimal, isolated classic-script environments. These run the distributed
// JS, Wasm, model and message handler. They do not emulate Chromium's CSP.
function makeReader(mode) {
  const base = mode === 'file' ? 'file:///ocr/' : 'chrome-extension://example/ocr/';
  const network = [];
  function realm() {
    const env = vm.createContext({
      atob, URL, Uint8Array, ArrayBuffer, TextDecoder, TextEncoder, console, performance,
      Blob, Response, DecompressionStream, clearTimeout,
      setTimeout: (...args) => setTimeout(...args).unref(),
      fetch() { network.push('fetch'); throw new Error('Offline test'); },
      XMLHttpRequest: class {
        constructor() { network.push('XHR'); throw new Error('Offline test'); }
      },
    }, { codeGeneration: { strings: false, wasm: true } });
    env.self = env;
    env.load = src => {
      const url = new URL(src, base);
      const name = path.posix.basename(url.pathname);
      assert.equal(url.href, base + name);
      const js = fs.readFileSync(path.join(root, name), 'utf8');
      vm.runInContext(js, env, { filename: name });
    };
    return env;
  }
  const page = realm();
  page.window = page;
  page.document = {
    currentScript: { src: base + 'reader.js' },
    createElement() { return {}; },
    head: { appendChild(script) { page.load(script.src); script.onload(); } },
  };
  if (mode === 'worker') {
    page.Worker = class {
      constructor(url) {
        this.thread = realm();
        this.thread.location = { href: url };
        this.thread.importScripts = (...urls) => urls.forEach(this.thread.load);
        this.thread.postMessage = data => this.onmessage({ data });
        this.thread.load(url);
      }
      postMessage(data, transfer) {
        this.thread.onmessage({ data: structuredClone(data, { transfer }) });
      }
      terminate() {}
    };
  }
  page.load('reader.js');
  return { read: page.YomeruOCR.read, network };
}

for (const mode of ['file', 'worker']) {
  test('offline Japanese OCR in ' + mode + ' mode', async () => {
    const { read, network } = makeReader(mode);
    await assert.rejects(read({ width: 0, height: 10 }), /Invalid crop size/);
    await assert.rejects(read({ width: 8192, height: 4096 }), /Invalid crop size/);
    // Queue multiple crops before initialization finishes to detect mix-ups.
    const results = await Promise.all(Object.keys(examples).map(key => read(fixture(key))));
    assert.deepEqual(network, []);
    assert.deepEqual(results, Object.values(examples));
  });
}
