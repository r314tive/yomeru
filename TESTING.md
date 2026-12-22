# Building and testing Yomeru 0.2.0

[Source ZIP](https://github.com/r314tive/yomeru/releases/download/v0.2.0/Yomeru-source-0.2.0.zip) · [SHA-256](https://github.com/r314tive/yomeru/releases/download/v0.2.0/SHA256SUMS.txt) · [Setup](README.md)

## Local build

Use Node.js 22+ and Python 3.10+ from the project root. No developer account or Niconico credentials are required.

```sh
python tools/build-ocr.py --check
python tools/build.py
node --test tests/dictionary.test.cjs tests/lessons.test.cjs tests/ocr.test.cjs
```

The check validates the bundled Japanese model, loader, Wasm and notices. Only omit `--check` to re-download the pinned inputs. The build writes a ZIP, an offline HTML edition and checksums to `dist/`. The extension uses a worker for recognition. The single-file edition runs recognition on the main thread and can pause briefly.

## Browser checks

```sh
python -m pip install playwright pillow
python -m playwright install chromium
python tests/browser.py
python tests/lens.py
python tests/live.py
```

- **browser.py** loads the unpacked release ZIP in a temporary Chromium profile and checks the panel document, the portable file and the unpacked index with the browser context offline. It verifies all three languages, both themes, the five demo sections, navigation, keyboard controls, all 14 guides, 15 questions, bookmarks, OCR and layouts from 280 to 1280 CSS pixels. Paste and drop use synthetic events.
- **lens.py** tests recognition of single and repeated controls, nested labels, accessible names, unrecognised and conflicting labels, private areas, keyboard and pointer selection, layout changes, cleanup and repeated starts.
- **live.py** uses a local HTTP server bound to 127.0.0.1. It allows just that test origin in a temporary copy in place of a physical toolbar click. The real scripting API, isolated document, message sender checks and port cleanup are exercised. Checks include visible highlight pixels, a dynamic menu, language switching, rejection of an unsupported page and disconnect on Escape, tab switch and panel close.

## 0.2.0 scope

Windows, Chromium 161. 23 Node tests and 1,989 browser assertions in browser.py, including repetitions across modes, languages and widths. The two interaction suites above are counted separately.

A real Chrome toolbar gesture and the live Niconico site were not exercised. Site changes, custom controls, restricted pages, sign-in state and membership can alter results. A match is an aid to reading. It is not a guarantee of how an action behaves. For sensitive controls, use List to inspect the translation.

The page adapter matches whole UI labels. It does not interpret text painted into a video or canvas, embedded frames or closed shadow trees. OCR accuracy depends on crop quality. Small type, vertical text and partial characters can lead to missing or incorrect matches.

## Manual checks for contributors

1. On a regular Niconico video page, click the toolbar icon. Run **Find controls**. Compare the labelled controls with the current page.
2. Open player settings. Check the list again. Try repeated targets and keyboard focus in **Hints**.
3. On a harmless navigation button, try **Pick**. Check that the term opens and the website stays in place. Exit with Esc. Never use destructive actions for testing.
4. Switch tabs. Confirm the old highlights disappear. Repeat in your preferred language and theme.

Reports in [Japanese, English or Russian](CONTRIBUTING.md) are welcome. Use synthetic examples or a tight crop of the label only.
