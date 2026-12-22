"""Pack MeCab IPADIC for offline readings. Only the data files are processed."""
from pathlib import Path
import argparse, base64, csv, gzip, hashlib, io, re, urllib.request, zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'extension' / 'native-data.js'
REV = '61b90ba6e669dc2d7d533d4a80d206f3b31d52b1'
ZIP_SHA256 = 'cb654df442350c9913f29a00778aa162cdfcf39ed29c21ab4cdd2e20de0a2cba'
URL = 'https://codeload.github.com/taku910/mecab/zip/' + REV
CONTENT_SHA256 = 'fac71eabae56b3d7de7b0f2356afe54469c3d14bbd018a6c330d43385865935d'
SIZE = 1316


def compact(data):
    zipped = gzip.compress(data, compresslevel=9, mtime=0)
    return base64.b64encode(zipped).decode('ascii')


def unpack(text):
    blocks = re.findall(r"'([A-Za-z0-9+/=]{100,})'", text)
    assert len(blocks) == 2
    return [gzip.decompress(base64.b64decode(b)) for b in blocks]


def build(archive):
    assert hashlib.sha256(archive).hexdigest() == ZIP_SHA256
    z = zipfile.ZipFile(io.BytesIO(archive))
    folder = 'mecab-' + REV + '/mecab-ipadic/'
    notice = z.read(folder + 'COPYING').decode('latin-1')
    assert '*/' not in notice
    (OUT.parent/'IPADIC.txt').write_bytes(notice.encode('utf-8'))
    wordset = {}
    for path in sorted(z.namelist()):
        if not path.startswith(folder) or not path.endswith('.csv'):
            continue
        csv_data = z.read(path).decode('euc-jp')
        for row in csv.reader(io.StringIO(csv_data)):
            if len(row) < 13:
                continue
            word, left, right, cost, pos, detail = row[:6]
            reading = row[12]
            if not re.fullmatch('[ぁ-ヿ一-龯々〆ヶ]+', word) or not re.fullmatch('[ァ-ヿ]+', reading):
                continue
            assert left == right and int(left) < SIZE
            # 1 joins suffixes and auxiliaries, 2 separates particles.
            link = int(pos == '助動詞' or detail == '接尾')
            if pos == '助詞':
                link = 2
            key = word, int(left), link
            candidate = int(cost), reading
            if key not in wordset or wordset[key] > candidate:
                wordset[key] = candidate
    rows = ''.join(f'{key}\t{k}\t{cost}\t{link}\t{kana}\n'
                   for (key, k, link), (cost, kana) in sorted(wordset.items())).encode('utf-8')
    # A signed byte per connection, in steps of 96 cost units.
    matrix = bytearray(SIZE * SIZE)
    lines = z.read(folder + 'matrix.def').splitlines()
    assert len(lines) == len(matrix) + 1 and lines[0] == b'1316 1316'
    for line in lines[1:]:
        prev, following, cost = map(int, line.split())
        matrix[prev * SIZE + following] = max(-127, min(127, round(cost / 96))) + 128
    header = ('/* Offline title readings. Derived from MeCab IPADIC at ' + REV +
              '\nSources and build steps in tools/build-lexicon.py.\n\n' + notice + '\n*/\n')
    body = "globalThis.YomeruLexicon ??= Object.freeze([\n'" + compact(rows) + "',\n'" + compact(matrix) + "'\n]);\n"
    OUT.write_bytes((header+body).encode('utf-8'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true', help='Verify bundled data without network access')
    parser.add_argument('--archive', type=Path, help='Use a previously downloaded source ZIP')
    args = parser.parse_args()
    if not args.check:
        if args.archive:
            source = args.archive.read_bytes()
        else:
            with urllib.request.urlopen(URL, timeout=90) as response:
                source = response.read()
        build(source)
    raw = OUT.read_text('utf-8')
    assert (OUT.parent/'IPADIC.txt').read_text('utf-8') in raw
    rows, matrix = unpack(raw)
    assert len(matrix) == SIZE * SIZE and 'NO WARRANTY' in raw and 'Nara Institute' in raw
    sha = hashlib.sha256(rows+matrix).hexdigest()
    print('IPADIC entries:',rows.count(b'\n'),'source data digest:',sha)
    assert sha == CONTENT_SHA256
