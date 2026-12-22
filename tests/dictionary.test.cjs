'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const path = require('node:path');
const fs = require('node:fs');

// Load classic scripts as shipped, without importing app code or browser APIs.
function fixture() {
  const access = [];
  const sandbox = Object.create(null);
  for (const name of [
    'fetch', 'WebSocket', 'XMLHttpRequest', 'Image', 'navigator', 'document',
    'window', 'localStorage', 'sessionStorage', 'indexedDB', 'chrome', 'console'
  ]) {
    Object.defineProperty(sandbox, name, {
      get() {
        access.push(name);
        throw new Error('Unexpected access to '+name);
      }
    });
  }
  const ctx = vm.createContext(sandbox, {codeGeneration: {strings:false, wasm:false}});
  for (const file of ['terms.js','viewer-terms.js','creator-terms.js','dictionary.js']) {
    const source = fs.readFileSync(path.resolve(__dirname, '../extension', file),'utf8');
    vm.runInContext(source,ctx,{filename:file, timeout:5000});
  }
  return {...vm.runInContext('({terms:TERMS,lookup,parseLabels,romaji})',ctx),access};
}

const {terms,lookup,parseLabels,romaji} = fixture();
const labels = text => Array.from(parseLabels(text), row => row[0]);
function top(pairs) {
  for (const [label,queries] of Object.entries(pairs)) {
    for (const q of queries) assert.equal(lookup(q)[0]?.[0],label,'Query: '+q);
  }
}

