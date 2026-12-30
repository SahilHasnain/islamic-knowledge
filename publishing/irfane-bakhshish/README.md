# عرفان بخشش — Irfane Bakhshish

This project prepares a clean, formatted Markdown edition of the OCR source in
`content/books/irfane-bakhshish/`.

Markdown is the canonical editorial source. JSON export will be generated later
by a dedicated export script and must not be edited manually.

## Manuscript

The manuscript uses exactly one Markdown file per complete kalam:

`manuscript/kalam-001.md`

Each kalam section must have its own corresponding file:
`kalam-001.json` → `manuscript/kalam-001.md`.

Normally, one source kalam maps to one file. If one OCR source JSON contains
two or more kalams, every kalam must be written in a separate Markdown file
using an order-preserving numeric suffix, such as `kalam-005.md` and
`kalam-005-2.md`. Never combine kalams from one JSON file in one manuscript
file.

## Source

The source contains 38 kalams, covering PDF pages 106–566. Each kalam is stored
in its own source JSON file under `content/books/irfane-bakhshish/`.
