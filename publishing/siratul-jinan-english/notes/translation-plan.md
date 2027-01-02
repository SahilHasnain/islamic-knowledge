# Sirat-ul-Jinan Standard English Translation Plan

## Objective

Produce a complete, faithful standard English translation of Sirat-ul-Jinan for surahs containing
no more than 20 aayaat, ordered by increasing aayat count and then surah number.

## Eligible Surahs

| Aayaat | Surahs |
|---:|---|
| 3 | 103, 108, 110 |
| 4 | 106, 112 |
| 5 | 97, 105, 111, 113 |
| 6 | 109, 114 |
| 7 | 1, 107 |
| 8 | 94, 95, 98, 99, 102 |
| 9 | 104 |
| 11 | 62, 63, 93, 100, 101 |
| 12 | 65, 66 |
| 13 | 60 |
| 14 | 61 |
| 15 | 91 |
| 17 | 86 |
| 18 | 49, 64 |
| 19 | 82, 87, 96 |
| 20 | 73, 90 |

## Workflow

Process one surah at a time in sequential batches of up to five aayaat. Verify each batch before
continuing. Keep one manuscript file per surah unless the 1,000-line limit requires a sequential
split at a complete entry boundary.

## Current Progress

- Project initialized.
- Surah 103, Al-'Asr, completed in `manuscript/01-surah-al-asr/01-surah-al-asr-english-01.md`.
- Surah 103 has one complete tafseer row (`tafseerId=54481`) and two standalone
  `tafseerId=null` entries for Ayat 103:2–3.
- The manuscript contains 81 lines; Arabic, metadata, source order, English Quran translations,
  and complete tafseer coverage were verified.
- Quran translations use QuranDB English Kanz-ul-Iman (`language_code='en'`, `trans_type='3'`).
- Surah 108, Al-Kawthar, completed in `manuscript/02-surah-al-kawthar/01-surah-al-kawthar-english-01.md`.
- Surah 108 has one complete tafseer row (`tafseerId=54491`) and two standalone
  `tafseerId=null` entries for Ayat 108:2–3.
- The manuscript contains 86 lines; Arabic, QuranDB English translations, metadata, source order,
  and complete tafseer coverage were verified.
- The next four-batch session covered 16 complete aayaat: An-Nasr 110:1–3, Al-Kafirun 106:1–4,
  Al-Ikhlas 112:1–4, and Al-Qadr 97:1–5. The four surahs were processed sequentially through
  subagents and independently verified. Missing tafseer entries were preserved as standalone
  translation-only records: 110:2–3, 106:2–4, 112:2–4, and 97:3 and 97:5. The manuscripts
  contain 50, 70, 42, and 96 lines respectively. Arabic, QuranDB English Kanz-ul-Iman
  translations, metadata, ordering, and source completeness were verified.
- Next surah: 105, Al-Fil, 5 aayaat.
- The next four-batch session covered 21 complete aayaat: Al-Fil 105:1–5, Al-Lahab 111:1–5,
  Al-Falaq 113:1–5, and Al-Kafirun 109:1–6. The four surahs were processed sequentially through
  subagents and independently verified. Missing tafseer entries were preserved as standalone
  translation-only records: 105:2–5, 111:3 and 111:5, 113:2–5, and 109:2–6. The manuscripts
  contain 52, 60, 58, and 78 lines respectively. Arabic, QuranDB English Kanz-ul-Iman
  translations, metadata, ordering, and source completeness were verified.
- Next surah: 114, An-Naas, 6 aayaat.
- The completed 20-aayat session covered three intact surah batches: An-Naas 114:1–6,
  Al-Fatihah 1:1–7, and Al-Maun 107:1–7. Missing tafseer entries were preserved as
  standalone translation-only records: An-Naas 114:2–6, Al-Fatihah 1:7, and Al-Maun
  107:5–6. The manuscripts contain 78, 257, and 169 lines respectively. A cross-surah
  verification against QuranDB confirmed Arabic, English Kanz-ul-Iman translations,
  metadata, ordering, missing-tafseer handling, script hygiene, and line limits.
