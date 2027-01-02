# Sirat-ul-Jinan Standard English Style Guide

## Translation Method

- Translate the complete Sirat-ul-Jinan source faithfully into standard English.
- Do not summarize, omit, merge away, modernize away, or add independent commentary.
- Preserve every explanation, ruling, example, quotation, citation, footnote, and source boundary.
- Retain the author's scholarly and devotional tone.

## Quran and Arabic

- Preserve Quranic Arabic, Arabic duas, complete Arabic quotations, citations, and established
  honorifics exactly as supplied by QuranDB.
- Never romanize, transliterate, or replace a quoted Quranic phrase with Roman Urdu or English
  in the manuscript. Whenever the tafseer quotes or identifies Quranic wording, preserve the
  exact Arabic text from QuranDB/source and place the English rendering separately. Before
  approval, audit every Quranic quotation in the tafseer prose, not only the main aayat row.
- Preserve Arabic honorifics exactly wherever they occur for Prophets, the Noble Prophet ﷺ,
  Companions, the Ahl al-Bayt, saints, and scholars. Do not translate, romanize, omit, or
  replace honorifics such as `عَلَیْهِ السَّلَامُ`, `رَضِیَ اللّٰهُ تَعَالٰی عَنْهُ`,
  `رَحْمَۃُ اللّٰہِ تَعَالٰی عَلَیْہِ`, or their plural/feminine forms with English wording.
  This applies inside narrative prose, quotations, citations, and metadata descriptions.
- Use the English Kanz-ul-Iman translation from QuranDB's `translation` table where
  `language_code='en'` and `trans_type='3'`. Do not use the Easy Roman Urdu project's
  transliterated translation or the English Kanz-ul-Irfan row (`trans_type='8'`).
- Preserve `ﷺ` wherever it occurs.

## Adab

- Use reverent English for the Prophet ﷺ, Ambiya, Sahaba, Ahl-e-Bait, and scholars.
- Never use “died” or “death” directly for the Prophet ﷺ. Use “passed away,” “departed,” or
  “was called back.”
- Never use diminishing wording such as “no more than” for the Prophet ﷺ.
- Render `قُلْ` and similar vocatives reverently, such as “Say (O Beloved)” or “O Prophet.”
- Render `اُمّی` for the Final Prophet ﷺ as “unschooled,” never “unlettered.”
- Render `اُمّی` for ordinary people, communities, and non-prophetic persons as “unlettered”
  (or “illiterate” when the context specifically means inability to read and write). Do not use
  “unschooled” for ordinary people. Preserve QuranDB's exact published Quran translation even
  when its wording differs; apply this distinction to translated tafseer prose.

## Review

- Verify every batch for complete source coverage, ordering, meaning, Arabic preservation,
  citations, honorifics, adab, and accidental omissions.
- Do not translate shers and poems. Transliterate them into Roman Urdu, preserving the complete
  line structure, radif (refrain), qafiyah (rhyme), speaker, addressee, devotional context, and
  meaning.
- Determine poetic pronouns from the complete meaning and context, not from isolated Urdu words.
  Urdu honorific plural forms may refer to one revered person; retain the intended pronoun in
  the Roman Urdu transliteration.
- Keep one manuscript file per surah, containing the complete tafseer and all aayat entries for
  that surah. Do not split a surah across multiple manuscript files; the one-surah/one-file rule
  takes precedence over batch boundaries. There is no line-count limit for a surah manuscript.

## Session Workflow

- Process eligible surahs in database order. A session may continue across multiple surahs, but
  each surah must be completed in its own single manuscript file before moving to the next.
- Extract each complete surah source before translation; never translate from previews or summaries.
- Use one translation subagent per surah. Each translator writes only that surah's manuscript file.
- After all four translations finish, use one independent review subagent per surah.
- Reviewers verify source completeness, Arabic, QuranDB translations, metadata, tafseer IDs,
  missing-tafseer entries, adab, poetry, script hygiene, and line limits.
- The main agent applies or coordinates corrections only after review and performs the final
  cross-session verification. Update the translation plan only after all four surahs pass.
