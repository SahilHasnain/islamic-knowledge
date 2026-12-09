#!/usr/bin/env python3
"""Build kalam-grouped source JSON from the reviewed page OCR chunks."""

from __future__ import annotations

import json
import difflib
import re
import unicodedata
import argparse
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DEFAULT_CHUNKS = Path(r"D:\Projects\utrnet-urdu-ocr\output\irfane-bakhshish-utrnet\text-chunks")
OUTPUT = ROOT.parent.parent / "content" / "books" / "irfane-bakhshish.json"
KALAM_CONTENT_START_PAGE = 106
KALAM_CONTENT_END_PAGE = 566
PAGE_RE = re.compile(r"^===== PDF page (\d+) =====$")
KALAM_RE = re.compile(
    r"^\s*(?P<kind>نعت|منقبت)(?:\s*(?:شریف|نمبر))?\s*"
    r"[\(（]?\s*(?P<number>[0-9۰-۹٠-٩]{1,3})\s*[\)）]?\s*$"
)
VERSE_RE = re.compile(
    r"^\s*(?:(?:شعر|شحر|شجر|معر|شرر?)\s*[\u064B-\u065F]*\s*(?:نمبر\s*)?"
    r"(?:[\(（]\s*[0-9۰-۹٠-٩رؔزگومو]{1,4}\s*[\)）]|[0-9۰-۹٠-٩رؔزگومو]{1,4}\s*[\)）]|[\)）])"
    r"|[\(（][0-9۰-۹٠-٩]{1,3}[\)）](?=\S))"
)
GLOSSARY_RE = re.compile(r"^\s*حل[ِّ]*\s*ل?[غخ]ات\s*[:：]?\s*$")
COMMENTARY_RE = re.compile(r"^\s*(?:شرح|تشریح|تشریع)\s*[:：]?\s*$")
DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")


def normalize_line(line: str) -> str:
    line = unicodedata.normalize("NFC", line).strip()
    line = re.sub(r"\s+", " ", line)
    return line


def read_pages(chunks: Path) -> list[dict]:
    pages: list[dict] = []
    for path in sorted(chunks.glob("ocr-pages-*.txt")):
        current: dict | None = None
        previous = ""
        for raw_line in path.read_text(encoding="utf-8").splitlines():
            match = PAGE_RE.match(raw_line)
            if match:
                current = {"pdfPage": int(match.group(1)), "lines": []}
                pages.append(current)
                previous = ""
                continue
            if current is None:
                continue
            line = normalize_line(raw_line)
            if not line:
                previous = ""
                continue
            if line == previous:
                continue
            if line in {"عرفان", "عرفان'", "عرفان‘"} or (line.startswith("عرفان") and ("شرح" in line or len(line) <= 8)):
                previous = line
                continue
            if re.fullmatch(r"[0-9۰-۹٠-٩]{1,4}", line):
                previous = line
                continue
            if len(line) < 2:
                previous = line
                continue
            current["lines"].append(line)
            previous = line
    return pages


def block_type(line: str, active: str) -> str:
    if VERSE_RE.match(line):
        return "verse"
    if GLOSSARY_RE.search(line):
        return "glossary"
    if COMMENTARY_RE.search(line):
        return "commentary"
    return active


def duplicate_key(line: str) -> str:
    return "".join(
        char
        for char in unicodedata.normalize("NFC", line)
        if not char.isspace() and not unicodedata.category(char).startswith(("P", "M"))
    )


def repeated_ocr_line(previous: str, current: str) -> bool:
    left, right = duplicate_key(previous), duplicate_key(current)
    if min(len(left), len(right)) >= 20 and (left in right or right in left):
        return True
    if min(len(left), len(right)) < 30:
        return False
    matcher = difflib.SequenceMatcher(None, left, right)
    matched = sum(block.size for block in matcher.get_matching_blocks())
    if matched / min(len(left), len(right)) < 0.82:
        return False
    common_prefix = 0
    for a, b in zip(left, right):
        if a != b:
            break
        common_prefix += 1
    return (
        matcher.ratio() >= 0.84 and abs(len(left) - len(right)) >= 6
    ) or common_prefix / min(len(left), len(right)) >= 0.72


def duplicated_short_fragment(line: str, neighbor: str) -> bool:
    fragment, text = duplicate_key(line), duplicate_key(neighbor)
    if not 3 <= len(fragment) <= 15 or len(text) < 12:
        return False
    if fragment in text:
        return True
    for width in range(max(3, len(fragment) - 1), min(len(text), len(fragment) + 1) + 1):
        if any(
            difflib.SequenceMatcher(None, fragment, text[start : start + width]).ratio() >= 0.75
            for start in range(len(text) - width + 1)
        ):
            return True
    return False


