#!/usr/bin/env python3
"""Export the Sharahe Kalaame Raza Roman Urdu SQLite records to JSON."""

import argparse
import json
import sqlite3
from pathlib import Path


BOOK_SLUG = "sharahe-kalaame-raza-roman-urdu"
DEFAULT_DB = Path(r"D:\Projects\kalam-e-raza\assets\sharahe-kalaame-raza-roman-urdu.db")
OUTPUT_DIR = Path(__file__).resolve().parents[1] / "source" / "roman-urdu"


def write_json(path: Path, value: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def write_section(path: Path, source_book_slug: str, section: dict, toc: dict | None, blocks: list[dict]) -> None:
    """Keep section JSON reviewable while limiting lines for large block arrays."""
    path.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "{",
        f'  "sourceBookSlug": {json.dumps(source_book_slug, ensure_ascii=False)},',
        f'  "section": {json.dumps(section, ensure_ascii=False, indent=2).replace(chr(10), chr(10) + "  ")},',
        f'  "toc": {json.dumps(toc, ensure_ascii=False, indent=2).replace(chr(10), chr(10) + "  ")},',
        '  "blocks": [',
    ]
    lines.extend(
        "    " + json.dumps(block, ensure_ascii=False, separators=(",", ":"))
        + ("," if index < len(blocks) - 1 else "")
        for index, block in enumerate(blocks)
    )
    lines.extend(["  ]", "}"])
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--database", type=Path, default=DEFAULT_DB)
    parser.add_argument("--output", type=Path, default=OUTPUT_DIR)
    args = parser.parse_args()

    connection = sqlite3.connect(f"file:{args.database.as_posix()}?mode=ro", uri=True)
    connection.row_factory = sqlite3.Row
    book = connection.execute("SELECT * FROM book WHERE slug = ?", (BOOK_SLUG,)).fetchone()
    if book is None:
        raise SystemExit(f"Source book not found: {BOOK_SLUG}")

    sections = connection.execute(
        "SELECT * FROM section WHERE book_id = ? ORDER BY section_no, id", (book["id"],)
    ).fetchall()
    manifest_sections = []
    for section in sections:
        toc = connection.execute(
            "SELECT * FROM toc WHERE book_id = ? AND section_no = ? ORDER BY id LIMIT 1",
            (book["id"], section["section_no"]),
        ).fetchone()
        blocks = connection.execute(
            "SELECT * FROM block WHERE section_id = ? ORDER BY sequence_no, id",
            (section["id"],),
        ).fetchall()
        filename = f"section-{section['section_no']:02d}.json"
        write_section(
            args.output / filename,
            BOOK_SLUG,
            dict(section),
            dict(toc) if toc else None,
            [dict(block) for block in blocks],
        )
        manifest_sections.append(
            {
                "sectionNo": section["section_no"],
                "sectionId": section["id"],
                "title": section["title"],
                "startPrintedPage": section["start_printed_page"],
                "endPrintedPage": section["end_printed_page"],
                "blockCount": len(blocks),
                "file": filename,
            }
        )

    write_json(
        args.output / "manifest.json",
        {
            "sourceDatabase": str(args.database),
            "sourceBook": dict(book),
            "sectionCount": len(sections),
            "sections": manifest_sections,
        },
    )
    connection.close()
    print(f"Exported {len(sections)} sections to {args.output}")


if __name__ == "__main__":
    main()