- The next eligible surah, determined from the database's sorted eligible list, was Surah
  94, Alam Nashrah, 8 aayaat (not Ad-Duha, which is Surah 93).
- The current session completed Surah 94, Alam Nashrah, 8 aayaat, in
  `manuscript/14-surah-alam-nashrah/01-surah-alam-nashrah-english-01.md`, with tafseer IDs
  54435, 54436, null, and 54437–54441. Independent QuranDB verification confirmed exact
  Arabic, English Kanz-ul-Iman translations, metadata, ordering, missing-tafseer handling,
  script hygiene, and the 256-line limit. Arabic quotations such as `اُمَّتِیْ` are rendered
  in English as “My Ummah” in the surrounding translation.
- The current session also completed Surah 95, At-Tin, 8 aayaat, in
  `manuscript/15-surah-at-tin/01-surah-at-tin-english-01.md`, with tafseer IDs
  54442, null, null, and 54443–54446, null. Independent QuranDB verification confirmed
  exact Arabic, English Kanz-ul-Iman translations, metadata, ordering, missing-tafseer
  handling, script hygiene, and the 143-line limit.
- Surah 98, Al-Bayyinah, was completed in
  `manuscript/16-surah-al-bayyinah/01-surah-al-bayyinah-english-01.md`. It contains 143 lines,
  with tafseer IDs 54459, 54460, null, and 54461–54465; Ayat 98:3 is a standalone
  translation-only entry because it has no Sirat-ul-Jinan tafseer row. Independent QuranDB
  verification confirmed exact Arabic, English Kanz-ul-Iman translations, metadata, ordering,
  missing-tafseer handling, script hygiene, and the line limit.
- Surah 99, Az-Zilzal, was completed in
  `manuscript/17-surah-az-zilzal/01-surah-az-zilzal-english-01.md`. It contains 125 lines,
  with tafseer IDs 54466, 54467, null, 54468, null, 54469, 54470, null; Ayat 99:3, 99:5,
  and 99:8 are standalone translation-only entries because they have no Sirat-ul-Jinan
  tafseer rows. Independent QuranDB verification confirmed exact Arabic, English Kanz-ul-Iman
  translations, metadata, ordering, missing-tafseer handling, script hygiene, and the line limit.
- Next eligible surah, determined from the database's sorted eligible list: 102, At-Takasur,
  8 aayaat.
- Surah 102, At-Takathur, was completed in
  `manuscript/18-surah-at-takathur/01-surah-at-takathur-english-01.md`. It contains 139 lines,
  with tafseer IDs 54479, null, and 54480 followed by null entries; Ayat 102:2 and 102:4–8 are
  standalone translation-only entries because they have no Sirat-ul-Jinan tafseer rows.
  Independent QuranDB verification confirmed exact Arabic, English Kanz-ul-Iman translations,
  metadata, ordering, missing-tafseer handling, script hygiene, and the line limit.
- Surah 104, Al-Humazah, was completed in
  `manuscript/19-surah-al-humazah/01-surah-al-humazah-english-01.md`. It contains 114 lines,
  with tafseer IDs 54482–54484 followed by null entries; Ayat 104:4–9 are standalone
  translation-only entries because they have no Sirat-ul-Jinan tafseer rows. Independent QuranDB
  verification confirmed exact Arabic, English Kanz-ul-Iman translations, metadata, ordering,
  missing-tafseer handling, script hygiene, and the line limit.
- Next eligible surah, determined from the database's sorted eligible list: 62, Al-Jumu'ah,
  11 aayaat.
