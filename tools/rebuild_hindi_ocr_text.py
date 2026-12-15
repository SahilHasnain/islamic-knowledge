from pathlib import Path
import subprocess
import tempfile

import fitz


PDF = Path.home() / "Downloads" / "hadaiq-e-bakhshish.pdf"
OUT = PDF.with_name("hadaiq-e-bakhshish-hindi-ocr.txt")
TESS = Path(r"C:\Program Files\Tesseract-OCR\tesseract.exe")
DATA = Path.home() / "AppData/Local/Temp/opencode/tessdata"
DPI = 300

doc = fitz.open(PDF)
with OUT.open("w", encoding="utf-8", newline="\n") as out, tempfile.TemporaryDirectory(prefix="hindi-ocr-text-") as td:
    image = Path(td) / "page.png"
    for i, page in enumerate(doc):
        page.get_pixmap(matrix=fitz.Matrix(DPI / 72, DPI / 72), alpha=False).save(image)
        result = subprocess.run(
            [str(TESS), str(image), "stdout", "-l", "hin", "--tessdata-dir", str(DATA), "--psm", "6"],
            capture_output=True,
            check=True,
        )
        page_text = result.stdout.decode("utf-8", errors="replace").replace("\r\n", "\n").strip()
        out.write(f"\n\n{'=' * 24} PAGE {i + 1} OF {len(doc)} {'=' * 24}\n\n")
        if page_text:
            out.write(page_text + "\n")
        out.flush()
        print(f"Text rebuilt {i + 1}/{len(doc)}", flush=True)
print(f"Saved clean page-separated text: {OUT}")
