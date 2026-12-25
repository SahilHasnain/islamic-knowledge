# Tadbir-e-Falah, Najat aur Islah

Dedicated editions of `تَدْبِيرُ فَلَاحٍ وَنَجَاتٍ وَإِصْلَاحٍ` from Fatawa Razaviyyah,
volume 15, beginning at printed page 142. The English export is titled
*The Remedy for Success, Salvation and Reform*.

- `english/`: standard faithful English translation
- `easy-roman-urdu/`: easy-language Roman Urdu adaptation
- `source/`: exact extracted source records from `db/fatawa_e_razvia.db`
- `layout/`: warm amber theme and export configuration
- `tools/export-editions.mjs`: export generator for both editions
- `exports/`: generated HTML, digital PDF, EPUB, and DOCX books

## Digital Exports

Generate both editions with:

```sh
npm run export:tadbir
```

Or generate one edition with `npm run export:tadbir:english` or
`npm run export:tadbir:easy-roman-urdu`.

Each edition produces HTML, one digital PDF (A5), EPUB, and DOCX, styled by
`layout/warm-amber.css` and configured in `layout/export-config.json`. Internal
traceability metadata (source record IDs, printed page ranges, lesson/issue
numbers, and hadith numbers) stays in the manuscripts for verification but is
excluded from the exported books.
