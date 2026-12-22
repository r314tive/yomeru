# Building and testing Yomeru 0.1.0

[Source archive with tests](https://github.com/r314tive/yomeru/releases/download/v0.1.0/Yomeru-source-0.1.0.zip) · [Checksums](https://github.com/r314tive/yomeru/releases/download/v0.1.0/SHA256SUMS.txt) · [Setup](README.md)

The extension uses plain JavaScript, CSS and HTML. The packaged files in `extension/` work as-is. The single HTML edition embeds the same scripts, fonts, model and notices and runs OCR on the main thread. The Chrome extension uses a local worker.

## Run locally

Unpack the source archive and run from its root. Node.js 22+ and Python 3.10+ are sufficient for the build and unit tests. No credentials or Niconico account are needed.

```sh
python tools/build-ocr.py --check
python tools/build.py
node --test tests/dictionary.test.cjs tests/lessons.test.cjs tests/ocr.test.cjs
```

The check verifies bundled OCR files offline. Omit `--check` only if you want to download the pinned upstream inputs again. The package builder writes the extension ZIP, portable HTML and corresponding checksums to `dist/`.

## Browser tests

```sh
python -m pip install playwright pillow
python -m playwright install chromium
python tests/browser.py
```

The runner creates a temporary Chromium profile, loads the extracted ZIP and checks the registered side panel and toolbar behaviour. It tests the panel document, the standalone HTML and the unpacked index with the browser context offline. It does not drive the browser toolbar or a live Niconico account.

## Release checks

- 18 Node tests cover 74 entries, kana, romanisation, Russian and English queries, privacy labels, six guides, practice scoring and both OCR paths.
- 810 browser assertions passed across three launch modes in Chromium 161 on Windows. The count includes repeated assertions at different widths, in both languages and in both themes.
- Checks include 280–1280 px layouts, Enter and Escape, bookmarks after reload, sample OCR, light and dark crops, empty and oversized images, corrupt input and manual corrections. Paste and drop use synthetic image events. No screenshot of a personal account is part of the test set.
- An automated axe-core 4.10.3 check covered the main views in both themes with motion reduced. Keyboard and screen reader behaviour may vary.

## Known limits

The app explains selected labels. It does not translate whole pages or control the site. Vertical text, busy backgrounds, partial characters and small fonts can affect recognition. The offline HTML may pause briefly during the first recognition. Niconico may change its layout or offer different controls depending on the device or membership.

See **About → Sources and licences** for the public instructions used to write the guide and the licences for the bundled components.

