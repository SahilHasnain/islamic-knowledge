# Sharahe Kalaame Raza — Standard English

This project will contain a Standard English translation of the explanatory text in *Sharahe Kalaame Raza* and the supplied English kalam text as a separate source. The source of truth for the Roman Urdu sharah is the SQLite book identified by slug `sharahe-kalaame-raza-roman-urdu` in `D:\Projects\kalam-e-raza\assets\sharahe-kalaame-raza-roman-urdu.db`.

## Project contents

- `source/roman-urdu/`: faithful, ordered JSON exports from the SQLite source, split by complete section for review and the repository's file-size limit.
- `source/english-kalam/`: reserved for the matching English kalam JSON from the source project. Do not substitute another translation or generate this source.
- `manuscript/`: English translations, retaining section and printed-page traceability.
- `notes/`: translation rules, glossary, editorial decisions, plan, and batch tracking.

The poems and the prose explanations have different treatments: the supplied English kalam text is preserved as the poem source; the Roman Urdu explanations and glossary prose are translated into Standard English. No translation should begin until the English kalam source has been verified and copied into `source/english-kalam/`.
