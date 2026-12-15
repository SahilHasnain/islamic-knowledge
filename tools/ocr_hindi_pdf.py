from pathlib import Path
import csv, subprocess, sys, tempfile
import fitz

PDF = Path.home() / "Downloads" / "hadaiq-e-bakhshish.pdf"
OUT = PDF.with_name("hadaiq-e-bakhshish-hindi-ocr.txt")
REPORT = PDF.with_name("hadaiq-e-bakhshish-hindi-ocr-quality.csv")
TESS = Path(r"C:\Program Files\Tesseract-OCR\tesseract.exe")
DATA = Path.home() / "AppData/Local/Temp/opencode/tessdata"
DPI = 300

if not PDF.is_file() or not TESS.is_file() or not (DATA / "hin.traineddata").is_file():
    raise SystemExit("PDF, Tesseract executable, or Hindi traineddata is missing")

doc = fitz.open(PDF)
with OUT.open("w", encoding="utf-8", newline="\n") as out, REPORT.open("w", encoding="utf-8-sig", newline="") as report:
    writer = csv.writer(report)
    writer.writerow(["pdf_page", "word_count", "avg_word_confidence", "low_confidence_words_lt_60", "review"])
    with tempfile.TemporaryDirectory(prefix="hindi-ocr-") as td:
        image = Path(td) / "page.png"
        tsv_base = Path(td) / "page-output"
        tsv_file = Path(td) / "page-output.tsv"
        for i, page in enumerate(doc):
            pix = page.get_pixmap(matrix=fitz.Matrix(DPI / 72, DPI / 72), alpha=False)
            pix.save(image)
            result = subprocess.run(
                [str(TESS), str(image), str(tsv_base), "-l", "hin", "--tessdata-dir", str(DATA), "--psm", "3", "-c", "tessedit_create_tsv=1"],
                capture_output=True, check=True,
            )
            text = tsv_file.read_text(encoding="utf-8", errors="replace")
            rows = csv.DictReader(text.splitlines(), delimiter="\t")
            line_words = {}
            confidences = []
            low = 0
            for row in rows:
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
            page_text = "\n".join(" ".join(words) for words in line_words.values()).strip()
            out.write(f"\n\n{'=' * 24} PAGE {i + 1} OF {len(doc)} {'=' * 24}\n\n")
            if page_text:
                out.write(page_text + "\n")
            average = sum(confidences) / len(confidences) if confidences else 0.0
            review = "YES" if not confidences or average < 75 or low / max(len(confidences), 1) > 0.20 else ""
            writer.writerow([i + 1, len(confidences), f"{average:.1f}", low, review])
            report.flush()
            out.flush()
            print(f"OCR {i + 1}/{len(doc)}: words={len(confidences)} avg_conf={average:.1f} review={review or 'no'}", flush=True)
print(f"Saved OCR text: {OUT}")
print(f"Saved quality report: {REPORT}")