- Surah 62, Al-Jumu'ah, was completed in
  `manuscript/20-surah-al-jumuah/01-surah-al-jumuah-english-01.md`. It contains 264 lines and
  all 11 aayaat. Database verification confirmed the exact Arabic, English Kanz-ul-Iman
  translations (`language_code='en'`, `trans_type='3'`), metadata, ordering, and tafseer
  coverage: tafseer IDs 54027–54036 cover 62:1–3 and 62:5–11, while 62:4 has no
  Sirat-ul-Jinan tafseer row and is preserved as a standalone `tafseerId=null` translation-only
  entry. Final review against the extracted source confirmed complete coverage and resolved the
  corrections to exact Arabic `حَاضِرًاؕ` in the preserved quotation and `Sayyiduna Abu Darda`.
- Next eligible surah, determined from the database's sorted eligible list: 63, Al-Munafiqun,
  11 aayaat.
- Surah 63, Al-Munafiqun, was completed in
  `manuscript/21-surah-al-munafiqun/01-surah-al-munafiqun-english-01.md`. It contains 206 lines
  and all 11 aayaat. Ayat 63:3 has no Sirat-ul-Jinan tafseer row and is preserved as a standalone
  `tafseerId=null` translation-only entry. Source-completeness review confirmed that all database
  aayaat and available tafseer content are present in source order. QuranDB verification confirmed
  exact Arabic, English Kanz-ul-Iman translations (`language_code='en'`, `trans_type='3'`), metadata,
  ordering, missing-tafseer handling, script hygiene, and the line limit.
- Next eligible surah, determined from the database's sorted eligible list: 93, Ad Duha,
  11 aayaat.
- Surah 93, Ad-Duha, was completed in
  `manuscript/22-surah-ad-duha/01-surah-ad-duha-english-01.md`. It contains 310 lines and
  all 11 aayaat. Ayat 93:2 has no Sirat-ul-Jinan tafseer row and is preserved as a standalone
  `tafseerId=null` translation-only entry. Source-completeness review confirmed that all
  database aayaat and available tafseer content are present in source order. QuranDB
  verification confirmed exact Arabic, English Kanz-ul-Iman translations
  (`language_code='en'`, `trans_type='3'`), metadata, ordering, missing-tafseer handling,
  script hygiene, and the line limit. Poetry review confirmed that the English renderings
  preserve the source poems' line structure, devotional tone, and poetic form.
- Next eligible surah, determined from the database's sorted eligible list: 100, Al-Adiyat,
  11 aayaat.
- Surah 100, Al-Adiyat, was completed in
  `manuscript/23-surah-al-adiyat/01-surah-al-adiyat-english-01.md`. It contains 150 lines and
  all 11 aayaat. Tafseer IDs 54471–54474 cover 100:1, 100:3, 100:6, and 100:8, while 100:2,
  100:4, 100:5, 100:7, and 100:9–11 have no Sirat-ul-Jinan tafseer rows and are preserved as
  standalone `tafseerId=null` translation-only entries. Source-completeness review confirmed that
  all database aayaat and available tafseer content are present in source order. QuranDB
  verification confirmed exact Arabic, English Kanz-ul-Iman translations (`language_code='en'`,
  `trans_type='3'`), metadata, ordering, missing-tafseer handling, script hygiene, and the line
  limit.
- Next eligible surah, determined from the database's sorted eligible list: 101, Al Qariah,
  11 aayaat.
- Four-surah session workflow approved: process four consecutive eligible surahs with one
  translation subagent per surah, followed by one independent review subagent per surah. Keep
  source extraction, manuscript files, and reviews separate by surah; update this plan only
  after the complete session passes cross-session verification.
- Surah 101, Al-Qariah, was completed in
  `manuscript/24-surah-al-qariah/01-surah-al-qariah-english-01.md`. It contains 131 lines and
  all 11 aayaat. Tafseer IDs 54475–54478 cover 101:1, 101:4–6, while 101:2–3 and 101:7–11
  are preserved as standalone `tafseerId=null` translation-only entries. Source and database
  reviews passed after correcting the preserved Arabic quotation spacing and a minor spacing
  issue in the Quran translation.
