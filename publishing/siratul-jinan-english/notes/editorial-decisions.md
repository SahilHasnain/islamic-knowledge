# Sirat-ul-Jinan Standard English Editorial Decisions

## Project Boundary

This is a separate standard English translation project. It must not alter the Easy Roman Urdu
or literal Roman Urdu projects.

## Source Authority

- Use `db/qurandb.db` as the authoritative source for Arabic, identifiers, ordering, and Sirat-ul-
  Jinan tafseer rows (`tafseertypeId=3`).
- Use the complete source text from the database, removing export HTML only.
- Use QuranDB's English Kanz-ul-Iman translation, identified by `language_code='en'` and
  `trans_type='3'`. The English Kanz-ul-Irfan row (`trans_type='8'`) is not the source for this
  project.
- Quranic Arabic preservation is mandatory throughout the manuscript, including Quranic phrases
  quoted inside tafseer explanations, lessons, reports, and citations. Do not write such phrases
  in Roman Urdu, transliteration, or English in place of the Arabic. Copy the exact Arabic from
  QuranDB/source and keep its English translation separate. Reviewers must explicitly check
  embedded Quranic quotations before approval.
- Arabic honorific preservation is mandatory for every Prophet, the Noble Prophet ﷺ, Companion,
  member of the Ahl al-Bayt, saint, and scholar. Preserve the exact source honorific in Arabic,
  including masculine, feminine, dual, and plural forms (for example `عَلَیْهِ السَّلَامُ`,
  `رَضِیَ اللّٰهُ تَعَالٰی عَنْهُ`, and `رَحْمَۃُ اللّٰہِ تَعَالٰی عَلَیْہِ`). Never replace
  these honorifics with “peace be upon him,” “may Allah be pleased with him,” “may Allah have
  mercy on him,” Roman Urdu, or another English equivalent.

## Narrative Voice

- Do not write “the source says”, “according to the source”, “cited in the source”, or similar
  translator-facing wording in the manuscript. Narrate the information directly and identify the
  report, scholar, book, or citation itself where appropriate.

## Missing Tafseer

When an aayat has no Sirat-ul-Jinan tafseer row, create a separate entry containing only its
exact Arabic and the approved English Quran translation. Its metadata must explicitly contain
`tafseerId=null`, `surah`, `ayat`, and `ayatId`.

## Ordering

Eligible surahs are processed by increasing number of aayaat, with surah number as the tie-breaker.

## Manuscript File Rule

Each surah's complete tafseer, Quran entries, metadata, quotations, and citations must be kept
in one manuscript file. Do not create multiple manuscript files for a single surah or split a
surah between batch files. Batch boundaries apply to the work process only, not to manuscript
files. The project imposes no line-count limit on a surah manuscript.

## Poetry

Poetry is not translated into English. It is transliterated into Roman Urdu, preserving the
original poem's line count, praise, emotional force, devotional tone, poetic architecture, radif
(repeated refrain), and qafiyah (rhyme pattern).

### Pronouns and Meaning

Poetic pronouns must be preserved according to the complete meaning, speaker, addressee, and
devotional context. Do not select pronouns by translating each isolated Urdu word. Respectful
 plural verb forms may refer to one revered person; retain the intended pronoun in Roman Urdu.

## Session Batching

Each production session covers four consecutive eligible surahs. The work uses four parallel
translation subagents, one per surah, followed by four independent review subagents, one per
surah. Surah manuscript files remain separate and are never edited concurrently by multiple
agents. A session is complete only after all four surahs pass review and final cross-session
verification.
