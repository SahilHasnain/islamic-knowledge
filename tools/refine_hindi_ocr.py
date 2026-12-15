from pathlib import Path
import csv
import re
import subprocess
import tempfile

import fitz


PDF = Path.home() / "Downloads" / "hadaiq-e-bakhshish.pdf"
OUT = PDF.with_name("hadaiq-e-bakhshish-hindi-ocr.txt")
REPORT = PDF.with_name("hadaiq-e-bakhshish-hindi-ocr-quality.csv")
TESS = Path(r"C:\Program Files\Tesseract-OCR\tesseract.exe")
DATA = Path.home() / "AppData/Local/Temp/opencode/tessdata"
DPI = 300


def ocr_page(page: fitz.Page, image: Path, base: Path, psm: int):
    page.get_pixmap(matrix=fitz.Matrix(DPI / 72, DPI / 72), alpha=False).save(image)
    subprocess.run(
        [
            str(TESS), str(image), str(base), "-l", "hin", "--tessdata-dir", str(DATA),
            "--psm", str(psm), "-c", "tessedit_create_tsv=1",
        ],
        capture_output=True,
        check=True,
    )
    line_words = {}
    confidences = []
    low = 0
    with (base.with_suffix(".tsv")).open(encoding="utf-8", errors="replace", newline="") as source:
        for row in csv.DictReader(source, delimiter="\t"):
            word = (row.get("text") or "").strip()
            if not word:
                continue
            try:
                confidence = float(row["conf"])
            except (ValueError, KeyError):
                confidence = -1
            if confidence >= 0:
                confidences.append(confidence)
                low += confidence < 60
            key = (row.get("block_num"), row.get("par_num"), row.get("line_num"))
            line_words.setdefault(key, []).append(word)
    body = "\n".join(" ".join(words) for words in line_words.values()).strip()
    average = sum(confidences) / len(confidences) if confidences else 0.0
    return body, len(confidences), average, low


doc = fitz.open(PDF)
text = OUT.read_text(encoding="utf-8")
sections = re.split(r"(?=\n{2,}={24} PAGE \d+ OF \d+ ={24}\n{2,})", text)
page_sections = {}
for section in sections:
    match = re.search(r"PAGE (\d+) OF \d+", section)
    if match:
        page_sections[int(match.group(1))] = section

with REPORT.open(encoding="utf-8-sig", newline="") as source:
    rows = list(csv.DictReader(source))

revised = []
with tempfile.TemporaryDirectory(prefix="hindi-ocr-refine-") as td:
    temp = Path(td)
    image = temp / "page.png"
    base = temp / "page-output"
    for row in rows:
        if row["review"] != "YES":
            revised.append(row)
            continue
        number = int(row["pdf_page"])
        body, count, average, low = ocr_page(doc[number - 1], image, base, 6)
        old_average = float(row["avg_word_confidence"])
        if count and average > old_average + 0.5:
            header = re.search(r"\n{2,}={24} PAGE \d+ OF \d+ ={24}\n{2,}", page_sections[number]).group(0)
            page_sections[number] = header + (body + "\n" if body else "")
            row.update(
                word_count=str(count),
                avg_word_confidence=f"{average:.1f}",
                low_confidence_words_lt_60=str(low),
            )
            print(f"Page {number}: confidence {old_average:.1f} -> {average:.1f}", flush=True)
        row["review"] = "YES" if not count or average < 75 or low / max(count, 1) > 0.20 else ""
        revised.append(row)

OUT.write_text("".join(page_sections[i] for i in range(1, len(doc) + 1)), encoding="utf-8", newline="\n")
with REPORT.open("w", encoding="utf-8-sig", newline="") as target:
    writer = csv.DictWriter(target, fieldnames=["pdf_page", "word_count", "avg_word_confidence", "low_confidence_words_lt_60", "review"])
    writer.writeheader()
    writer.writerows(revised)
print("Refinement complete", flush=True)
