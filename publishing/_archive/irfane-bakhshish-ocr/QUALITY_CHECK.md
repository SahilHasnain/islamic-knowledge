# Quality and structure check

- PDF pages 1–105 contain cover, contents, and prefatory matter, and pages 567–574 contain bibliography/back matter; both ranges are excluded from kalam entries. The final kalam ends on PDF page 566.
- The JSON catalog records 38 OCR-detected kalam groups from the commentary pages. The book's preface states that 40 kalams are included, so two headings may have been missed or merged; verify this against the PDF.
- Each detailed kalam record includes source PDF page numbers and typed content blocks. A kalam boundary may occur mid-page, so the same PDF page can be referenced by two adjacent records.
- A conservative cleanup pass removes verse-heading labels, high-confidence adjacent OCR repeats, and short OCR fragments duplicated within adjacent text. The latest builder run removed 1,070 such lines/fragments; review against page images remains necessary because OCR cleanup is not equivalent to proofreading.
- The Urdu explanation for kalam 3 was checked against rendered PDF pages 135 and 137. The page-137 repeated commentary fragment was confirmed as an OCR artifact; pages 567–574 were identified as bibliography/back matter, not part of the final kalam.
- Remaining OCR errors, line breaks, and heading uncertainty mean the output is not yet proofread against the full PDF. Source PDF remains authoritative for exact wording, especially in poetry, names, quotations, and glossary entries.
- Source PDF is authoritative for exact wording. Check poetry, names, quotations, and any OCR-detected title before publishing.
