# Editorial Decisions

This file records decisions that affect the cleaning or formatting of the OCR
source.

## Initial decisions

1. The output language remains Urdu.
2. Markdown is the canonical manuscript format.
3. Exactly one complete kalam is maintained in one separate manuscript file.
   If one OCR source JSON contains two or more kalams, every kalam is written
   in a separate order-preserving suffixed file rather than combining them.
4. The source JSON files are read-only references.
5. A future export script will generate JSON from the Markdown manuscript.
6. Uncertain OCR readings must be recorded here rather than silently guessed.
7. Accidental OCR repetitions are removed when the same text has already
   appeared completely immediately before the repeated occurrence.

## Kalam 001

1. Clear spacing, punctuation, and line-break OCR errors were corrected while
   preserving the source sequence and meaning.
2. The source heading `تشریع` was formatted as `شرح`, consistent with the
   surrounding commentary headings.
3. Source OCR fragments that were clearly part of glossary definitions were
   reordered into readable glossary bullets.
4. Quranic and hadith quotations were formatted separately from the Urdu
   commentary. Their wording should receive a later source-text verification
   before export.
5. The source contains several damaged or uncertain Arabic citation strings.
   These were normalized only where the intended wording was clear; they remain
   candidates for verification against the printed edition.
6. The page 111 duplication was introduced during manuscript assembly; it was
   not a complete repeated block in the source OCR JSON. The later manuscript
   copy was removed.
7. Source PDF page headings and page metadata are omitted from the manuscript.
8. Arabic OCR is never treated as authoritative. Quranic quotations must be
   checked against `db/qurandb.db`; hadith and other Arabic quotations must be
   independently corrected rather than copied from the OCR without verification.

## Kalam 002

1. The title/source reading `مادی` was corrected to `ماوی`, consistent with
   the glossary meaning “ٹھکانا” and the verse context.
2. Standalone repeated OCR fragments such as `پرخاک`, duplicate `جس` and `اس`,
   and repeated glossary words were omitted.
3. Clear OCR spacing and word-recognition errors were corrected, including
   `تمفاہے` to `تمغہ ہے`, `مڈعیوں` to `مدعیوں`, and `ےورتبہ` to `کا رتبہ`.
4. The damaged Quranic citation on source page 129 was restored as
   `إِنَّا خَلَقْنَاهُمْ مِنْ طِينٍ لَازِبٍ` and should receive source-text
   verification before export.

## Kalam 003

1. Clear OCR fragments and spacing errors were corrected, including repeated
   fragments in verse lines and damaged glossary entries.
2. The first Quranic citation was restored as the ending of Surah al-Tawbah
   9:128 and must be checked against QuranDB before export.
3. The citation beginning `ولوانهم` was retained as the beginning of Surah
   al-Nisa 4:64 and should be completed or verified before export.
4. The citation `فلنوليينك قبلة ترضها` was corrected to the QuranDB wording
   `فَلَنُوَلِّيَنَّكَ قِبْلَةً تَرْضَاهَا` (al-Baqarah 2:144).
5. The Arabic phrases `لا تغسلها البحار` and `لا يقرب البوار` were corrected
   independently rather than copied from the OCR.

## Kalam 004

1. The first verse in the source heading was restored before the following
   verse block, and the separate type/number heading was omitted.
2. Repeated OCR fragments and broken glossary ordering were cleaned while
   retaining the complete verse and commentary sequence.
3. Quranic quotations were normalized to QuranDB wording, including
   `مَنْ يُطِعِ الرَّسُولَ فَقَدْ أَطَاعَ اللَّهَ`, the closing of Surah
   al-Ahzab 33:40, `وَالضُّحَىٰ وَاللَّيْلِ إِذَا سَجَىٰ`, and Surah al-Nisa
   4:64.
4. The hadith quotations concerning the Prophet's ﷺ light and the seal of
   prophethood were corrected independently from the OCR.
5. Several poetic readings remain candidates for review against a printed
   edition, especially the line containing `کم خوابی` and the
   Arabic/Persian phrases near the closing verses. The closing verse was
   corrected to `رضائے خستہ! جوشِ بحرِ عصیاں سے نہ گھبرانا` after comparison
   with a typed reference.

## Kalam 005

1. The source contains two connected sections; both were retained in the same
   kalam file.
2. Repeated OCR fragments such as the duplicate `نقد اپنا دام`, the repeated
   `مٹتے مٹتے نام`, and stray fragments in later multilingual verses were
   omitted.
3. Quranic quotations were normalized against QuranDB, including the verses
   about مقامِ محمود, جنات الفردوس, كل نفس ذائقة الموت, تبديل السيئات,
   استغفار المؤمنين, and إدراك الموت.
4. The multilingual section contains Urdu, Persian, Arabic, and Hindi
   expressions. Clear OCR spacing and word errors were corrected, but several
   mixed-language poetic readings remain candidates for comparison with a
   printed edition.
