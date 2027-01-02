# Sirat-ul-Jinan Standard English Review Notes

This file records issues and required checks for the final project-wide review. Add notes here
during production instead of losing them in individual session messages.

## Review Queue

### 1. Surah Al-Muzzammil (73)

**Manuscript:** `manuscript/35-surah-al-muzzammil/01-surah-al-muzzammil-english-01.md`

**Required final review:**

- Compare the complete manuscript with `source/al-muzzammil-73-1-20.md` and `db/qurandb.db`.
- Check every Quranic quotation embedded in tafseer prose and restore exact Arabic from the
  source/database; no Quranic phrase may remain romanized or English-only.
- Verify Arabic honorifics for the Noble Prophet ﷺ, all Prophets, Companions, Ahl al-Bayt,
  saints, and scholars, including masculine, feminine, dual, and plural forms.
- Review the recent replacements of non-standard wording such as “chador,” “Sayyid al-Mursaleen,”
  “Hafiz,” and other machine-translated honorific expressions for natural standard English.
- Check the correction of “Allah the Exalted is disbelieving” to “Allah Almighty says.”
- Verify the Arabic letter `كَ` in the explanation concerning `لَّكَ`.
- Recheck all 20 aayaat, metadata, tafseer/null IDs, English Kanz-ul-Iman translations,
  quotations, citations, source coverage, and `git diff --check`.

**Status:** Pending final project review.

### 2. Surah Al-Balad (90)

**Manuscript:** `manuscript/36-surah-al-balad/01-surah-al-balad-english-01.md`

**Review findings and corrections:**

- Replaced the malformed machine-translated tafseer prose for all tafseer-bearing
  aayaat (1, 3, 5, 8, 11, 17 and 19) with complete, readable English while
  retaining the source's explanations, hadith reports, devotional tone, and
  citations.
- Restored all embedded Quranic quotations in exact Arabic, including the
  quotations from Aal-e-Imran, Al-Baqarah, Al-Tawbah, and the quoted phrases
  from Surah Al-Balad. No Quranic phrase is left as Roman Urdu, transliteration,
  or an English-only substitute.
- Preserved Arabic honorifics for the Noble Prophet ﷺ, Prophets, Companions,
  and scholars, including the dual Companion form `رَضِیَ اللّٰہُ تَعَالٰی
  عَنْہُمَا` and the Prophetic and scholarly Arabic honorific forms.
- Restored omitted source material: Makkah and Madinah virtues, the Imam Ahmad
  Raza Khan poetry passages in transliteration, all cited hadith reports, the
  tongue-protection section, the slave/orphan/poor sections, and the faith
  qualification and final warning.
- Verified all 20 aayaat against `db/qurandb.db`: exact Arabic, exact English
  Kanz-ul-Iman translations (`language_code=en`, `trans_type=3`), identifiers,
  and tafseer/null metadata. Tafseer IDs are 54405–54411 on aayaat 1, 3, 5,
  8, 11, 17 and 19; all other entries explicitly use `tafseerId=null`.
- Ran targeted `git diff --check`; no whitespace errors found.

**Status:** PASS — Surah Al-Balad review complete.
