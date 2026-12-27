# Seerate Mustafa — Editorial Decisions

## Source authority

`content/books/seerate-mustafa.json` is the sole source for this project. The source
section number and page metadata are retained for traceability.

## Compressed-edition policy

- This project is an easy Roman Urdu compressed adaptation, as requested.
- Repeated wording, ornamental elaboration, and non-essential digressions may be
  shortened.
- Engaging narrative must not be flattened. Preserve scenes, direct speech,
  replies, reactions, chronology, pacing, and devotional emotion, especially in
  memorable events such as the Abraha and Abdul Muttalib exchange.
- Distinct events, claims, names, chronology, lessons, citations, and devotional
  meaning must remain.
- Compression must not change the source's certainty or reverse its meaning.

## Garbled text

- Urdu- and Arabic-script text in the source JSON is known to be garbled.
- Such passages are ignored entirely.
- No garbled passage may be repaired, transliterated, quoted, or replaced from memory.
- Readable Roman Urdu surrounding a garbled passage may be used when its meaning is
  independently clear.
- Garbled-text explanations are internal editorial information only. They must not
  appear as notes or commentary in the reader-facing manuscript.

## Manuscript metadata

Every entry must explicitly identify:

- `source_section_no`
- `source_section_title`
- `source_pdf_pages`
- `source_printed_pages`

Metadata must not be inferred only from a filename or Markdown heading.

Source section boundaries are editorial aids, not compulsory manuscript boundaries.
When a source section has no meaningful standalone text or continues the next
logical discussion, merge it into the nearest coherent entry and list all merged
source sections in that entry's metadata.

## Manuscript continuity

All translated sections remain in one manuscript file. The manuscript file must not
be changed or split unless the user explicitly instructs that change.

## Adab

Preserve `ﷺ` and respectful wording for the Prophet ﷺ. Do not use diminishing language
or attribute death directly to the Prophet ﷺ.

All honorifics in the manuscript are written in Arabic script. Romanized forms such as
`radiyallaho ta'ala anho`, `radiyallaho ta'ala anha`, and `Alaihissalam` must be
converted to their Arabic equivalents.

## Narrative voice

From Section 8 onward, use direct narrative prose instead of repeatedly writing
attributions such as `Musannif ne kaha` or `Musannif ne zikr kiya`, unless the
attribution itself is essential to the meaning.
