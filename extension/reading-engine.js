// Reading hints for short titles and creator names in the isolated world.
// No DOM access. The caller chooses eligible text and owns the original.
(() => {
  'use strict';
  if (globalThis.YomeruRomanizer) return;

  const DIM = 1316;
  const NOUN = 1285;
  const NAME = 1291;
  const runs = /[ぁ-ゖァ-ヺー一-龯々〆]+/gu;
  const katakana = /[ァ-ヺー]/u;
  const hiragana = /[ぁ-ゖ]/u;
  const exceptions = [
    ['初音ミク', 'Hatsune Miku'],
    ['鏡音リン', 'Kagamine Rin'],
    ['鏡音レン', 'Kagamine Len'],
    ['巡音ルカ', 'Megurine Luka'],
    ['重音テト', 'Kasane Teto'],
    ['結月ゆかり', 'Yuzuki Yukari'],
    ['音街ウナ', 'Otomachi Una'],
    ['小春六花', 'Koharu Rikka'],
    ['花隈千冬', 'Hanakuma Chifuyu'],
    ['東北きりたん', 'Tohoku Kiritan'],
    ['千本桜', 'senbonzakura'],
    ['紅蓮華', 'gurenge'],
  ];

  // Kana only. IPADIC supplies pronunciation, including long vowel marks.
  const sounds = new Map();
  for (const [letters, readings] of [
    ['あいうえお', 'a i u e o'],
    ['ぁぃぅぇぉ', 'a i u e o'],
    ['かきくけこ', 'ka ki ku ke ko'],
    ['がぎぐげご', 'ga gi gu ge go'],
    ['さしすせそ', 'sa shi su se so'],
    ['ざじずぜぞ', 'za ji zu ze zo'],
    ['たちつてと', 'ta chi tsu te to'],
    ['だぢづでど', 'da ji zu de do'],
    ['なにぬねの', 'na ni nu ne no'],
    ['はひふへほ', 'ha hi fu he ho'],
    ['ばびぶべぼ', 'ba bi bu be bo'],
    ['ぱぴぷぺぽ', 'pa pi pu pe po'],
    ['まみむめも', 'ma mi mu me mo'],
    ['やゆよゃゅょ', 'ya yu yo ya yu yo'],
    ['らりるれろ', 'ra ri ru re ro'],
    ['わゎゐゑをんゔゕゖ', 'wa wa i e o n vu ka ke'],
    ['ヷヸヹヺ', 'va vi ve vo'],
  ]) {
    const values = readings.split(' ');
    [...letters].forEach((ch, i) => sounds.set(ch, values[i]));
  }
  for (const [letter, prefix] of Object.entries({
    き: 'ky',
    ぎ: 'gy',
    し: 'sh',
    じ: 'j',
    ち: 'ch',
    ぢ: 'j',
    に: 'ny',
    ひ: 'hy',
    び: 'by',
    ぴ: 'py',
    み: 'my',
    り: 'ry',
  })) {
    for (const [vowel, suffix] of [
      ['ゃ', 'a'],
      ['ゅ', 'u'],
      ['ょ', 'o'],
    ])
      sounds.set(letter + vowel, prefix + suffix);
  }
  for (const [pair, value] of Object.entries({
    いぇ: 'ye',
    うぃ: 'wi',
    うぇ: 'we',
    うぉ: 'wo',
    ふぁ: 'fa',
    ふぃ: 'fi',
    ふぇ: 'fe',
    ふぉ: 'fo',
    ふゅ: 'fyu',
    ゔぁ: 'va',
    ゔぃ: 'vi',
    ゔぇ: 've',
    ゔぉ: 'vo',
    ゔゅ: 'vyu',
    しぇ: 'she',
    じぇ: 'je',
    ちぇ: 'che',
    てぃ: 'ti',
    でぃ: 'di',
    てゅ: 'tyu',
    でゅ: 'dyu',
    とぅ: 'tu',
    どぅ: 'du',
    つぁ: 'tsa',
    つぃ: 'tsi',
    つぇ: 'tse',
    つぉ: 'tso',
    くぁ: 'kwa',
    くぃ: 'kwi',
    くぇ: 'kwe',
    くぉ: 'kwo',
  }))
    sounds.set(pair, value);

  function romanize(kana) {
    const src = kana.replace(/[ァ-ヶ]/gu, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    let out = '',
      double = false;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (ch === 'っ' && i + 1 < src.length) {
        double = true;
        continue;
      }
      if (ch === 'ー') {
        out += /[aeiou]$/.test(out) ? out.at(-1) : 'ー';
        continue;
      }
      const pair = i + 1 < src.length && sounds.get(src.slice(i, i + 2));
      const next = pair || sounds.get(ch) || (ch === 'っ' ? 'tsu' : ch);
      if (pair) i++;
      if (double && /^[bcdfghjklmnpqrstvwxyz]/.test(next)) out += next.startsWith('ch') ? 't' : next[0];
      double = false;
      out += next;
      if (ch === 'ん' && /[あいうえおやゆよ]/u.test(src[i + 1])) out += "'";
    }
    return out;
  }

  // Keep the dictionary in a single string. A typed array indexes its rows
  // without retaining hundreds of thousands of strings or entry objects.
  let pending;
  async function inflate(data, text) {
    let bytes;
    if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(data);
    else {
      const binary = atob(data);
      bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const response = new Response(stream);
    return text ? response.text() : new Uint8Array(await response.arrayBuffer());
  }
  async function index(data) {
    const [rows, matrix] = await Promise.all([inflate(data[0], true), inflate(data[1], false)]);
    if (!rows.endsWith('\n') || matrix.length !== DIM * DIM) throw Error('Invalid reading data');
    let count = 0;
    for (let i = 0; i < rows.length; i++) if (rows.charCodeAt(i) === 10) count++;
    const offsets = new Uint32Array(count + 1);
    for (let i = 0; i < count; i++) offsets[i + 1] = rows.indexOf('\n', offsets[i]) + 1;
    return { rows, offsets, matrix };
  }
  function release() {
    pending = undefined;
  }
  function load() {
    if (!pending && globalThis.YomeruLexicon) {
      const job = index(globalThis.YomeruLexicon);
      pending = job;
      // A detached job may finish after another panel session has begun.
      job.catch(() => {
        if (pending === job) release();
      });
    }
    return pending;
  }

  // Narrow the sorted interval one character at a time. A tab sorts before
  // every surface character, so exact matches precede any longer words.
  function matches({ rows, offsets }, src, start, emit) {
    let left = 0,
      right = offsets.length - 1;
    for (let end = start; end < src.length && left < right; end++) {
      const depth = end - start,
        code = src.charCodeAt(end);
      let hi = right;
      while (left < hi) {
        const mid = (left + hi) >>> 1;
        if (rows.charCodeAt(offsets[mid] + depth) < code) left = mid + 1;
        else hi = mid;
      }
      if (left === right || rows.charCodeAt(offsets[left] + depth) !== code) break;
      let lo = left;
      while (lo < right) {
        const mid = (lo + right) >>> 1;
        if (rows.charCodeAt(offsets[mid] + depth) <= code) lo = mid + 1;
        else right = mid;
      }
      while (left < right && rows.charCodeAt(offsets[left] + depth + 1) === 9) {
        const a = offsets[left] + depth + 2;
        const b = rows.indexOf('\t', a);
        const c = rows.indexOf('\t', b + 1);
        emit(
          end + 1,
          +rows.slice(a, b),
          +rows.slice(b + 1, c),
          +rows[c + 1],
          rows.slice(c + 3, offsets[left + 1] - 1),
        );
        left++;
      }
    }
  }

  function segment(src, dict) {
    const lattice = Array.from({ length: src.length + 1 }, () => new Map());
    lattice[0].set(0, { id: 0, cost: 0 });
    const transition = (a, b) => (dict ? (dict.matrix[a * DIM + b] - 128) * 96 : 0);
    for (let start = 0; start < src.length; start++) {
      if (!lattice[start].size) continue;
      // IPADIC left and right IDs coincide. At each end position only the
      // cheapest path per context ID can improve any subsequent path.
      function emit(end, id, cost, link, reading, fixed = false) {
        const dest = lattice[end];
        let best = dest.get(id)?.cost ?? Infinity,
          prev;
        for (const candidate of lattice[start].values()) {
          const total = candidate.cost + transition(candidate.id, id) + cost;
          if (total < best) {
            best = total;
            prev = candidate;
          }
        }
        if (prev) dest.set(id, { cost: best, id, prev, start, end, link, reading, fixed });
      }
      if (dict) matches(dict, src, start, emit);
      for (const [word, name] of exceptions)
        if (src.startsWith(word, start)) emit(start + word.length, NAME, -6000, 0, name, true);
      // A coined katakana name often has no entry. Keep it pronounceable
      // as a unit. Never guess a sound for a missing ideograph.
      const char = src[start];
      const kana = katakana.test(char) ? katakana : hiragana.test(char) ? hiragana : null;
      if (kana) {
        let end = start + 1;
        while (end < src.length && kana.test(src[end])) end++;
        if (end > start + 1)
          emit(
            end,
            NOUN,
            kana === katakana ? 8100 + 300 * (end - start) : 15000 + 2300 * (end - start),
            0,
            src.slice(start, end),
          );
      }
      emit(start + 1, NOUN, 19000, 0, char);
    }

    let best,
      total = Infinity;
    for (const node of lattice[src.length].values()) {
      const cost = node.cost + transition(node.id, 0);
      if (cost < total) {
        best = node;
        total = cost;
      }
    }
    const path = [];
    for (let node = best; node?.prev; node = node.prev) path.push(node);
    const words = [];
    let previous,
      kana = '';
    function finishWord() {
      if (kana) words.push(romanize(kana));
      kana = '';
    }
    for (const node of path.reverse()) {
      const surface = src.slice(node.start, node.end);
      // Join conjugations before romanizing. A stem may end in small ッ,
      // whose pronunciation depends on the next token (歌っ + て).
      const connective = node.id === 307 || node.id === 308;
      // Separate a copula (好き + だ), but keep the identically written
      // past-tense suffix attached to the verb (読ん + だ).
      const separate = (node.id >= 453 && node.id <= 466) || surface === 'ござい';
      const suffix = node.link === 1 && previous?.link !== 2 && !separate;
      const honorific = node.id === 1302 && /^(さん|ちゃん|くん|君|様|さま)$/u.test(surface);
      const unknown = /^[一-龯々〆]$/u.test(node.reading);
      if (honorific && previous) {
        finishWord();
        words[words.length - 1] += '-' + romanize(node.reading);
      } else if (node.fixed) {
        finishWord();
        words.push(node.reading);
      } else {
        if (!suffix && !connective && !kana.endsWith('ッ') && !(unknown && /^[一-龯々〆]+$/u.test(kana)))
          finishWord();
        kana += node.reading;
      }
      previous = node;
    }
    finishWord();
    return words.join(' ');
  }

  async function read(value) {
    if (typeof value !== 'string') return '';
    if (value.length > 160 || !/[ぁ-ゖァ-ヺ一-龯ｦ-ﾟ]/u.test(value)) return value;
    const source = value.replace(/[ｦ-ﾟ]+|[ぁ-ゖァ-ヺ][\u3099\u309a]/gu, (s) => s.normalize('NFKC'));
    let dict;
    try {
      dict = await load();
    } catch {
      /* Kana and listed names still work. */
    }
    const edge = /[\p{Script=Latin}\p{Number}]/u;
    return source.replace(runs, (part, at) => {
      const reading = segment(part, dict);
      const left = at && edge.test(source[at - 1]) && edge.test(reading[0]) ? ' ' : '';
      const right =
        at + part.length < source.length && edge.test(source[at + part.length]) && edge.test(reading.at(-1))
          ? ' '
          : '';
      return left + reading + right;
    });
  }

  globalThis.YomeruRomanizer = Object.freeze({ read, release });
})();
