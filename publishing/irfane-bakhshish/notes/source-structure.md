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

Each page contains typed blocks:

- `kalam-heading`
- `verse`
- `glossary`
- `commentary`

The source order, kalam order, page order, and block order must be preserved.
Source PDF page metadata is retained in the source JSON and project notes, but
is not included in the formatted manuscript.
