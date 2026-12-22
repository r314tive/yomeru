'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { gzipSync } = require('node:zlib');

const source = name => readFileSync(join(__dirname, '..', 'extension', name + '.js'), 'utf8');
const engine = new vm.Script(source('reading-engine'), { filename: 'reading-engine.js' });
const lexicon = vm.runInNewContext(source('native-data') + '\n;YomeruLexicon');

function fixture(data) {
  let inflations = 0;
  const sandbox = {
    Blob, Response, atob,
    DecompressionStream: function (format) {
      inflations++;
      return new DecompressionStream(format);
    },
    YomeruLexicon: data,
  };
  const accessed = [];
  for (const key of ['fetch', 'XMLHttpRequest', 'WebSocket', 'chrome', 'document', 'navigator',
    'localStorage', 'sessionStorage', 'indexedDB']) {
    Object.defineProperty(sandbox, key, {
      get() {
        accessed.push(key);
        throw Error('Unexpected access to ' + key);
      },
    });
  }
  const context = vm.createContext(sandbox, { codeGeneration: { strings: false, wasm: false } });
  engine.runInContext(context);
  return { context, api: context.YomeruRomanizer, count: () => inflations, accessed };
}

const live = fixture(lexicon);
test('The bundled dictionary produces readings for phrases, particles and conjugations', async () => {
  for (const [source, expected] of [
    ['星の海', 'hoshi no umi'],
    ['君の名は。', 'kimi no na wa。'],
    ['猫は海へ行く', 'neko wa umi e iku'],
    ['私は音楽を聴く', 'watashi wa ongaku o kiku'],
    ['雨の音', 'ame no oto'],
    ['空を飛んでいく', 'sora o tonde iku'],
    ['歌ってみた＆踊ってみた', 'utatte mita＆odotte mita'],
    ['読んだ', 'yonda'],
    ['君が好きでした', 'kimi ga suki deshita'],
    ['しんよう', "shin'yoo"],
    ['ｷｬｯﾄ', 'kyatto'],
    ['テスト・ミュージック', 'tesuto・myuujikku'],
    ['ユニヴァース', 'yunivaasu'],
  ]) assert.equal(await live.api.read(source), expected, source);
  assert.deepEqual(live.accessed, []);
});

test('Title readings keep punctuation, mixed-case Latin text, numbers and unknown kanji', async () => {
  for (const [source, expected] of [
    ['【初音ミク】星の海 / Mixed #39', '【Hatsune Miku】hoshi no umi / Mixed #39'],
    ['初音ミクさん', 'Hatsune Miku-san'],
    ['初音ミクV4X', 'Hatsune Miku V4X'],
    ['鏡音リンと鏡音レン', 'Kagamine Rin to Kagamine Len'],
    ['千本桜 feat. 初音ミク', 'senbonzakura feat. Hatsune Miku'],
    ['ＡＢＣ１２３×初音ミク！', 'ＡＢＣ１２３×Hatsune Miku！'],
    ['4K東京2026', '4K tookyoo 2026'],
    ['  星の海 / remix 2.0 🌙  ', '  hoshi no umi / remix 2.0 🌙  '],
    ['龘の星', '龘 no hoshi'],
    ['𠮷【龘龘】', '𠮷【龘龘】'],
  ]) assert.equal(await live.api.read(source), expected, source);
});

test('Lazy shared decoding, reinjection and cache release require no page or storage', async () => {
  const { context, api, count, accessed } = fixture(lexicon);
  assert.ok(Object.isFrozen(api));
  assert.deepEqual(Object.keys(api).sort(), ['read', 'release']);
  for (const text of ['', 'Night Drive #5', 'Звёзды / Mixed', '🌙', '星'.repeat(161)])
    assert.equal(await api.read(text), text);
  assert.equal(count(), 0);
  const a = api.read('星の海');
  const b = api.read('音楽');
  engine.runInContext(context);
  assert.equal(context.YomeruRomanizer, api);
  assert.deepEqual(await Promise.all([a, b]), ['hoshi no umi', 'ongaku']);
  assert.equal(count(), 2);
  assert.equal(await api.read('雨の音'), 'ame no oto');
  assert.equal(count(), 2);
  api.release();
  api.release();
  assert.equal(await api.read('星の海'), 'hoshi no umi');
  assert.equal(count(), 4);
  api.release();
  assert.deepEqual(accessed, []);
});

test('Viterbi uses directional connection costs, not longest match or cheapest individual token', async () => {
  const size = 1316;
  const matrix = new Uint8Array(size * size).fill(128);
  // Best path is 甲 (2) → 乙 (3), but only with the correct matrix orientation.
  matrix[2 * size + 3] -= 20;
  const rows = [
    '乙\t3\t2800\t0\tオツ',
    '甲\t1\t3000\t0\tカ',
    '甲\t2\t4000\t0\tコウ',
    '甲乙\t4\t5500\t0\tソウ',
  ].join('\n') + '\n';
  const compact = data => gzipSync(data).toString('base64');
  const { api } = fixture([compact(rows), compact(matrix)]);
  assert.equal(await api.read('甲'), 'ka');
  assert.equal(await api.read('甲乙'), 'kou otsu');
  assert.equal(await api.read('乙甲'), 'otsu ka');
  assert.equal(await api.read('甲乙・未知'), 'kou otsu・未知');
});

test('Missing data preserves ideographs, and late injection enables normal lookup', async () => {
  const { api, context, count } = fixture();
  assert.equal(await api.read('東京 / キャット'), '東京 / kyatto');
  assert.equal(count(), 0);
  context.YomeruLexicon = lexicon;
  assert.equal(await api.read('東京 / キャット'), 'tookyoo / kyatto');
  assert.equal(count(), 2);
  api.release();
});