def clean_block(block: dict) -> int:
    lines = [normalize_line(line) for line in block["text"].splitlines() if normalize_line(line)]
    removed = 0
    if block["type"] == "verse":
        kept = [line for line in lines if not VERSE_RE.match(line)]
        removed += len(lines) - len(kept)
        fragments = {
            index
            for index, line in enumerate(kept)
            if any(
                duplicated_short_fragment(line, kept[neighbor])
                for neighbor in (index - 1, index + 1)
                if 0 <= neighbor < len(kept)
            )
        }
        removed += len(fragments)
        kept = [line for index, line in enumerate(kept) if index not in fragments]
        lines = kept
    elif block["type"] in {"commentary", "glossary"}:
        kept: list[str] = []
        for line in lines:
            previous_key = duplicate_key(kept[-1]) if kept else ""
            current_key = duplicate_key(line)
            exact_long_repeat = len(current_key) >= 20 and current_key == previous_key
            duplicate_term_echo = bool(
                kept
                and len(current_key) <= 15
                and len(previous_key) >= 18
                and duplicated_short_fragment(line, kept[-1])
            )
            if kept and (exact_long_repeat or duplicate_term_echo or repeated_ocr_line(kept[-1], line)):
                removed += 1
                if len(current_key) > len(previous_key):
                    kept[-1] = line
                continue
            kept.append(line)
        lines = kept
    block["text"] = "\n".join(lines)
    return removed


def add_line(blocks: list[dict], line: str, active: str) -> str:
    next_type = block_type(line, active)
    if blocks and blocks[-1]["type"] == next_type:
        blocks[-1]["text"] += "\n" + line
    else:
        blocks.append({"type": next_type, "text": line})
    return next_type


