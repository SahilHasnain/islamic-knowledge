"""Normalize accidental hard wraps in prose book JSON.

PDF extractors commonly put a newline at the end of every visual line.  A
newline inside a paragraph is not a paragraph boundary, so prose blocks are
stored with spaces instead.  Blank lines, headings, lists, poetry, and
glossaries remain line-based.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any


PROSE_TYPES = {"content", "commentary", "explanation"}
PRESERVE_TYPES = {"poem", "verse", "kalam-heading", "heading", "glossary", "glossary_item"}
PROTECTED_NEWLINE = "\x00"


def normalize_prose_linebreaks(value: str) -> str:
    """Replace visual-line breaks within paragraphs with spaces."""
    value = value.replace("\r\n", "\n").replace("\r", "\n")
    value = re.sub(r"[ \t]*\n[ \t]*\n(?:[ \t]*\n)+", "\n\n", value)
    paragraphs = re.split(r"\n[ \t]*\n", value)
    normalized = []

    for paragraph in paragraphs:
        lines = [line.strip() for line in paragraph.split("\n") if line.strip()]
        if not lines:
            continue

        output = lines[0]
        for line in lines[1:]:
            # Keep explicit labels and list entries on their own line.
            if output.endswith(":") or line.startswith(("• ", "- ", "* ")):
                output += PROTECTED_NEWLINE + line
            else:
                output += " " + line
        normalized.append(output)

    return "\n\n".join(part.replace(PROTECTED_NEWLINE, "\n") for part in normalized).strip()


def normalize_book(value: Any, active_type: str | None = None) -> Any:
    if isinstance(value, dict):
        block_type = value.get("blockType") or value.get("type")
        next_type = block_type if isinstance(block_type, str) else active_type
        result = {}
        for key, child in value.items():
            if key == "text" and isinstance(child, str) and next_type in PROSE_TYPES:
                result[key] = normalize_prose_linebreaks(child)
            elif key == "paragraphs" and isinstance(child, list):
                result[key] = [
                    normalize_prose_linebreaks(item) if isinstance(item, str) else normalize_book(item, next_type)
                    for item in child
                ]
            elif next_type in PRESERVE_TYPES:
                result[key] = child
            else:
                result[key] = normalize_book(child, next_type)
        return result

    if isinstance(value, list):
        return [normalize_book(item, active_type) for item in value]

    return value


def process_file(path: Path, output: Path | None = None) -> bool:
    original = json.loads(path.read_text(encoding="utf-8"))
    normalized = normalize_book(original)
    rendered = json.dumps(normalized, ensure_ascii=False, indent=2) + "\n"
    target = output or path
    old = path.read_text(encoding="utf-8") if output is None else None
    target.write_text(rendered, encoding="utf-8", newline="\n")
    return old != rendered if old is not None else True


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, default=Path("content/books"))
    parser.add_argument("--input", type=Path)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()

    if args.input:
        changed = process_file(args.input, args.output)
        print(f"{'Updated' if changed else 'Unchanged'} {args.output or args.input}")
        return

    files = sorted(args.directory.rglob("*.json"))
    changed = sum(process_file(path) for path in files)
    print(f"Normalized {changed} of {len(files)} book JSON files")


if __name__ == "__main__":
    main()
