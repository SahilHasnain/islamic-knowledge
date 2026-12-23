# Fatawa Razaviya Easy Roman Urdu Style Guide

## Adaptation Method

- This is a compressed Easy Roman Urdu edition, not a complete line-by-line adaptation.
- Preserve the central rulings, arguments, distinctions, examples, essential quotations,
  references, and section boundaries.
- Repetitive debate, duplicated reasoning, and extended polemical wording may be compressed.
- Do not change the source's ruling, certainty, or meaning, and do not add independent commentary.
- Break long Urdu sentences into shorter sentences when the meaning remains exact.

## Source and Traceability

- The source of truth is `db/fatawa_e_razvia.db`.
- The database's `hadith.without_araab` field contains the Urdu Fatawa content despite the table name.
- Every entry must record volume, lesson, chapter or sub-chapter when present, database row order, and source references.

## Arabic, Quran, Hadith, and Adab

- Preserve exact Arabic for Quranic verses, complete hadith quotations, duas, and other wording whose Arabic form is itself important.
- Romanize Arabic and Persian vocabulary when it is part of ordinary Urdu prose and the pronunciation is clear.
- Romanize names, scholarly titles, sanad chains, footnotes, and book titles in the reader-facing manuscript unless exact Arabic wording is necessary.
- Preserve `ﷺ` and Arabic honorific phrases such as `رضی الله تعالی عنہ` exactly. Other ordinary
  honorific wording may be romanized when this improves reading flow.
- The extracted source JSON remains the exact-script reference. The manuscript does not need to reproduce every Arabic or Urdu line.
- Follow the repository-wide adab rules for references to the Prophet ﷺ, Ambiya, Sahaba, Ahl-e-Bait, and scholars.

## Easy Roman Urdu

- Prefer familiar words and natural sentence order.
- Use `unhone` and `inhone`, not `unhon ne` or `inhon ne`.
- Use `mana` instead of `manaahi`.
- Use `Ambiya`, not `Anbiya`.
- Avoid difficult words such as `tehband`, `mahetat`, `mufeed`, `naadim`, and `miyaanah-rawi`; record replacements in the glossary before reuse.

## Manuscript Length

- There is no 1,000-line limit for manuscript files.
- Continue appending to the current manuscript file across batches.
- Create a new manuscript file only at a genuine logical boundary or when explicitly instructed.

## Review

Check every batch for source-range coverage, source ordering, citation fidelity, Arabic
preservation, honorifics, accidental Urdu prose, and consistent terminology.