def append_page(kalam: dict, page_no: int, blocks: list[dict]) -> int:
    if blocks:
        cleaned_repeat_count = sum(clean_block(block) for block in blocks)
        blocks = [block for block in blocks if block["text"]]
        kalam["endPdfPage"] = page_no
        if blocks:
            kalam["pages"].append({"pdfPage": page_no, "blocks": blocks})
        if not kalam["title_urdu"]:
            for block in blocks:
                if block["type"] == "verse":
                    title = block["text"].splitlines()[0].strip()
                    if title and re.search(r"[\u0600-\u06ff]", title):
                        kalam["title_urdu"] = title
                        break
        return cleaned_repeat_count
    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, default=DEFAULT_CHUNKS, help="directory containing page-separated OCR chunks")
    args = parser.parse_args()
    if not args.source_dir.is_dir():
        raise SystemExit(f"OCR chunk directory not found: {args.source_dir}")
    pages = read_pages(args.source_dir)
    kalams: list[dict] = []
    current: dict | None = None
    cleaned_repeat_count = 0
    for page in pages:
        if page["pdfPage"] < KALAM_CONTENT_START_PAGE or page["pdfPage"] > KALAM_CONTENT_END_PAGE:
            continue
        active = "commentary"
        blocks: list[dict] = []
        for line in page["lines"]:
            heading = KALAM_RE.fullmatch(line)
            if heading:
                if current:
                    cleaned_repeat_count += append_page(current, page["pdfPage"], blocks)
                blocks = []
                active = "commentary"
                if current and current["startPdfPage"] == page["pdfPage"] and current["sourceNumber"] == int(heading.group("number").translate(DIGITS)):
                    current["detectedHeadingVariants"].append(line)
                    continue
                number = int(heading.group("number").translate(DIGITS))
                current = {
                    "kalamOrder": len(kalams) + 1,
                    "type": "manqabat" if heading.group("kind") == "منقبت" else "naat",
                    "detectedHeading": line,
                    "detectedHeadingVariants": [line],
                    "title_urdu": "",
                    "sourceNumber": number,
                    "startPdfPage": page["pdfPage"],
                    "endPdfPage": page["pdfPage"],
                    "pages": [],
                }
                kalams.append(current)
                blocks.append({"type": "kalam-heading", "text": line})
                active = "kalam-heading"
                continue

            if current is not None:
                active = add_line(blocks, line, active)

        if current:
            cleaned_repeat_count += append_page(current, page["pdfPage"], blocks)
    for kalam in kalams:
        kalam.pop("sourceNumber", None)
        if len(kalam["detectedHeadingVariants"]) == 1:
            kalam.pop("detectedHeadingVariants")

    covered_pages = set(range(1, KALAM_CONTENT_START_PAGE)) | set(range(KALAM_CONTENT_END_PAGE + 1, 575))
    covered_pages.update(page["pdfPage"] for kalam in kalams for page in kalam["pages"])
    expected_pages = set(range(1, 575))
    if covered_pages != expected_pages:
        raise ValueError(f"Source page coverage mismatch: missing={sorted(expected_pages - covered_pages)}, extra={sorted(covered_pages - expected_pages)}")

    batch_size = 1
    catalog = []
    for start in range(0, len(kalams), batch_size):
        batch = kalams[start : start + batch_size]
        first = batch[0]["kalamOrder"]
        last = batch[-1]["kalamOrder"]
        relative = f"irfane-bakhshish/kalam-{first:03d}.json"
        batch_path = OUTPUT.parent / relative
        batch_path.parent.mkdir(parents=True, exist_ok=True)
        batch_payload = {
            "schemaVersion": 1,
            "bookSlug": "irfane-bakhshish",
            "firstKalamOrder": first,
            "lastKalamOrder": last,
            "kalams": batch,
        }
        batch_path.write_text(json.dumps(batch_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
        if len(batch_path.read_text(encoding="utf-8").splitlines()) > 1000:
            raise ValueError(f"Kalam JSON batch exceeds 1,000 lines: {batch_path}")
        for kalam in batch:
            catalog.append({
                "kalamOrder": kalam["kalamOrder"],
                "type": kalam["type"],
                "detectedHeading": kalam["detectedHeading"],
                "title_urdu": kalam["title_urdu"],
                "startPdfPage": kalam["startPdfPage"],
                "endPdfPage": kalam["endPdfPage"],
                "dataFile": relative,
            })

    referenced_records = {entry["dataFile"].split("/", 1)[1] for entry in catalog}
    record_dir = OUTPUT.parent / "irfane-bakhshish"
    for stale_record in record_dir.glob("kalam-*.json"):
        if re.fullmatch(r"kalam-\d{3}\.json", stale_record.name) and stale_record.name not in referenced_records:
            stale_record.unlink()

    data = {
        "schemaVersion": 1,
        "slug": "irfane-bakhshish",
        "title": "عرفان بخشش شرح حدائق بخشش",
        "title_en": "Irfane Bakhshish: Commentary on Hadaiq-e-Bakhshish",
        "language": "Urdu",
        "sourceFile": "Irfane Bakhshish (Urdu).pdf",
        "extractedWith": "UTRNet OCR at 300 DPI; grouped by detected Naat/Manqabat headings",
        "extractedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "pageCount": 574,
        "frontMatterPdfPages": KALAM_CONTENT_START_PAGE - 1,
        "backMatterPdfPages": 574 - KALAM_CONTENT_END_PAGE,
        "firstKalamPdfPage": KALAM_CONTENT_START_PAGE,
        "lastKalamPdfPage": KALAM_CONTENT_END_PAGE,
        "kalamCount": len(kalams),
        "kalams": catalog,
        "segmentationNote": f"PDF pages 1–{KALAM_CONTENT_START_PAGE - 1} contain cover, contents, and prefatory matter; PDF pages {KALAM_CONTENT_END_PAGE + 1}–574 contain bibliography/back matter. These are excluded from kalam records. Kalam order follows detected headings from PDF pages {KALAM_CONTENT_START_PAGE}–{KALAM_CONTENT_END_PAGE}; OCR heading text and numbering may be imperfect. The preface mentions 40 kalams, while OCR heading detection found {len(kalams)}; verify missing or merged boundaries against the source PDF.",
        "qualityNote": "OCR-derived Urdu text. Text and line segmentation may contain recognition errors; the source PDF remains authoritative.",
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

    print(f"Wrote {OUTPUT}: {len(pages)} PDF pages, {len(kalams)} detected kalam groups, front/back matter excluded.")
    print(f"Pages assigned to kalams: {sum(len(kalam['pages']) for kalam in kalams)}")
    print(f"Removed {cleaned_repeat_count} detected duplicate OCR lines/verse-heading lines.")
    represented_pages = {page["pdfPage"] for kalam in kalams for page in kalam["pages"]}
    missing_content_pages = [page for page in range(KALAM_CONTENT_START_PAGE, KALAM_CONTENT_END_PAGE + 1) if page not in represented_pages]
    print(f"Missing content pages: {missing_content_pages}")


if __name__ == "__main__":
    main()