- Surah 65, At-Talaq, was completed in
  `manuscript/25-surah-at-talaq/01-surah-at-talaq-english-01.md`. It contains 251 lines and
  all 12 aayaat. Tafseer IDs 54063–54071 cover the available tafseer rows; 65:7, 65:9, and
  65:11 are preserved as standalone `tafseerId=null` translation-only entries. Source and
  database reviews confirmed complete coverage, exact QuranDB text, metadata, and adab.
- Surah 66, At-Tahrim, was completed in
  `manuscript/26-surah-at-tahrim/01-surah-at-tahrim-english-01.md`. It contains 249 lines and
  all 12 aayaat. Tafseer IDs 54072–54083 cover every aayat. Review found and corrected one
  omitted source clause in the explanation of 66:8 and the spelling of Sayyidatuna Hafsah.
- Surah 60, Al-Mumtahanah, was completed in
  `manuscript/27-surah-al-mumtahanah/01-surah-al-mumtahanah-english-01.md`. It contains 285
  lines and all 13 aayaat. Tafseer IDs 54006–54016 cover the available tafseer rows; 60:5 and
  60:9 are preserved as standalone `tafseerId=null` translation-only entries. Review found and
  corrected one QuranDB-prescribed spacing difference in the 60:8 translation.
- The four-surah session passed source-completeness, QuranDB, metadata, script-hygiene,
  Prophet-adab, line-limit, and `git diff --check` verification. No poetry occurred in these
  four source batches.
- Next eligible surah, determined from the database's sorted eligible list: 61, As-Saff,
  14 aayaat.
- The next four-surah session completed Surah 61, As-Saff, Surah 91, Ash-Shams, Surah 86,
  At-Tariq, and Surah 49, Al-Hujurat. As-Saff is complete in
  `manuscript/28-surah-as-saff/01-surah-as-saff-english-01.md` (221 lines), with all 14
  aayaat; tafseer IDs 54017–54026 are covered and 61:2–3, 61:11–12 are standalone
  `tafseerId=null` entries. Ash-Shams is complete in
  `manuscript/29-surah-ash-shams/01-surah-ash-shams-english-01.md` (179 lines), with all
  15 aayaat and tafseer IDs 54412–54417. At-Tariq is complete in
  `manuscript/30-surah-at-tariq/01-surah-at-tariq-english-01.md` (202 lines), with all 17
  aayaat and tafseer IDs 54356–54361. Al-Hujurat is complete across
  `manuscript/31-surah-al-hujurat/01-surah-al-hujurat-english-01.md` through
  `05-surah-al-hujurat-english-05.md`, with all 18 aayaat, tafseer IDs 53684–53700, and
  49:8 as a standalone `tafseerId=null` entry. Independent reviews confirmed complete
  source coverage, exact QuranDB Arabic and English Kanz-ul-Iman translations, metadata,
  ordering, missing-tafseer handling, Prophet adab, script hygiene, and line limits.
  The review corrected the omitted 49:2 entry, the 49:10 Arabic mismatch, three QuranDB
  quotation mismatches in the final Al-Hujurat batch, and the stored Arabic line break for
  As-Saff 61:9.
- Next eligible surah, determined from the database's sorted eligible list: 82, Al-Infitar,
  19 aayaat.
- Workflow rule updated: each surah's complete tafseer and all aayat entries must be kept in one
  manuscript file, with no line-count limit. Batch boundaries must never split a surah across
  files. The next production task is Surah 82, Al-Infitar, in a single manuscript file.
- Surah 82, Al-Infitar, was completed in
  `manuscript/32-surah-al-infitar/01-surah-al-infitar-english-01.md` (232 lines), with all 19
  aayaat in one file. Tafseer IDs 54325–54328 are covered; all other aayaat are preserved as
  standalone `tafseerId=null` translation-only entries. Independent review confirmed complete
  source coverage, exact QuranDB Arabic and English Kanz-ul-Iman translations, metadata,
  ordering, missing-tafseer handling, Prophet adab, and script hygiene.
