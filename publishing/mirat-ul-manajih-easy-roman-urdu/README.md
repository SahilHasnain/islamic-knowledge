# Mirat-ul-Manajih — Easy Roman Urdu Export

Digital book edition of `مرآۃ المناجیح شرح مشکوٰۃ المصابیح` (Jild Awwal, Hadith 1–290) in Easy Roman Urdu.

## Generate exports

```sh
npm run export:mirat
```

Or for a single edition:

```sh
npm run export:mirat:easy-roman-urdu
```

The script produces five formats in `exports/easy-roman-urdu/`:

- `html/` — standalone warm-amber HTML (`*-digital.html`)
- `pdf/` — A5 tagged digital PDF (`*-digital.pdf`)
- `epub/` — EPUB 3 with bundled Arabic font (`*.epub`)
- `docx/` — Word document (`*.docx`)
- `json/` — reader-ready JSON (`*.json`)

The JSON edition follows schemaVersion 2 from `scripts/published-book-json.mjs`, matching
`content/published-books/addawatul-makkiyyah-english.json`: book metadata plus `sections`
with `sectionNo`, `slug`, `title`, `titleRuns`, `sourceFile`, and reader-ready `blocks`.

Internal manuscript traceability lines (`**Source metadata:**` with `book_id`, `volume_id`,
`hadith_no`, `source_id`, lesson, chapter, and sub-chapter fields) and duplicate manuscript
title headings are excluded from every exported format. The export script checks for
metadata leaks and throws if any appear. Arabic hadith text, Arabic quotations, honorifics,
numbered translation/explanation markers, and `ﷺ` are preserved.
