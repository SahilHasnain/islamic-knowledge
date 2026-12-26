# Editorial Style Guide

This is a clean and formatted Urdu edition, not a translation, summary, or
modern adaptation.

## Canonical manuscript

Markdown is the canonical editorial source. Each complete kalam is maintained
in its own file:

`manuscript/kalam-001.md`

JSON is a future export format. Do not manually maintain a parallel JSON
manuscript.

## Formatting

- Keep one heading for each kalam.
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
