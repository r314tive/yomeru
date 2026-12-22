// Japanese UI labels are horizontal. Every model and binary is bundled.
(() => {
  'use strict';
  let runtime;
  async function unpack(base64) {
    const raw = atob(base64);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function init() {
    const [wasmBinary, jpn] = await Promise.all([
      unpack(YomeruAssets.wasm), unpack(YomeruAssets.jpn)
    ]);
    const module = await TesseractCore({ wasmBinary, printErr: () => {} });
    module.FS.writeFile('jpn.traineddata', jpn);
    const api = new module.TessBaseAPI();
    if (api.Init(null, 'jpn', 1) !== 0) throw new Error('Japanese OCR model unavailable');
    return { module, api };
  }

  globalThis.yomeruRecognize = async ({ pixels, width, height }) => {
    if (!runtime) runtime = init().catch(error => { runtime = null; throw error; });
    const { module, api } = await runtime;
    const ptr = module._malloc(pixels.length);
    if (!ptr) throw new Error('Unable to allocate image memory');
    try {
      module.HEAPU8.set(pixels, ptr);
      api.SetPageSegMode(module.PSM_SINGLE_BLOCK);
      api.SetImage(ptr, width, height, 1, width);
      api.SetSourceResolution(200);
      const text = api.GetUTF8Text() || '';
      return text.split(/\r?\n/).map(line => line.trim().replace(/[ \t\u3000]+/g, ''))
        .filter(Boolean).join('\n');
    } finally {
      api.Clear();
      module.HEAPU8.fill(0, ptr, ptr + pixels.length);
      module._free(ptr);
      pixels.fill(0);
    }
  };
})();
