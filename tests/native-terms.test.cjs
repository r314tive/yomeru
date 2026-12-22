'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const source = name => readFileSync(join(__dirname, '..', 'extension', name + '.js'), 'utf8');
// Load the page captions alone first. They must work without the panel or its dictionary.
const rows = vm.runInNewContext(source('native-terms') + '\n;NATIVE_TERMS', {}, { timeout: 1000 });
const normalize = label => label.normalize('NFKC').toLowerCase().replace(/[\s\u200b]/gu, '');
const index = new Map(rows.map(row => [normalize(row[0]), row]));
const pair = label => {
  const row = index.get(normalize(label));
  assert.ok(row, label);
  return [row[1], row[2]];
};

test('Native labels are compact, plain bilingual captions with unique normalized keys', () => {
  const seen = new Set();
  for (const row of rows) {
    assert.ok(Array.isArray(row) && [3, 4].includes(row.length));
    const [ja, ru, en] = row;
    for (const text of row) {
      assert.equal(typeof text, 'string');
      assert.ok(text && text.trim() === text, ja);
      assert.doesNotMatch(text, /[<>\p{Cc}\p{Cf}�]/u, ja);
    }
    const key = normalize(ja);
    assert.ok(!seen.has(key), 'Duplicate caption: ' + ja);
    seen.add(key);
    assert.match(ja, /[ぁ-ヿ一-龯]/u);
    assert.match(ru, /[а-яё]/iu, ja);
    assert.match(en, /[a-z]/i, ja);
    assert.doesNotMatch(ru + en, /[ぁ-ヿ一-龯]/u, ja);
    assert.doesNotMatch(en, /[а-яё]/iu, ja);
    assert.ok(ru.length <= 24 && en.length <= 24, ja + ' needs a shorter label');
  }
});

test('All native labels have a kana reading and can be romanized by the panel', () => {
  const boot = ['terms', 'viewer-terms', 'creator-terms', 'dictionary'].map(source).join('\n;\n');
  const { TERMS, romaji } = vm.runInNewContext(boot + '\n;({TERMS, romaji})');
  const readings = new Map(TERMS.map(row => [row[0], row[6]]));
  for (const [label, , , extra] of rows) {
    if (readings.has(label)) assert.equal(extra, undefined, 'Use the shared reading for ' + label);
    else assert.ok(extra, 'Missing native reading for ' + label);
    const kana = readings.get(label) ?? extra;
    assert.match(kana, /^[ぁ-ゖー]+$/u, label);
    assert.match(romaji(kana), /^[a-z']+$/, label);
  }
  for (const [label, expected] of [
    ['動画を投稿する', 'どうがをとうこうする'],
    ['プレイヤー設定', 'ぷれいやーせってい'],
    ['後で見る', 'あとでみる'],
  ]) {
    assert.equal(readings.get(label) ?? index.get(normalize(label))[3], expected, label);
  }
});

test('Core controls distinguish navigation, playback, visibility and submission', () => {
  for (const [label, ru, en] of [
    ['マイページ', 'Моя страница', 'My page'],
    ['検索', 'Поиск', 'Search'],
    ['タグ検索', 'Поиск по тегу', 'Tag search'],
    ['再生', 'Воспроизвести', 'Play'],
    ['一時停止', 'Пауза', 'Pause'],
    ['コメント表示', 'Показать комментарии', 'Show comments'],
    ['コメント非表示', 'Скрыть комментарии', 'Hide comments'],
    ['マイリスト', 'Плейлист', 'Playlist'],
    ['あとで見る', 'Смотреть позже', 'Watch later'],
    ['視聴履歴', 'История просмотров', 'Watch history'],
    ['ニコニコガレージ', 'Кабинет автора', 'Creator dashboard'],
    ['投稿動画', 'Мои видео', 'My uploads'],
    ['動画投稿', 'Загрузить видео', 'Upload video'],
    ['動画ファイルを選択', 'Выбрать видеофайл', 'Choose video file'],
    ['下書き保存', 'Сохранить черновик', 'Save draft'],
    ['公開設定', 'Настройки доступа', 'Visibility settings'],
    ['公開', 'Открытый доступ', 'Public'],
    ['非公開', 'Только автор', 'Private'],
    ['一覧非公開', 'Скрыто из списка', 'Hidden from list'],
    ['すぐに公開', 'Опубликовать сразу', 'Publish now'],
    ['タイマー公開', 'Отложенный выход', 'Schedule release'],
    ['予約公開', 'Выход запланирован', 'Scheduled'],
    ['投稿内容を確認', 'Проверить публикацию', 'Review post'],
    ['投稿する', 'Подтвердить публикацию', 'Submit post'],
    ['タグをロック', 'Закрепить тег', 'Lock tag'],
    ['タグロックを解除', 'Открепить тег', 'Unlock tag'],
  ]) assert.deepEqual(pair(label), [ru, en], label);
});

test('Spelling and width variants agree without loose substring matches', () => {
  for (const [alternate, original] of [
    ['動画を投稿する', '動画投稿'], ['動画を投稿', '動画投稿'],
    ['投稿　動画', '投稿動画'], ['ﾀｲﾏｰ 公開', 'タイマー公開'],
    ['Ｎｇ設定', 'NG設定'], ['いいね!', 'いいね！'], ['いいね', 'いいね！'],
    ['後で見る', 'あとで見る'], ['プレイヤー設定', 'プレーヤー設定'],
    ['コメントを非表示', 'コメント非表示'], ['並べ替え', '並び替え'],
  ]) assert.deepEqual(pair(alternate), pair(original), alternate);
});

test('Native captions omit topics, reactions in prose, account actions and purchases', () => {
  for (const label of [
    '音楽・サウンド', '歌ってみた', 'ボカロ', 'ゲーム実況', 'アニメ', 'うぽつ', '初見', '神曲',
    'ここすき', '動画投稿が好き', 'ログイン', 'パスワード', '認証コード', '入会', '解約',
    'プレミアム会員登録', 'ポイント購入', '購入する', 'お支払い方法', 'ギフト',
    'はい', 'いいえ', '確認', '決定', '送信', '同意する', '削除', '動画を削除', '動画を上書き修正する',
  ]) assert.ok(!index.has(normalize(label)), label);
});