5. The Arabic quotation beginning `يا أكرم الخلق` was independently corrected
   rather than copied from the OCR.
6. The OCR file `kalam-005.json` contains two separate naat sections. They are
   now split into `manuscript/kalam-005.md` and
   `manuscript/kalam-005-2.md`.
7. The line `جگ راج کو تاج تورے سر سوہے تجھ کو شہِ دوسرا جانا` was checked
   against `content/books/urdu-kalams.json`; the OCR readings `لج` and the
   missing `تجھ` were corrected.
8. All 15 verse blocks in `kalam-005-2.md` were cross-checked against
   `content/books/urdu-kalams.json`. The corrections included `علا`,
   `ہوش ربا`, `نیّا`, `لرجے`, `کر نہ پرت`, `مرا`, and `فزد`.
9. The available `urdu-kalams.json` entry for the first section contains six
   complete verse blocks and they were also checked against
   `manuscript/kalam-005.md`; no substantive verse correction was required.

## Kalam 006

1. Clear OCR spacing, repeated fragments, and glossary ordering were corrected
   while preserving the complete verse and commentary sequence.
2. The Quranic quotation `لَأَمْلَأَنَّ جَهَنَّمَ مِنَ الْجِنَّةِ وَالنَّاسِ
   أَجْمَعِينَ` was restored independently from the damaged OCR.
3. The hadith and Arabic citation concerning the excellence of the burial place
   was normalized independently and remains a candidate for verification against
   the printed source.

## Kalam 007

1. The kalam contains the Ramadan/قیامت section followed by the
   `معروضہ بعدِ واپسیِ زیارتِ مطہرہ` section; both are retained in this one
   manuscript file because they belong to the same source kalam.
2. Clear OCR spacing, repeated fragments, and glossary ordering were corrected
   while preserving every verse and commentary sequence.
3. The source's malformed Quranic and Arabic citation fragments were not copied
   as authoritative text. The final manuscript retains only normalized Arabic
   where the intended quotation was clear; uncertain literary Arabic remains
   subject to printed-edition verification.
4. The two kalams contained in `kalam-007.json` were split into
   `manuscript/kalam-007.md` and `manuscript/kalam-007-2.md`.

## Kalam 008

1. `kalam-008.json` contains one kalam, so all content remains in
   `manuscript/kalam-008.md`.
2. Clear OCR spacing, duplicated fragments, and glossary ordering were
   corrected while preserving the complete verse and commentary sequence.
3. Quranic and Arabic citation fragments were independently normalized where
   the intended wording was clear; uncertain citations remain candidates for
   verification against authoritative editions.

## Kalam 009

1. `kalam-009.json` contains one kalam, so all content remains in
   `manuscript/kalam-009.md`.
2. Clear OCR spacing and word errors were corrected, including `ذیشان`,
   `قلمدان`, `پرارمان`, `لِلّٰہِ الحمد`, and the repeated/merged fragments in
   the final verses.
3. The source's doctrinal wording and commentary were preserved without
   summarizing or weakening the author's claims.

## Kalam 010

1. `kalam-010.json` contains one kalam, so all content remains in
   `manuscript/kalam-010.md`.
2. Clear OCR spacing, merged words, and repeated glossary fragments were
   corrected while preserving the complete sequence.
3. The first title and several highly damaged poetic readings were normalized
   from their immediate verse context; these remain candidates for comparison
   against a printed edition.
4. The source contains devotional and literary claims about Arabic, Persian,
   and Quranic figures. Their wording and sequence were preserved rather than
   summarized.

## Kalam 011

1. `kalam-011.json` contains one kalam, so all content remains in
   `manuscript/kalam-011.md`.
2. Commentary embedded inside verse blocks was separated into the appropriate
   verse, glossary, and شرح sections.
3. Clear OCR spacing, character, and repeated-fragment errors were corrected.
   The highly damaged verse readings remain candidates for comparison against a
   printed edition.

## Kalam 012

1. `kalam-012.json` contains one kalam, so all content remains in
   `manuscript/kalam-012.md`.
2. OCR-merged glossary and commentary fragments were separated and formatted
   under their relevant verses.
3. Clear spacing and character errors were corrected while preserving the
   devotional claims and sequence of the source.

## Kalam 013

1. `kalam-013.json` contains one kalam, so all content remains in
   `manuscript/kalam-013.md`.
2. OCR spacing, merged words, duplicated fragments, and obvious character
   errors were corrected while preserving the complete verse, glossary, and
   commentary sequence.
3. The readings of the third, fifth, sixth, and final verses were substantially
   damaged in OCR. They were normalized from the immediate commentary and
   grammatical context; these readings should be compared with a printed
   edition before final publication.
4. The source's explanation of صنعتِ لف و نشرِ مرتب was retained in full and
   formatted as a separate commentary paragraph.