test('complete, distinct records round-trip in both languages and both readings',()=>{
  assert.ok(terms.length > 0);
  assert.equal(terms.length,new Set(terms.map(t=>t[0])).size);
  for (const row of terms) {
    assert.equal(row.length,7);
    for (const value of row) assert.ok(typeof value === 'string' && value.trim());
    const [jp,ru,en,,,,reading] = row;
    assert.match(romaji(reading),/^[a-z']+$/,jp);
    for (const query of [jp,ru,en,reading,romaji(reading)]) {
      assert.equal(lookup(query)[0],row,query);
    }
    assert.deepEqual(labels(jp),[jp]);
    assert.deepEqual(labels('□ '+[...jp].join(' ')+' ▢'),[jp]);
  }
});

test('Japanese word order, full labels, kana readings and partial searches',()=>{
  top({
    '投稿動画':['投稿動画','投稿 動画','とうこうどうが','トウコウドウガ'],
    '動画投稿':['動画投稿','動画を投稿する','動画を投稿','どうがをとうこうする'],
    'タイマー公開':['ﾀｲﾏｰ公開','タイマー','ﾀｲﾏｰ'],
    'マイリスト':['マイリ','まいり','ﾏｲﾘｽﾄ'],
    'ニコニコガレージ':['にこにこがれーじ','ガレージ','にこにこがれーし\u3099'],
    'ビデオクリップ':['クリップ'],'NG設定':['ＮＧ設定','ng設定'],
    'タグロック':['タグロック'],'タグロックを解除':['タグロックを解除']
  });
});

test('phonetic search handles spaces, vowel notation, particles and accents',()=>{
  top({
    '公開設定':['KŌKAI SETTEI','koukai settei','ko\u0304kai settei'],
    '非公開':['hi kōkai','hikoukai','hiko-kai'],
    '予約公開':['yoyaku koukai','yoyaku kōkai','yoyakukokai'],
    'タグをロック':['tagu wo rokku','tagu o rokku'],
    '投稿動画':['tōkō dōga','toukou douga'],
    '動画投稿':['douga toukou','dōga tōkō','dōga o tōkō','douga wo toukou suru'],
    'タイマー公開':['taimaa koukai','taimā kōkai','taima kokai'],
    'ニコニコガレージ':['nikoniko gare-ji','gāreji'],'マイリスト':['mairisuto'],
    '次へ':['tsugi e','tsugihe']
  });
  assert.equal(romaji('じっきょう'),'jikkyou');
  assert.equal(romaji('ガレージ'),'gareeji');
  assert.equal(romaji('つぎへ'),'tsugie');
  assert.equal(romaji('しゃしん'),'shashin');
  assert.equal(romaji('ファイル'),'fairu');
  assert.equal(romaji('しんよう'),"shin'you");
});

test('Russian intents, inflection, case and colloquial wording',()=>{
  top({
    '動画投稿':['как выложить видео','ЗАЛИТЬ РОЛИК!','где выкладывать ролики','куда загружать видео','залить видос','загрузка видео','кнопка загрузки'],
    '投稿動画':['где мои ролики?','список загруженных роликов','мои видео'],
    '再生数':['сколько просмотров','просмотры моих видео'],
    'コメント非表示':['убрать комменты','как выключить комментарии','хочу скрыть бегущие комментарии','как отключить бегущую строку'],
    'マイリスト':['плейлисты','плейлистах','добавить в избранное'],
    '下書き':['искать черновики','в черновиках'],'下書き保存':['сохранить в черновиках'],
    'タグ':['поиск по тегам','тэги'],'タグ編集':['редактирование тегов','поменять теги'],
    'タグをロック':['закрепить тег'],'タグロックを解除':['снять замок','открепить тег'],
    'コメント':['комментариях','комментариев'],'投稿者':['автору'],
    'フォロー':['подписка','подписаться на человека'],'フォロー中':['подписки','где мои подписки'],
    'あとで見る':['потом','сохранить на потом'],'公開設定':['видимость ролика','настроить приватность'],
    'NG設定':['чёрный список','черный список'],'審査中':['на модерации']
  });
});

test('English intents and creator versus viewer controls',()=>{
  top({
    '動画投稿':['how do I upload a video?','uploading video','post video'],
    '投稿動画':['my uploads','my videos','where are my videos'],
    '動画を削除':['delete my video'],'コメント非表示':['mute comments','turn off scrolling comments'],
    'いいね！':['like','like video'],'ニコる':['like a comment'],
    'マイリスト':['my list','save to playlist'],'あとで見る':['save for later','watch later'],
    '下書き保存':['i want to save a draft'],'下書き':['my drafts'],
    'フォロー':['subscribe'],'フォロー中':['subscriptions'],
    'タグをロック':['lock a tag'],'タグロックを解除':['unlock tag']
  });
});

test('private, public, unlisted, schedule action and scheduled status stay distinct',()=>{
  top({
    '公開':['public','показать всем','для всех','公開'],
    '非公開':['private','private release','hide my video','не видно видео','скрыть от всех','как закрыть доступ','закрытая публикация','никому не показывать','非公開 2026','非 公 開'],
    '公開設定':['visibility','privacy','кто видит видео'],
    '一覧非公開':['hide from profile','нет в профиле','一覧非公開'],
    'タイマー公開':['schedule','schedule a post','отложить','таймер','выпустить позже','не хочу публиковать сразу'],
    '予約公開':['scheduled video','запланировано','予約公開'],
    'すぐに公開':['publish now','опубликовать сразу']
  });
});

test('unambiguous typos in typed words survive a missing, extra, swapped or substituted character',()=>{
  top({
    '動画投稿':['uplaod','загрузть видео','загузка'],
    'タイマー公開':['таймре','таймр','заплонировать','отложеная публикация','scheduel','shedule'],
    'フォロー':['подпискаа'],'マイリスト':['плейлсит'],'非公開':['privte'],
    'コメント':['коментарии','камментарии'],'マイページ':['профль']
  });
});

test('OCR fragments prefer the longest label, preserve order and remove duplicates',()=>{
  for (const [text,expected] of [
    ['1. 予 約 公 開 | 2 非公開・3. 投稿  動画 【予 約 公 開】',['予約公開','非公開','投稿動画']],
    ['タイマー公開と一覧非公開 / 公開時間設定 / タグロックを解除',['タイマー公開','一覧非公開','公開時間設定','タグロックを解除']],
    ['ＮＧ 設定　ニコニコガレージ ▶ いいね！ いいね! 12.2M',['NG設定','ニコニコガレージ','いいね！']],
    ['動画投稿／投稿動画（審査中）｜再生数：59',['動画投稿','投稿動画','審査中','再生数']],
    ['► 非\u200b公\n開｜予約：公開 ×3 タイマー･公開 / 非公開',['非公開','予約公開','タイマー公開']],
    ['[非：公開]　□ 一覧非-公開　/ 予\u00ad約公開',['非公開','一覧非公開','予約公開']],
    ['□ 動画を投稿する　◉下書き保存　投稿内容を確認',['動画投稿','下書き保存','投稿内容を確認']],
    ['コメント非表示・コメント表示・コメント',['コメント非表示','コメント表示','コメント']],
    ['投稿動画 00:17 / 公開設定 1/2 / 表示件数 99+',['投稿動画','公開設定']],
    ['プレビュー 99:00 ■ ?? メニュー',[]],['#?? :: 4--!!!',[]],['uploading video',[]]
  ]) {
    assert.deepEqual(labels(text),expected,text);
    if (expected.length>1) assert.deepEqual(Array.from(lookup(text),e=>e[0]),expected,text);
  }
});

test('unknown restrictions never turn into positive actions',()=>{
  for (const sample of ['限定公開','未公開','公開しない','公開停止','公開終了','削除しない','フォローを解除','公開を取り消す','会員限定公開','登録できません']) {
    assert.ok(!labels(sample).some(j=>['公開','削除','フォロー','登録'].includes(j)),sample);
    assert.ok(!['公開','削除','フォロー','登録'].includes(lookup(sample)[0]?.[0]),sample);
  }
});

test('blank input browses the dictionary, whereas noise or unknown text has no matches',()=>{
  for (const q of [null,undefined,'','  ']) {
    assert.deepEqual(Array.from(lookup(q)),Array.from(terms));
    assert.deepEqual(labels(q),[]);
  }
  for (const q of ['⚑','ххххххххххх','привет','xxxxxxxxxxxxxxxx','.#;{}?#','満開の桜']) {
    assert.equal(lookup(q).length,0,q);
  }
});

test('dictionary can process local queries without touching the browser, storage or network',()=>{
  const local = fixture();
  const before = JSON.stringify(local.terms);
  const marker = 'offline-test-only-733';
  local.lookup(marker+' 動画投稿');
  local.lookup(marker+' абвгд');
  local.parseLabels(marker+'　下書き保存');
  local.lookup('').reverse();
  assert.equal(JSON.stringify(local.terms),before);
  assert.deepEqual(local.access,[]);
  assert.equal(local.lookup('タイマー公開')[0][0],'タイマー公開');
});
