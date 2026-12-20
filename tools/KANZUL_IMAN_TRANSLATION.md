# Kanz-ul-Iman translation source tool

## Manual editor

Open `tools/kanzul-iman-translation-editor.html` directly in a browser. Export
the desired source batch first, then use **Open source JSON**. The editor has:

- a read-only Urdu source and Quranic Arabic pane;
- a large translation pane for **Roman Urdu** and **Hindi** (fixed languages);
- **JSON mode** for bulk copy-paste: apply one ayat JSON or paste an array/object for many ayat at once;
- search, ayat navigation, and per-language progress tracking;
- browser autosave and resumable drafts (saved text is marked done automatically);
- schema-preserving JSON export and Markdown export (selected language);
- keyboard shortcuts: `Ctrl/⌘+S` and `Alt+←/→`.

JSON paste format examples:

```json
[
  {"translationId": 1, "ayatId": 1, "Roman Urdu": "...", "Hindi": "..."},
  {"translationId": 2, "ayatId": 2, "Roman Urdu": "...", "Hindi": "..."}
]
```

`kanzul_iman_translation.py` extracts the Quran text and a selected Kanz-ul-Iman
translation from `db/qurandb.db`. The JSON export preserves the original
SQLite column names and values in `sourceTables`; it does not normalize or
rewrite Arabic or translation text.

The database contains two commonly used Kanz-ul-Iman sources:

- `--trans-type 3` — English Kanz-ul-Iman (the default)
- `--trans-type 1` — Urdu Kanz ul Iman (Hind)

## Export JSON

```powershell
python tools/kanzul_iman_translation.py `
  --trans-type 3 --surah 1 `
  --out tools/output/kanzul-iman-al-fatihah.json
```

Use `--ayat-start`, `--ayat-end`, and `--limit` to make a smaller batch.

## Export Markdown

```powershell
python tools/kanzul_iman_translation.py `
  --surah 1 --format markdown `
  --out tools/output/kanzul-iman-al-fatihah.md
```

## Re-export from JSON

The JSON is self-contained and can be used without opening the database:

```powershell
python tools/kanzul_iman_translation.py `
  --from-json tools/output/kanzul-iman-al-fatihah.json `
  --format markdown --out tools/output/kanzul-iman-al-fatihah.md
```

`sourceTables.translation` contains the exact rows from SQLite's
`translation` table. `sourceTables.aayaat`, `sourceTables.surah`, and
`sourceTables.translation_type` contain the exact related rows and their
original column lists, so every exported translation remains traceable to its
database record.
