from pathlib import Path
import csv
import tempfile

import fitz
import subprocess


PDF = Path.home() / "Downloads" / "hadaiq-e-bakhshish.pdf"
REPORT = PDF.with_name("hadaiq-e-bakhshish-hindi-ocr-quality.csv")
TESS = Path(r"C:\Program Files\Tesseract-OCR\tesseract.exe")
DATA = Path.home() / "AppData/Local/Temp/opencode/tessdata"
DPI = 300

doc = fitz.open(PDF)
with REPORT.open("w", encoding="utf-8-sig", newline="") as report, tempfile.TemporaryDirectory(prefix="hindi-ocr-quality-") as td:
    writer = csv.writer(report)
    writer.writerow(["pdf_page", "word_count", "avg_word_confidence", "low_confidence_words_lt_60", "review"])
    temp = Path(td)
    image = temp / "page.png"
    base = temp / "page-output"
    tsv_file = base.with_suffix(".tsv")
    for i, page in enumerate(doc):
        page.get_pixmap(matrix=fitz.Matrix(DPI / 72, DPI / 72), alpha=False).save(image)
        subprocess.run(
            [str(TESS), str(image), str(base), "-l", "hin", "--tessdata-dir", str(DATA), "--psm", "6", "-c", "tessedit_create_tsv=1"],
            capture_output=True,
            check=True,
        )
        confidences = []
        with tsv_file.open(encoding="utf-8", errors="replace", newline="") as source:
            for row in csv.DictReader(source, delimiter="\t"):
                if not (row.get("text") or "").strip():
                    continue
                try:
                    confidence = float(row["conf"])
                except (ValueError, KeyError):
                    continue
                if confidence >= 0:
                    confidences.append(confidence)
        average = sum(confidences) / len(confidences) if confidences else 0.0
        low = sum(value < 60 for value in confidences)
        review = "YES" if not confidences or average < 75 or low / max(len(confidences), 1) > 0.20 else ""
        writer.writerow([i + 1, len(confidences), f"{average:.1f}", low, review])
        report.flush()
        print(f"Quality {i + 1}/{len(doc)}: avg_conf={average:.1f} review={review or 'no'}", flush=True)
print(f"Saved matching quality report: {REPORT}")
