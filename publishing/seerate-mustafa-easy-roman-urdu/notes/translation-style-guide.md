# Seerate Mustafa — Easy Roman Urdu Compressed Style Guide

## Project type

- This edition is an easy Roman Urdu **compressed adaptation**.
- Keep the central seerat narrative, important events, essential explanations,
  lessons, beliefs, and source references.
- Preserve engaging storytelling, vivid scenes, direct speech, replies, reactions,
  chronology, and devotional feeling. Do not flatten a memorable story into a bare
  summary.
- Compress repetition, non-narrative expansion, and lengthy digressions only when
  the story and its meaning remain lively and complete.
- Do not turn a section into a vague summary. Preserve the important names, dates,
  places, sequence of events, claims, warnings, lessons, and devotional meaning.

## Source handling

- The authoritative source is `content/books/seerate-mustafa.json`.
- Work in section order and retain `sectionNo`, section title, PDF-page range, and
  printed-page range in every manuscript entry.
- Source sections are not mandatory reader-facing boundaries. Merge empty,
  fragmentary, or closely connected sections into the previous or next coherent
  entry when that improves the adaptation.
- Use only readable Roman Urdu prose from the source.
- Urdu- and Arabic-script passages in the JSON are known to be garbled. Ignore them
  completely. Never repair, infer, transliterate, or reproduce garbled text.
- Do not add replacement quotations or details from memory or another edition.

## Language

- Use short, natural, familiar Roman Urdu sentences.
- Explain a difficult word briefly at its first necessary use, then use the easier
  wording consistently.
- Preserve the author's respectful, devotional narrative voice.
- Do not add translator commentary or claims not present in the source.
- Keep readable source Roman Urdu close where it is already clear; simplify only where
  it improves accessibility or compression.

## Adab

- Preserve `ﷺ` wherever it appears in readable source text.
- Write all honorifics in Arabic script. Use Arabic honorifics such as `رضی الله
  تعالی عنہ`, `رضی الله تعالی عنہا`, `رضی الله تعالی عنہما`, `علیہ السلام`,
  `علیہا السلام`, `علیہ الرحمہ`, and `رحمۃ الله تعالی علیہ` rather than
  Romanized honorifics.
- Never use diminishing or irreverent wording for the Prophet ﷺ.
- Use `passed away`, `departed`, or `was called back` rather than attributing death
  directly to the Prophet ﷺ.
- Keep honorifics and respectful references that are readable in the source.
- Preserve Arabic script only when it is clearly readable and explicitly retained;
  garbled Arabic-script text must be omitted.

## Compression

- Combine adjacent repetition only when it does not remove a distinct claim or
  example.
- Keep meaningful conversations substantially intact. For example, preserve the
  exchange between Abraha and Abdul Muttalib, including Abdul Muttalib's reply,
  rather than reporting only that they met.
- Preserve the author's narrative pacing and emotional force where the source tells
  a story effectively.
- Retain event chronology and causal links.
- Retain Quran, hadith, quotation, and citation content only when it is readable in
  the source; do not reconstruct garbled quotations.
- Mark no omitted passage with invented wording. The project policy itself records that
  garbled Urdu/Arabic passages were excluded.

## Review

- Check source section coverage and ordering.
- Check that merged source sections remain traceable in combined metadata.
- Check that each entry has explicit source metadata.
- Search the manuscript for accidental Urdu, Devanagari, HTML, and export noise.
- Confirm that no garbled Urdu/Arabic passage was copied or guessed.
- Check preservation of `ﷺ` and reverent wording.

## Manuscript file rule

- Keep every translated section in one manuscript file.
- Do not create or switch to another manuscript file because of batch size or line
  count.
- Create another manuscript file only when the user explicitly instructs it.
