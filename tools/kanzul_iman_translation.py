#!/usr/bin/env python3
"""Export Kanz-ul-Iman Quran translation records for translation work.

The JSON export keeps the original SQLite column names and values.  It can be
made from db/qurandb.db or read back later to produce a Markdown source batch.

Examples:
  python tools/kanzul_iman_translation.py --surah 1 --format markdown
  python tools/kanzul_iman_translation.py --trans-type 1 --out kanzul-iman-urdu.json
  python tools/kanzul_iman_translation.py --from-json kanzul-iman.json --format markdown
"""

from __future__ import annotations

import argparse
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DB = ROOT / "db" / "qurandb.db"
DEFAULT_OUT = ROOT / "tools" / "output" / "kanzul-iman-source.json"


def table_export(db: sqlite3.Connection, table: str, where: str = "", values: list[Any] | None = None) -> dict[str, Any]:
    columns = [row[1] for row in db.execute(f'PRAGMA table_info("{table}")')]
    rows = [
        dict(row)
        for row in db.execute(f'SELECT * FROM "{table}" {where}', values or [])
    ]
    return {"columns": columns, "rows": rows}


def from_database(args: argparse.Namespace) -> dict[str, Any]:
    if not args.db.exists():
        raise SystemExit(f"Database not found: {args.db}")

    db = sqlite3.connect(args.db)
    db.row_factory = sqlite3.Row
    type_row = db.execute(
        "SELECT * FROM translation_type WHERE id = ?", (str(args.trans_type),)
    ).fetchone()
    if type_row is None:
        raise SystemExit(f"Translation type {args.trans_type} was not found.")

    clauses = ["t.trans_type = ?"]
    values: list[Any] = [str(args.trans_type)]
    if args.surah is not None:
        clauses.append("a.surahId = ?")
        values.append(args.surah)
    if args.ayat_start is not None:
        clauses.append("a.ayatNumber >= ?")
        values.append(args.ayat_start)
    if args.ayat_end is not None:
        clauses.append("a.ayatNumber <= ?")
        values.append(args.ayat_end)
    where = "WHERE " + " AND ".join(clauses)
    limit = f" LIMIT {args.limit}" if args.limit else ""

    rows = [
        dict(row)
        for row in db.execute(
            f"""
            SELECT t.*
            FROM translation AS t
            JOIN aayaat AS a ON a.ayatId = t.ayatId
            {where}
            ORDER BY a.surahId, a.ayatNumber, t.id
            {limit}
            """,
            values,
        )
    ]
    if not rows:
        raise SystemExit("No matching translation records found.")

    ayat_ids = [row["ayatId"] for row in rows]
    marks = ",".join("?" for _ in ayat_ids)
    ayat = table_export(
        db, "aayaat", f"WHERE ayatId IN ({marks}) ORDER BY surahId, ayatNumber", ayat_ids
    )
    surah_ids = sorted({row["surahId"] for row in ayat["rows"]})
    marks = ",".join("?" for _ in surah_ids)
    surah = table_export(db, "surah", f"WHERE surahId IN ({marks}) ORDER BY surahId", surah_ids)
    db.close()

    return {
        "schemaVersion": 1,
        "sourceFile": str(args.db.relative_to(ROOT) if args.db.is_relative_to(ROOT) else args.db),
        "sourceTables": {
            "translation": {
                "columns": list(rows[0].keys()),
                "rows": rows,
            },
            "aayaat": ayat,
            "surah": surah,
            "translation_type": {
                "columns": list(type_row.keys()),
                "rows": [dict(type_row)],
            },
        },
        "query": {
            "translationType": str(args.trans_type),
            "surah": args.surah,
            "ayatStart": args.ayat_start,
            "ayatEnd": args.ayat_end,
            "limit": args.limit,
        },
        "exportedAt": datetime.now(timezone.utc).isoformat(),
    }


def load_json(path: Path) -> dict[str, Any]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Could not read JSON source: {exc}") from exc
    if "sourceTables" not in data or "translation" not in data["sourceTables"]:
        raise SystemExit("JSON is not a Kanz-ul-Iman export (sourceTables.translation is missing).")
    return data


def records(data: dict[str, Any]) -> list[dict[str, Any]]:
    return data["sourceTables"]["translation"]["rows"]


def markdown(data: dict[str, Any]) -> str:
    translations = {row["ayatId"]: row for row in records(data)}
    ayats = {
        row["ayatId"]: row for row in data["sourceTables"]["aayaat"]["rows"]
    }
    surahs = {
        row["surahId"]: row for row in data["sourceTables"]["surah"]["rows"]
    }
    type_rows = data["sourceTables"].get("translation_type", {}).get("rows", [])
    type_name = type_rows[0].get("translation_type", "Kanz-ul-Iman") if type_rows else "Kanz-ul-Iman"
    output = [
        "# Kanz-ul-Iman Translation Source",
        "",
        f"> Translation source: {type_name}",
        f"> Source file: {data.get('sourceFile', 'qurandb.db')}",
        f"> Records: {len(translations)}",
        "",
    ]
    for ayat_id, translation in translations.items():
        ayat = ayats.get(ayat_id, {})
        surah = surahs.get(ayat.get("surahId"), {})
        surah_no = ayat.get("surahId", "?")
        ayat_no = ayat.get("ayatNumber", "?")
        output.extend(
            [
                f"## {surah.get('roman_name', 'Surah')} {surah_no}:{ayat_no}",
                "",
                f"`Metadata: ayatId={ayat_id}; translationId={translation.get('id')}; "
                f"surah={surah_no}; ayat={ayat_no}; para={ayat.get('paraId', '?')}`",
                "",
                f"**Arabic:** {ayat.get('arabicText', '')}",
                "",
                "**Kanz-ul-Iman source text:**",
                "",
                translation.get("translation", ""),
                "",
            ]
        )
    return "\n".join(output)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--db", type=Path, default=DEFAULT_DB, help="QuranDB SQLite file")
    source.add_argument("--from-json", type=Path, help="Read a previous JSON export")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument("--format", choices=("json", "markdown"), default="json")
    parser.add_argument(
        "--trans-type", type=int, default=3,
        help="translation_type id: 3 English Kanz-ul-Iman, 1 Urdu Kanz ul Iman (default: 3)",
    )
    parser.add_argument("--surah", type=int)
    parser.add_argument("--ayat-start", type=int)
    parser.add_argument("--ayat-end", type=int)
    parser.add_argument("--limit", type=int)
    args = parser.parse_args()

    data = load_json(args.from_json) if args.from_json else from_database(args)
    if args.format == "json":
        content = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
        content_type = "JSON"
    else:
        content = markdown(data)
        content_type = "Markdown"
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(content, encoding="utf-8")
    print(f"Wrote {args.out} ({len(records(data))} records, {content_type})")


if __name__ == "__main__":
    main()
