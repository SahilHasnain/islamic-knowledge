# Editorial Style Guide

This is a clean and formatted Urdu edition, not a translation, summary, or
modern adaptation.

## Canonical manuscript

Markdown is the canonical editorial source. Exactly one complete kalam is
maintained in each file:

`manuscript/kalam-001.md`

The file name must match the source order. For example,
`kalam-005.json` is normally edited as `manuscript/kalam-005.md`.

Never combine separate kalam sections in one file. If one OCR source JSON
contains multiple separate kalam sections, split them into separate files with
an order-preserving suffix, such as `kalam-005.md` and `kalam-005-2.md`.
Do not split a single complete kalam section across files.

JSON is a future export format. Do not manually maintain a parallel JSON
manuscript.

## Formatting

- Use the kalam title as the manuscript heading; omit separate type/number
  metadata headings such as `نعت شریف (۲)`.
- Preserve the original kalam order.
- Keep each verse in its poetic line structure.
- Keep `حلِ لغات` separate from the commentary.
- Keep `شرح` or commentary in readable paragraphs.
- Do not include source PDF page headings or page metadata in the manuscript.
- Preserve quotations, references, Arabic text, Persian poetry, and honorifics.

## OCR correction

Correct clear OCR errors in spacing, punctuation, character recognition,
duplicated text, and broken line wrapping. Do not silently guess when a reading
is uncertain. Record uncertain readings in `editorial-decisions.md`.

When OCR repeats text at a page or block boundary, retain the first complete
occurrence and omit the repeated occurrence. This rule applies only to
accidental OCR duplication; intentional repetition in poetry, quotations, or
the author's prose must be preserved.

Never duplicate a block during manuscript assembly merely because it belongs to
the preceding page or continues across a page boundary. Before adding content,
compare it with the immediately preceding manuscript section. If a repetition
was introduced by our editing or transcription, remove the later copy and
record it as an editorial mistake, not as an OCR correction.

Do not alter the author’s meaning, devotional tone, theological claims, poetic
wording, or sequence of explanation.

## Preservation

Preserve genuine Arabic quotations and terms in Arabic script. Preserve
honorifics, including `ﷺ`, `رضی اللہ عنہ`, and `رحمۃ اللہ علیہ`, wherever they
occur in the source.

## Arabic verification

Never trust Arabic OCR as authoritative.

- Verify every Quranic quotation against the Arabic text in
  `db/qurandb.db`.
- Correct Quranic spelling, diacritics, and quotation text according to the
  QuranDB record.
- Correct hadith and other Arabic quotations independently using established
  Arabic wording and reliable knowledge; do not preserve an OCR reading merely
  because it appears in the source.
- Record uncertain quotations or citations in `editorial-decisions.md` for
  later review.
