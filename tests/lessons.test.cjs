'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const read = file => readFileSync(join(__dirname, '..', 'extension', file), 'utf8');
const boot = ['terms.js','viewer-terms.js','creator-terms.js','dictionary.js','lessons.js','routes.js','bridge.js','page.js','ja.js','ja-terms.js','ja-lessons.js'].map(read).join('\n;\n');
const { TERMS, LESSONS, QUIZ } = JSON.parse(vm.runInNewContext(
  boot + '\nJSON.stringify({TERMS, LESSONS, QUIZ})'
));
const terms = new Map(TERMS.map(t => [t[0], t]));
const locales = ['ru', 'en', 'ja'];
const area=vm.runInNewContext(read('bridge.js')+';YomeruBridge.section',{URL});
test('Niconico page classifier rejects unrelated, lookalike and account pages',()=>{
  for(const [url,section] of [
    ['https://www.nicovideo.jp/watch/sm123', 'watch'],['https://www.nicovideo.jp/tag/sample','find'],
    ['https://www.upload.nicovideo.jp/garage/','manage'],['https://live.nicovideo.jp/','community'],
    ['https://www.nicovideo.jp/my/','library'],['https://www.nicovideo.jp/','home']
  ]) assert.equal(area(url),section);
  for(const url of ['https://nicovideo.jp.example.org/watch/','https://account.nicovideo.jp/','https://www.nicovideo.jp/login',
    'https://www.nicovideo.jp/payment/','https://www.nicovideo.jp:9999/','http://www.nicovideo.jp/','https://example.org','about:blank','file:///index.html',
    'https://www.nicovideo.jp/my/account/password','https://www.nicovideo.jp/%6cogin','https://www.nicovideo.jp//checkout/','https://garage.nicovideo.jp/my/billing']) assert.equal(area(url),'',url);
});
const tips=vm.runInNewContext(read('ja-terms.js')+';JP_TIPS');
test('Japanese definitions cover the entire dictionary',()=>{
  assert.equal(tips.size,TERMS.length);
  for(const row of TERMS) {
    assert.match(tips.get(row[0]),/[ぁ-ヿ一-龯]/u);
    assert.doesNotMatch(tips.get(row[0]),/[<>�]/u);
  }
  for(const route of LESSONS) assert.match(route.ja,/[ぁ-ヿ一-龯]/u);
});

test('Release and replacement eligibility agree across all three languages', () => {
  const hints = label => [...terms.get(label).slice(3, 5), tips.get(label)];
  for (const label of ['タイマー公開', 'ライブ公開', '動画を上書き修正する']) {
    for (const hint of hints(label)) {
      assert.match(hint, /Premium|プレミアム/u, label);
      if (label !== '動画を上書き修正する') assert.match(hint, /18/u, label);
    }
  }
  for (const label of ['非公開', '非公開にする']) {
    for (const hint of hints(label)) assert.match(hint, /таймер|timer|タイマー/u, label);
  }
  const timer = LESSONS.find(lesson => lesson.id === 'timer');
  const [, ...instructions] = timer.steps.find(([label]) => label === 'タイマー公開');
  assert.equal(instructions.length, locales.length);
  for (const instruction of instructions) assert.match(instruction, /30/u);
});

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
  assert.ok([2,3].includes(pair.length));
  if(pair.length===3) assert.match(pair[2],/[ぁ-ヿ一-龯]/u);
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
  for (const i of [0,1,2]) assert.equal(new Set(QUIZ.map(item => item.q[i])).size, QUIZ.length);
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
  const toggle = () => { const el=nodes.get('#lang'); el.value = el.value===locale?(locale==='ru'?'en':'ru'):locale;el.onchange(); };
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
    click('tab','guide');
    LESSONS.forEach((lesson, j) => {
      click('guide', j);
      assert.ok(html().includes(lesson[locale]));
      assert.ok(html().includes(lesson.hint[i]));
      for (const step of lesson.steps) {
        const row = terms.get(step[0]);
        assert.ok(html().includes(step[1 + i]));
        assert.ok(html().includes(row[locale==='ja'?1:1+i]));
        click('term', TERMS.indexOf(row));
        const card = nodes.get('#body').innerHTML;
        for (const expected of [row[0], row[6], row[locale==='ja'?2:1+i], locale==='ja'?tips.get(row[0]):row[3+i], lesson[locale]]) {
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
        assert.ok(html().includes(item.q[i===0?1:0]));
        assert.ok(html().includes(item.why[i===0?1:0]));
        toggle();
        click('next');
      }
      assert.ok(html().includes(score + ' / ' + QUIZ.length));
      click('again');
    }
  });
}
