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
