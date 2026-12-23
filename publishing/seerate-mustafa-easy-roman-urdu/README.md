# Seerate Mustafa — Easy Roman Urdu (Compressed)

This is a separate publishing project for an easy, compressed Roman Urdu edition of
*Seerate Mustafa* by Allama Abdul Mustafa Aazmi.

## Purpose

Create a readable Roman Urdu version that keeps the main seerat narrative, essential
beliefs, events, lessons, and references while reducing repetition and lengthy
digressions. This is a compressed adaptation, not a literal transcription.

## Source

The source of truth is:

`../../content/books/seerate-mustafa.json`

The source contains 757 PDF pages, 742 logical sections, and Roman Urdu text extracted
from the published book. Some embedded Urdu- and Arabic-script text is garbled in the
JSON. Those garbled Urdu and Arabic passages are intentionally excluded from this
project and must not be reconstructed or guessed.

## Workflow

1. Read the project notes before each continuation.
2. Work in source section order and retain section/page metadata.
3. Use only readable Roman Urdu source prose.
4. Omit garbled Urdu/Arabic-script fragments completely.
5. Compress repeated explanations and long digressions without changing the central
   meaning, devotional respect, or certainty of the source.
6. Preserve `ﷺ` wherever it is readable in the source and maintain proper adab for the
   Prophet ﷺ.
7. Keep all translated sections in one manuscript file unless the user explicitly
   instructs otherwise.
8. Verify section coverage, ordering, source metadata, script hygiene, and omitted
   garbled-text handling after each batch.

The first manuscript batch will be created only after the source range is selected.
