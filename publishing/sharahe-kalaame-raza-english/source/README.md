# Source files and traceability

## Roman Urdu source

`roman-urdu/manifest.json` records the source book metadata and lists the section exports. Each section JSON preserves its SQLite section identity, title, printed/PDF page bounds, matching table-of-contents record, and every block in `sequence_no` order, including block ID, type, page numbers, and exact text. The exporter filters by the book slug, since the same database also contains the separate Urdu book *Irfane Bakhshish*.

The source database is external to this repository. These exports are the checked-in, immutable translation snapshots; when an export needs refreshing, compare it against the same book and record the reason.

## English kalam source

`english-kalam/app-rendered-english-kalams.json` snapshots the English fields from the records actually imported by the app in `D:\Projects\kalam-e-raza\src\data\index.ts`. The app's English display logic is in `src/hooks/useKalamText.ts`: it reads `titleEn` and `versesEn`, with Roman Urdu/Urdu fallback when English text is absent. The underlying combined records are `src/data/merged/*.ts`; `scripts/merge_kalams.ts` documents how those records are assembled from language-specific data.

The JSON preserves the app record IDs, module paths, English poet names, titles, and verse objects. It is a generated snapshot rather than a verbatim copy of a JSON file (the app source is TypeScript). Use only the matching kalam record for each sharah section; do not mistake the app's Roman fallback for an English translation or infer English poem text from the sharah.
