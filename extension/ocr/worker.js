'use strict';
importScripts('tesseract-core-simd-lstm.js', 'assets.js', 'engine.js');
self.onmessage = async ({ data }) => {
  try {
    self.postMessage({ text: await self.yomeruRecognize(data) });
  } catch (error) {
    self.postMessage({ error: error.message || 'OCR failed' });
  }
};
