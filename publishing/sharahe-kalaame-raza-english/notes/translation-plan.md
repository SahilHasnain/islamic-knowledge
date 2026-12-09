# Translation Plan

## Sources

- Roman Urdu sharah: `source/roman-urdu/`, exported from the exact SQLite book slug in `source/README.md`.
- English kalam: to be copied unchanged from the matching JSON in `D:\Projects\kalam-e-raza` to `source/english-kalam/`. Translation is blocked until this file is identified and verified.

## Workflow

1. Extract and verify complete source sections; never translate from previews or summaries.
2. Translate in consecutive, reviewable section batches, preserving all block types and page/section metadata.
3. Preserve English kalam source text; translate the Roman Urdu explanations and glosses fully into Standard English before translating the poem, using them to resolve poetic meaning. Present the finished material in source order.
4. Compare every translated block with its source, verify coverage/order/metadata/adab, update the glossary and editorial decisions, and record completed coverage in `batch-register.md`.
5. Append complete sections to the current manuscript file; split only at section boundaries when needed to stay within 1,000 lines.

## Starting status

- Roman Urdu source export: complete and verified: 25 sections and 2,095 blocks exported without text changes; see `source/roman-urdu/manifest.json`. All exported files are below 1,000 lines.
- English kalam source: located in the app's imported merged records and snapshotted at `source/english-kalam/app-rendered-english-kalams.json` (45 records with English title and/or verse fields). The app renders `titleEn`/`versesEn` with Roman Urdu/Urdu fallbacks when English is missing. Match the appropriate app record to each sharah section before using poem text; do not treat fallback text as English.
- Translation: sections 1–25 (printed pages 1–246) complete. The project translation is the preferred manuscript text. Use matching app English as a parallel accuracy reference, not as the preferred wording; check all meanings against the Roman Urdu source and sharah, and do not copy app mistakes or awkward English. Identify project translations and any app-English gaps clearly.
- Review queue: no outstanding pronoun review. The former section 9 flag was misplaced; section 8's “ye/wo” references were reviewed against its sharah and corrected where needed.
