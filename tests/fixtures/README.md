# OCR fixtures

These are synthetic Japanese labels, rendered from scratch. They contain
no screenshots, user data or embedded font files. Their simple binary PGM
format lets the smoke test read raw pixels with Node's standard library.

The source typeface is [Noto Sans JP](https://github.com/google/fonts/tree/main/ofl/notosansjp),
Copyright 2014–2021 Adobe, with Reserved Font Name “Source”, licensed
under the [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/).
The variable TTF used to render the fixtures has SHA-256
`c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f`.

Rendering recipe: Pillow 12.3, weight 500 at 42 px, 15 px between lines,
black on white, no antialiasing adjustments. Draw the strings in
`../ocr.test.cjs` as grayscale with `multiline_text`, align the top-left
of each `multiline_textbbox` at (14, 14), and add 14 px on the right and
bottom as well. Save as binary P5 PGM. Treat `*.pgm` as binary in Git.
