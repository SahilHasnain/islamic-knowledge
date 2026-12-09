# Irfane Bakhshish — kalam-wise Urdu source JSON

The repository's structured source is `content/books/irfane-bakhshish.json`. It provides book metadata, a kalam catalog in detected source order, and references to one detailed JSON record per detected kalam under `content/books/irfane-bakhshish/`. Front matter through PDF page 105 and bibliography/back matter on pages 567–574 are excluded from kalam records; kalam content runs from PDF page 106 through 566. This avoids treating the table of contents or bibliography as commentary.

Each `kalam-NNN.json` contains one complete kalam record. It preserves the detected heading, OCR-derived first-verse title, PDF page range, and page-level blocks classified as `verse`, `glossary`, or `commentary`. Every block retains its source PDF page, so it can be loaded into relational tables without guessing page attribution. The catalog's `dataFile` links to the detailed record.

## Regenerate

The resumable raw OCR chunks remain in the separate UTRNet repository, not in this repository. From the repository root, run:

```powershell
python publishing/irfane-bakhshish-ocr/build_json.py --source-dir D:\Projects\utrnet-urdu-ocr\output\irfane-bakhshish-utrnet\text-chunks
```

## Database-friendly shape

The JSON can map directly to `kalams(kalamOrder, type, detectedHeading, title_urdu, startPdfPage, endPdfPage)`, `pages(kalamOrder, pageOccurrence, pdfPage)`, and `blocks(kalamOrder, pageOccurrence, blockOrder, type, text)`. A PDF page can occur in adjacent kalams when a kalam boundary falls mid-page, so retain the kalam/page occurrence key.

Kalam boundaries and headings are detected from OCR; the preface mentions 40 kalams, while only 38 headings were detected in the commentary pages. The source order and page attribution are retained, but verify for missed or merged headings, and check heading text and titles against the PDF before publication.