- Next eligible surah, determined from the database's sorted eligible list: 87, Al-A'la,
  19 aayaat.
- Surah 87, Al-A'la, was completed in
  `manuscript/33-surah-al-ala/01-surah-al-ala-english-01.md` (399 lines), with all 19 aayaat
  in one file. Tafseer IDs 54362–54373 are covered; 87:5, 87:11–13, and 87:17–19 are
  preserved as standalone `tafseerId=null` translation-only entries. Independent review
  confirmed complete source coverage, exact QuranDB Arabic and English Kanz-ul-Iman
  translations, metadata, ordering, missing-tafseer handling, Prophet adab, and script
  hygiene.
- Next eligible surah, determined from the database's sorted eligible list: 96, Al-'Alaq,
  19 aayaat.
- Surah 96, Al-'Alaq, was completed in
  `manuscript/34-surah-al-alaq/01-surah-al-alaq-english-01.md`, with all 19 aayaat in one
  file. Tafseer IDs 54447–54455 cover aayaat 1, 3–4, 6, 9, 11, 13, 17, and 19; aayaat
  2, 5, 7–8, 10, 12, 14–16, and 18 are preserved as standalone `tafseerId=null`
  translation-only entries. Independent review confirmed complete source coverage, exact
  QuranDB Arabic and English Kanz-ul-Iman translations, metadata, ordering,
  missing-tafseer handling, Prophet adab, and script hygiene.
- Next eligible surah, determined from the database's sorted eligible list: 73, Al-Muzzammil,
  20 aayaat.
- Surah 73, Al-Muzzammil, was completed in
  `manuscript/35-surah-al-muzzammil/01-surah-al-muzzammil-english-01.md`. Tafseer IDs
  54211–54221 are covered; 73:2–4, 73:7, 73:13–14, 73:16, and 73:18–19 are preserved as
  standalone `tafseerId=null` translation-only entries. Independent review removed an
  embedded Word-export block, corrected honorifics, and confirmed all 20 aayaat, QuranDB
  text, metadata, source coverage, Prophet adab, and script hygiene. A subsequent
  standard-English audit replaced non-standard wording such as “chador,” “Sayyid al-Mursaleen,”
  and “Hafiz” in the English prose while preserving Arabic quotations.
- Surah 90, Al-Balad, was completed in
  `manuscript/36-surah-al-balad/01-surah-al-balad-english-01.md` (201 lines), with all 20
  aayaat in one file. Tafseer IDs 54405–54411 are covered; 90:2, 90:4, 90:6–7, 90:9–10,
  90:12–16, 90:18, and 90:20 are preserved as standalone `tafseerId=null` translation-only
  entries. Independent review restored an omitted closing supplication and corrected
  malformed mixed-script wording in Ayat 17; all QuranDB, metadata, ordering, source
  coverage, Prophet-adab, and script-hygiene checks passed.
- All surahs in the current eligibility plan (up to 20 aayaat) are now complete.
- Surah 96, Al-'Alaq, was completed in
  `manuscript/34-surah-al-alaq/01-surah-al-alaq-english-01.md` (220 lines), with all 19
  aayaat in one file. Tafseer IDs 54447–54455 cover 96:1, 96:3–4, 96:6, 96:9, 96:11,
  96:13, 96:17, and 96:19. Aayaat 96:2, 96:5, 96:7–8, 96:10, 96:12, 96:14–16, and
  96:18 have no Sirat-ul-Jinan tafseer rows and are preserved as standalone
  `tafseerId=null` translation-only entries. QuranDB verification confirmed exact Arabic,
  English Kanz-ul-Iman translations, metadata, ordering, missing-tafseer handling, script
  hygiene, Prophet adab, and `git diff --check`.
