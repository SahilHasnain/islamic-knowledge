# Source Structure

The source directory is:

`content/books/irfane-bakhshish/`

It contains 38 JSON files, one for each kalam:

```text
kalam-001.json
kalam-002.json
...
kalam-038.json
```

Each source file contains one kalam with:

- `kalamOrder`
- `type`
- `detectedHeading`
- `title_urdu`
- `startPdfPage`
- `endPdfPage`
- `pages`

Each source kalam normally maps to one manuscript file with the same numeric
order, for example `kalam-005.json` maps to `manuscript/kalam-005.md`. If one
OCR source JSON contains two or more kalams, write every kalam in a separate
file using an order-preserving suffix, such as `kalam-005-2.md`.

Each page contains typed blocks:

- `kalam-heading`
- `verse`
- `glossary`
- `commentary`

The source order, kalam order, page order, and block order must be preserved.
Source PDF page metadata is retained in the source JSON and project notes, but
is not included in the formatted manuscript.
