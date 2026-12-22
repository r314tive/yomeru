'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const read = file => readFileSync(join(__dirname, '..', 'extension', file), 'utf8');
const boot = ['terms.js', 'dictionary.js', 'lessons.js'].map(read).join('\n;\n');
const { TERMS, LESSONS, QUIZ } = JSON.parse(vm.runInNewContext(
  boot + '\nJSON.stringify({TERMS, LESSONS, QUIZ})'
));
const terms = new Map(TERMS.map(t => [t[0], t]));
const locales = ['ru', 'en'];

// Independent answer key for the original scenarios, keyed by their choices.
// Either the questions or the choices can be reordered without changing a test.
const answers = [
  ['投稿動画','動画投稿','視聴履歴'], ['動画投稿','投稿動画','投稿者'],
  ['下書き保存','非公開','投稿する'], ['タイマー公開','予約公開','ライブ公開'],
  ['予約公開','審査中','タイマー公開'], ['ライブ公開','すぐに公開','タイマー公開'],
  ['一覧非公開','非公開','下書き'], ['タグロックを解除','タグ編集','タグをロック'],
  ['タグ','キーワード','ランキング'], ['あとで見る','シリーズ','視聴履歴'],
  ['マイリスト','シリーズ','フォロー'], ['ニコる','共有','いいね！'],
  ['いいね！','ニコる','フォロー'], ['うぽつ','弾幕','ニコる'],
  ['視聴履歴','投稿動画','あとで見る']
];

function bilingual(pair) {
  assert.equal(pair.length, 2);
  assert.match(pair[0], /[а-яё]/i);
  assert.match(pair[1], /[a-z]/i);
  assert.doesNotMatch(pair[1], /[а-яё]/i);
  for (const text of pair) {
    assert.equal(text, text.trim());
    assert.doesNotMatch(text, /[<>�]|\b(?:undefined|null)\b/);
  }
}

test('Guide actions resolve to terms in both languages', () => {
  const byId = new Map(LESSONS.map(l => [l.id, l]));
  assert.equal(byId.size, LESSONS.length);
  for (const id of ['upload','timer','taglock','find','save','react']) assert.ok(byId.has(id), id);
  for (const l of LESSONS) {
    bilingual([l.ru, l.en]);
    bilingual(l.hint);
    assert.ok(l.steps.length > 1, l.id);
    for (const [label, ...text] of l.steps) {
      bilingual(text);
      assert.ok(terms.has(label), label);
      bilingual(terms.get(label).slice(1, 3));
    }
  }
  function inOrder(id, labels) {
    const steps = byId.get(id).steps.map(s => s[0]);
    assert.deepEqual(steps.filter(s => labels.includes(s)), labels, id);
  }
  inOrder('upload', ['投稿動画', '下書き', '動画投稿', '動画ファイルを選択']);
  inOrder('timer', ['公開設定', '公開時間設定', 'タイマー公開', '投稿する', '予約公開']);
  inOrder('taglock', ['タグ編集', 'タグをロック']);
});

test('Practice prompts are distinct and translated, with one reviewed answer each', () => {
  const key = options => [...options].sort().join('|');
  const expected = new Map(answers.map(row => [key(row), row[0]]));
  for (const i of [0,1]) assert.equal(new Set(QUIZ.map(item => item.q[i])).size, QUIZ.length);
  for (const { q, options, correct, why } of QUIZ) {
    bilingual(q);
    bilingual(why);
    assert.equal(options.length, 3);
    assert.equal(new Set(options).size, 3);
    assert.ok(Number.isInteger(correct) && correct >= 0 && correct < options.length);
    for (const label of options) {
      assert.ok(terms.has(label), label);
      assert.ok(q.every(text => !text.includes(label)), 'Answer leaked in ' + q[1]);
    }
    assert.equal(options[correct], expected.get(key(options)), q[1]);
    expected.delete(key(options));
  }
  assert.equal(expected.size, 0, 'Missing quiz scenarios');
});

// Exercise the real renderers and click handler in memory. This lightweight
// harness checks text and state only, not browser layout or keyboard navigation.
function panel(locale) {
  const events = {};
  const nodes = new Map(Array.from(read('index.html').matchAll(/\bid="([^"]+)"/g), ([, id]) => [
    '#' + id, {
      dataset: {}, value: '', innerHTML: '', setAttribute() {}, addEventListener() {},
      querySelector() { return null; }, querySelectorAll() { return []; },
      showModal() { this.open = true; }, close() { this.open = false; }
    }
  ]));
  const document = {
    documentElement: { dataset: {} },
    querySelector: id => nodes.get(id),
    addEventListener: (type, cb) => { events[type] = cb; }
  };
  const context = vm.createContext({ document, navigator: { language: locale }, window: { scrollTo() {} } });
  vm.runInContext(boot, context);
  vm.runInContext(read('app.js'), context, { filename: 'app.js' });
  const html = () => nodes.get('#content').innerHTML;
  const toggle = () => nodes.get('#lang').onclick();
  function click(a, v) {
    const selector = 'data-a="' + a + '"' + (v === undefined ? '' : ' data-v="' + v + '"');
    assert.ok([html(), nodes.get('#tabs').innerHTML].some(s => s.includes(selector)), selector);
    events.click({ target: { closest: () => ({ dataset: { a, v: String(v) } }) } });
  }
  return { html, toggle, click, nodes };
}

for (const [i, locale] of locales.entries()) {
  test(locale + ' · every guide, term card, reading and explanation', () => {
    const { click, html, nodes } = panel(locale);
    LESSONS.forEach((lesson, j) => {
      click('guide', j);
      assert.ok(html().includes(lesson[locale]));
      assert.ok(html().includes(lesson.hint[i]));
      for (const step of lesson.steps) {
        const row = terms.get(step[0]);
        assert.ok(html().includes(step[1 + i]));
        assert.ok(html().includes(row[1 + i]));
        click('term', TERMS.indexOf(row));
        const card = nodes.get('#body').innerHTML;
        for (const expected of [row[0], row[6], row[1 + i], row[3 + i], lesson[locale]]) {
          assert.ok(card.includes(expected), expected);
        }
        nodes.get('#close').onclick();
      }
      click('back');
    });
  });

  test(locale + ' · correct, incorrect and mixed rounds including replay', () => {
    const { click, html, toggle } = panel(locale);
    click('tab', 'quiz');
    for (const round of ['perfect', 'wrong', 'mixed']) {
      const seen = new Set();
      let score = 0;
      for (let n = 0; n < QUIZ.length; n++) {
        const item = QUIZ.find(row => html().includes(row.q[i]));
        assert.ok(item && !seen.has(item), 'Question missing or repeated at ' + n);
        seen.add(item);
        assert.ok(!html().includes(item.why[i]));
        for (const label of item.options) assert.ok(html().includes(label), label);
        const hit = round === 'perfect' || (round === 'mixed' && n % 2 === 0);
        score += Number(hit);
        click('ans', hit ? item.correct : (item.correct + 1) % 3);
        assert.ok(html().includes(item.why[i]));
        assert.match(html(), /class="choice good"/);
        assert.equal(html().includes('class="choice bad"'), !hit);
        assert.equal((html().match(/data-a="ans"[^>]*disabled/g) || []).length, 3);
        toggle();
        assert.ok(html().includes(item.q[1 - i]));
        assert.ok(html().includes(item.why[1 - i]));
        toggle();
        click('next');
      }
      assert.ok(html().includes(score + ' / ' + QUIZ.length));
      click('again');
    }
  });
}
