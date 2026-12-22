# Building and testing Yomeru 0.4.0

[Setup](README.md) · [Release files](https://github.com/r314tive/yomeru/releases/tag/v0.4.0)

## Local build

Use Node.js 22+ and Python 3.10+ from the project root. No developer account or Niconico credentials are required.

```sh
python tools/build-ocr.py --check
python tools/build-lexicon.py --check
python tools/build.py
node --test tests/dictionary.test.cjs tests/lessons.test.cjs tests/ocr.test.cjs tests/native-terms.test.cjs tests/reading-engine.test.cjs
```

The check validates the bundled Japanese model, loader, Wasm and notices. Only omit `--check` to re-download the pinned inputs. The build writes a ZIP, an offline HTML edition and checksums to `dist/`. The extension uses a worker for recognition. The single-file edition runs recognition on the main thread and can pause briefly.

The lexicon check verifies the decompressed word data, connection costs and bundled notice. The optional rebuild uses `python tools/build-lexicon.py` with a pinned [MeCab IPADIC revision](https://github.com/taku910/mecab/tree/61b90ba6e669dc2d7d533d4a80d206f3b31d52b1/mecab-ipadic). Network access is only needed to obtain the source archive. Pass `--archive path/to/mecab.zip` to use an existing source ZIP. Native readings use a compact cost matrix and a local dictionary. Names and creative spellings can have other readings.

## Browser checks

```sh
python -m pip install playwright pillow
python -m playwright install chromium
python tests/browser.py
python tests/lens.py
python tests/live.py
python tests/journeys.py
python tests/trainer.py
python tests/native.py
python tests/content.py
```

- **browser.py** loads the unpacked release ZIP in a temporary Chromium profile and checks the panel document, the portable file and the unpacked index with the browser context offline. It verifies all three languages, both themes, the five demo sections, navigation, keyboard controls, all 14 guides, 15 questions, bookmarks, OCR and layouts from 280 to 1280 CSS pixels. Paste and drop use synthetic events.
- **lens.py** tests recognition of single and repeated controls, nested labels, accessible names, unrecognised and conflicting labels, private areas, keyboard and pointer selection, layout changes, cleanup and repeated starts.
- **live.py** uses a local HTTP server bound to 127.0.0.1. It allows just that test origin in a temporary copy in place of a physical toolbar click. The real scripting API, isolated document, message sender checks and port cleanup are exercised. Checks include visible highlight pixels, a dynamic menu, language switching, rejection of an unsupported page and disconnect on Escape, tab switch and panel close.

- **journeys.py** exercises seven groups on synthetic screens in a temporary extension. They cover the player, search filters, comments, the library, upload, creator controls and negative cases. Test instrumentation checks for unexpected navigation, file selection, form submission and changes to privacy controls during Pick. No upload or sign-in is required.
- **live.py** also checks that an open dictionary card and the underlying search result update as the page changes, single-page routing stays connected on a supported page and full reload disconnects.
- **browser.py** measures text contrast after selecting and hovering a sample control. It checks all 25 controls with live label matching, Escape, guide links and immediate OCR reopen. The contrast threshold is 4.5 to 1 for normal text.

- **trainer.py** completes the practice upload twice per configuration across the packaged extension and the single-file edition, three languages and widths of 280, 380 and 1024 pixels. It covers the wrong file, missing fields, tag syntax, draft recovery, escaping text, visibility, invalid times, review and correction, tag locking, replay without hints, cancellation and reset. The exercise must leave browser storage unchanged and make no external requests.

- **native.py** exercises reversible Russian and English captions in a synthetic page, including menu updates, links, input placeholders, explicit and implicit option values, keyboard exit, active-tab restrictions and preservation of edits made by the site.
- **content.py** checks reading hints on hover, focus and explicit selections, the 160-character limit, updates under a stationary pointer, editor exclusion, disabling readings and cleanup. The Node tests separately check the returned text and connection costs.

### Optional checks

Install axe-core 4.10.3 into a local development folder and point the script at its JS file. Use `python tests/accessibility.py path/to/axe.min.js`. The test scans 18 panel states in each language and both themes, plus five translated samples in Russian and English. Automatic checks do not replace a manual keyboard or screen reader review. Run `python showcase.py` after the build to regenerate the preview images.

## 0.4.0 scope

Windows, Chromium 161. The test matrix includes 34 Node tests. Browser assertions include repetitions across modes, languages and widths. The other suites are counted separately. The optional accessibility test passed 128 scans with axe-core 4.10.3.

A real Chrome toolbar gesture and the live Niconico site were not exercised. Site changes, custom controls, restricted pages, sign-in state and membership can alter results. A match is an aid to reading. It is not a guarantee of how an action behaves. For sensitive controls, use List to inspect the translation. A page listener registered earlier, a custom widget or an editable field can still respond during Pick.

The page adapter matches whole UI labels. It does not interpret text painted into a video or canvas, embedded frames or closed shadow trees. OCR accuracy depends on crop quality. Small type, vertical text and partial characters can lead to missing or incorrect matches.

## Manual checks for contributors

1. On a regular Niconico video page, click the toolbar icon. Run **Find controls**. Compare the labelled controls with the current page.
2. Open player settings. Check the list again. Try repeated targets and keyboard focus in **Hints**.
3. On a harmless navigation button, try **Pick**. Check that the term opens and the website stays in place. Exit with Esc. Never use destructive actions for testing.
4. Switch tabs. Confirm the old highlights disappear. Repeat in your preferred language and theme.
5. In EN or RU, click **Translate page**. Compare a menu with its original and change languages. Hover over a title and select a short phrase. Disable readings and verify the menu stays translated. Restore the original and check that all controls still work.

Reports in [Japanese, English or Russian](CONTRIBUTING.md) are welcome. Use synthetic examples or a tight crop of the label only.
