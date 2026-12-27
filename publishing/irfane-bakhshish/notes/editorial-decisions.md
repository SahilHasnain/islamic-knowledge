# Editorial Decisions

This file records decisions that affect the cleaning or formatting of the OCR
source.

## Initial decisions

1. The output language remains Urdu.
2. Markdown is the canonical manuscript format.
3. Each complete kalam is maintained in one separate manuscript file.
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
