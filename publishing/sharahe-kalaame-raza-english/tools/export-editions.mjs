import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright";
import { deflateRawSync } from "node:zlib";
import htmlToDocx from "../../../scripts/html-to-docx.mjs";
import { buildPublishedBookJson, slugify as jsonSlugify } from "../../../scripts/published-book-json.mjs";

const root = process.cwd();
const projectDir = path.join(root, "publishing", "sharahe-kalaame-raza-english");
const layoutDir = path.join(projectDir, "layout");
const exportsDir = path.join(projectDir, "exports");
const config = JSON.parse(fs.readFileSync(path.join(layoutDir, "export-config.json"), "utf8"));
const themeCss = fs.readFileSync(path.join(layoutDir, config.theme), "utf8");
const arabicFontPath = path.join(root, "public", "fonts", "noto-naskh-arabic.ttf");
const arabicFont = fs.existsSync(arabicFontPath) ? fs.readFileSync(arabicFontPath) : null;
// Keep HTML/PDF CSS inline without @font-face: Chromium's PDF printer omits glyphs
// drawn with a custom @font-face on this platform. EPUB bundles the Arabic font.
const htmlCss = themeCss;
const epubFontFace = arabicFont ? '@font-face{font-family:"Noto Naskh Arabic";src:url("fonts/noto-naskh-arabic.ttf") format("truetype")}\n' : "";

const requested = process.argv.find((arg) => arg.startsWith("--edition="))?.split("=")[1] ?? "english";
const editions = requested === "all"
  ? config.editions
  : config.editions.filter((edition) => edition.id === requested);
if (!editions.length) throw new Error(`Unknown edition: ${requested}`);

// Manuscript traceability and workflow notes are not reader-facing content.
const INTERNAL_HTML_COMMENT = /^<!--[\s\S]*-->$/;
const INTERNAL_PAGE_HEADING = /^#{1,4}\s+Printed page\s+\d+\s*$/i;
const INTERNAL_METADATA_LINE = /^\s*-\s*(?:Source section|Printed pages?|English kalam source ID|Poem|Refrain|Verse pattern|App check|Translation process):/i;
const INTERNAL_TRANSLATION_HEADING = /^(#{1,6}\s+Kalam)\s+—\s+project translation\s*$/i;
const LEAK_CHECK = /\bDO_NOT_MATCH\b/i;
const MANUSCRIPT_TITLES = new Set((config.manuscriptTitles ?? []).map(title => title.toLowerCase()));

function escapeHtml(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function xmlEscape(text) {
  return escapeHtml(text).replaceAll("'", "&apos;");
}

function inline(text) {
  let out = escapeHtml(text);
  out = out
    .replaceAll("&lt;small&gt;", "<small>")
    .replaceAll("&lt;/small&gt;", "</small>")
    .replaceAll("&lt;em&gt;", "<em>")
    .replaceAll("&lt;/em&gt;", "</em>")
    .replaceAll("&lt;br&gt;", "<br/>");
  out = out.replace(/\[\^(\d+)\]/g, '<sup class="footnote-ref"><a href="#footnote-$1">$1</a></sup>');
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  out = out.replace(/([\u0600-\u06ff\ufdfa][\u0600-\u06ff\ufdfa\u064b-\u065f\u0670\u06d6-\u06ed\s]*)/g,
    (match) => `<span class="arabic" lang="ar" dir="rtl">${match}</span>`);
  return out;
}

function slugify(text) {
  return text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
}

function walkMarkdown(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkMarkdown(full));
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push(full);
  }
  return files;
}

function cleanLines(markdown, editionTitles = []) {
  const titles = new Set([...MANUSCRIPT_TITLES, ...editionTitles.filter(Boolean).map(title => title.toLowerCase())]);
  return markdown.replaceAll("\r\n", "\n").split("\n").map((line) => {
    const t = line.trim();
    if (INTERNAL_TRANSLATION_HEADING.test(t)) return line.replace(INTERNAL_TRANSLATION_HEADING, "$1");
    return line;
  }).filter((line) => {
    const t = line.trim();
    if (INTERNAL_HTML_COMMENT.test(t) || INTERNAL_PAGE_HEADING.test(t) || INTERNAL_METADATA_LINE.test(t)) return false;
    if (/^#\s+/.test(t) && titles.has(t.replace(/^#\s+/, "").trim().toLowerCase())) return false;
    return true;
  });
}

function getHeadings(lines, prefix) {
  const counts = new Map();
  const headings = [];
  for (const raw of lines) {
    const match = /^(#{1,4})\s+(.+)$/.exec(raw.trim());
    if (!match) continue;
    const level = match[1].length;
    const title = match[2].trim();
    const base = `${prefix}-${slugify(title)}`;
    const count = counts.get(base) ?? 0;
    counts.set(base, count + 1);
    headings.push({ level, title, id: count ? `${base}-${count + 1}` : base });
  }
  return headings;
}

function markdownToHtml(lines, headings) {
  const html = [];
  let para = [];
  let quote = [];
  let listType = null;
  let listItems = [];
  let poetry = [];
  let headingIndex = 0;

  const closePara = () => { if (para.length) { html.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
  const closeQuote = () => { if (quote.length) { html.push(`<blockquote>${quote.map(x => `<p>${inline(x)}</p>`).join("")}</blockquote>`); quote = []; } };
  const closeList = () => {
    if (listItems.length) {
      const tag = listType === "ol" ? "ol" : "ul";
      html.push(`<${tag}>${listItems.map(x => `<li>${inline(x)}</li>`).join("")}</${tag}>`);
      listItems = []; listType = null;
    }
  };
  const closePoetry = () => { if (poetry.length) { html.push(`<div class="poetry">${poetry.map(inline).join("<br/>")}</div>`); poetry = []; } };
  const closeBlocks = () => { closePara(); closeQuote(); closeList(); closePoetry(); };

  for (const raw of lines) {
    const t = raw.trim();
    if (!t) { closeBlocks(); continue; }
    const heading = /^(#{1,4})\s+(.+)$/.exec(t);
    if (heading) {
      closeBlocks();
      const level = heading[1].length;
      const id = headings[headingIndex++]?.id ?? `section-${html.length}`;
      html.push(`<h${level} id="${id}">${inline(heading[2])}</h${level}>`);
      continue;
    }
    const footnote = /^\[\^(\d+)\]:\s*(.*)$/.exec(t);
    if (footnote) {
      closeBlocks();
      html.push(`<aside class="footnote" id="footnote-${footnote[1]}"><sup>${footnote[1]}</sup> ${inline(footnote[2])}</aside>`);
      continue;
    }
    if (t === "---") { closeBlocks(); html.push("<hr/>"); continue; }
    if (t.startsWith("> ")) {
      closePara(); closeList(); closePoetry();
      quote.push(t.slice(2));
      continue;
    }
    if (/^[-*]\s+/.test(t) || /^\d+[.)]\s+/.test(t)) {
      closePara(); closeQuote(); closePoetry();
      const type = /^\d+[.)]\s+/.test(t) ? "ol" : "ul";
      if (listType && listType !== type) closeList();
      listType = type;
      listItems.push(t.replace(/^([-*]|\d+[.)])\s+/, ""));
      continue;
    }
    closeQuote(); closeList();
    if (t.endsWith("\\")) { closePara(); poetry.push(t.slice(0, -1)); continue; }
    closePoetry();
    para.push(t);
  }
  closeBlocks();
  return html.join("\n");
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function makeZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  const time = 0;
  const date = 0x21; // 1980-01-01, the earliest DOS ZIP date.

  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8");
    const data = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, "utf8");
    const method = entry.store ? 0 : 8;
    const compressed = method === 0 ? data : deflateRawSync(data);
    const crc = crc32(data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, name, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(date, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, name);

    offset += local.length + name.length + compressed.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...localParts, centralDirectory, end]);
}

function buildEdition(edition) {
  const manuscriptDir = path.join(projectDir, edition.manuscript);
  const markdownFiles = walkMarkdown(manuscriptDir);
  if (!markdownFiles.length) throw new Error(`No manuscript Markdown found in ${manuscriptDir}`);

  const sections = [];
  const jsonSources = [];
  for (const [index, file] of markdownFiles.entries()) {
    const rel = path.relative(manuscriptDir, file).replaceAll(path.sep, "/");
    const lines = cleanLines(fs.readFileSync(file, "utf8"), [edition.title, edition.manuscriptTitle]);
    const anchorPrefix = `section-${index + 1}`;
    const headings = getHeadings(lines, anchorPrefix);
    sections.push({ rel, lines, headings, html: markdownToHtml(lines, headings) });
    jsonSources.push({
      sourceFile: path.relative(root, file).split(path.sep).join("/"),
      slug: jsonSlugify(path.basename(file, ".md")),
      markdown: lines.join("\n"),
    });
  }

  const toc = sections.flatMap(section => section.headings.filter(h => h.level <= 3));
  const tocHtml = `<nav class="contents"><h1>${escapeHtml(edition.contentsHeading)}</h1><ol>${toc.map(x => `<li><a href="#${x.id}">${inline(x.title)}</a></li>`).join("\n")}</ol></nav>`;
  const arabicTitleHtml = config.title_arabic ? `<p class="title-arabic" lang="ar" dir="rtl">${escapeHtml(config.title_arabic)}</p>` : "";
  const titleHtml = `<section class="title-page"><div class="title-ornament">✦　✦　✦</div>${arabicTitleHtml}<h1>${escapeHtml(edition.title)}</h1><p class="subtitle">${escapeHtml(edition.subtitle)}</p><p class="author">${escapeHtml(config.author)}</p></section>`;
  const bodyHtml = sections.map(s => `<section class="manuscript-section">${s.html}</section>`).join("\n");
  const html = `<!doctype html><html lang="${edition.language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(edition.documentTitle)}</title><style>${htmlCss}</style></head><body><main class="book">${titleHtml}${tocHtml}${bodyHtml}</main></body></html>`;

  if (LEAK_CHECK.test(html.replace(/<style>[\s\S]*?<\/style>/, ""))) {
    throw new Error(`Internal metadata leaked into export HTML for ${edition.id}`);
  }

  const jsonBook = buildPublishedBookJson({
    slug: edition.slug ?? edition.outputStem,
    title: edition.jsonTitle ?? edition.title,
    subtitle: edition.subtitle,
    author: config.author,
    language: edition.jsonLanguage ?? edition.language,
    sources: jsonSources,
  });
  const jsonText = `${JSON.stringify(jsonBook)}\n`;
  if (LEAK_CHECK.test(jsonText)) {
    throw new Error(`Internal metadata leaked into export JSON for ${edition.id}`);
  }

  const editionExports = path.join(exportsDir, edition.id);
  const htmlDir = path.join(editionExports, "html");
  const pdfDir = path.join(editionExports, "pdf");
  const epubDir = path.join(editionExports, "epub");
  const docxDir = path.join(editionExports, "docx");
  const jsonDir = path.join(editionExports, "json");
  for (const dir of [htmlDir, pdfDir, epubDir, docxDir, jsonDir]) fs.mkdirSync(dir, { recursive: true });

  const paths = {
    html: path.join(htmlDir, `${edition.outputStem}-digital.html`),
    pdf: path.join(pdfDir, `${edition.outputStem}-digital.pdf`),
    epub: path.join(epubDir, `${edition.outputStem}.epub`),
    docx: path.join(docxDir, `${edition.outputStem}.docx`),
    json: path.join(jsonDir, `${edition.outputStem}.json`),
  };
  fs.writeFileSync(paths.html, html, "utf8");
  fs.writeFileSync(paths.json, jsonText, "utf8");

  function writeEpub() {
    const entries = [{ name: "mimetype", data: "application/epub+zip", store: true }];
    entries.push({ name: "META-INF/container.xml", data: `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>` });

    const epubCss = epubFontFace + themeCss
      .replace(/@page\s*\{[^}]*\}\s*/g, "")
      .replace(/@media screen\s*\{[\s\S]*?^\}\s*/gm, "")
      + "\n.book{max-width:none;margin:0;padding:1rem;box-shadow:none}.title-page{min-height:75vh;padding:1.5rem}.manuscript-section{padding:0 0.2rem}.contents{break-after:page}\n";
    entries.push({ name: "OEBPS/styles/warm-amber.css", data: epubCss });
    if (arabicFont) entries.push({ name: "OEBPS/fonts/noto-naskh-arabic.ttf", data: arabicFont });
    const fontManifestItem = arabicFont ? '<item id="arabic-font" href="fonts/noto-naskh-arabic.ttf" media-type="font/ttf"/>' : "";

    const navItems = toc.map(item => `<li><a href="text/book.xhtml#${xmlEscape(item.id)}">${inline(item.title)}</a></li>`).join("\n");
    entries.push({ name: "OEBPS/nav.xhtml", data: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${edition.language}"><head><title>${xmlEscape(edition.contentsHeading)}</title><link rel="stylesheet" href="styles/warm-amber.css" type="text/css"/></head><body><nav epub:type="toc" id="toc"><h1>${escapeHtml(edition.contentsHeading)}</h1><ol>${navItems}</ol></nav></body></html>` });

    entries.push({ name: "OEBPS/text/book.xhtml", data: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" lang="${edition.language}"><head><title>${xmlEscape(edition.documentTitle)}</title><link rel="stylesheet" href="../styles/warm-amber.css" type="text/css"/></head><body><main class="book">${titleHtml}${tocHtml}${bodyHtml}</main></body></html>` });

    const modified = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    entries.push({ name: "OEBPS/package.opf", data: `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="${edition.language}"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">urn:islamic-knowledge:sharahe-kalaame-raza-english:${xmlEscape(edition.id)}</dc:identifier><dc:title>${xmlEscape(edition.title)} — ${xmlEscape(edition.subtitle)}</dc:title><dc:language>${edition.language}</dc:language><dc:creator>${xmlEscape(config.author)}</dc:creator><meta property="dcterms:modified">${modified}</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="book" href="text/book.xhtml" media-type="application/xhtml+xml"/><item id="css" href="styles/warm-amber.css" media-type="text/css"/>${fontManifestItem}</manifest><spine><itemref idref="book"/></spine></package>` });
    fs.writeFileSync(paths.epub, makeZip(entries));
  }

  async function writeDocx() {
    // html-to-docx reads direct children of main.book; flatten the section wrappers
    // and omit the HTML-only navigation so the full book text is included.
    const docxHtml = `<!doctype html><html lang="${edition.language}"><head><meta charset="utf-8"></head><body><main class="book">${titleHtml}${sections.map(s => s.html).join("\n")}</main></body></html>`;
    const buffer = await htmlToDocx(docxHtml, {
      accent: "A95F13",
      accentWarm: "79400D",
      ink: "342719",
      muted: "75634B",
      gold: "C58B2E",
    });
    fs.writeFileSync(paths.docx, buffer);
  }

  return { edition, paths, writeEpub, writeDocx };
}

function findChromiumExecutable() {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE) return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  const defaultPath = chromium.executablePath();
  if (fs.existsSync(defaultPath)) return defaultPath;
  const cacheDirs = process.platform === "win32"
    ? [path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "ms-playwright")]
    : [path.join(os.homedir(), ".cache", "ms-playwright")];
  for (const cacheDir of cacheDirs) {
    if (!fs.existsSync(cacheDir)) continue;
    const candidates = fs.readdirSync(cacheDir)
      .filter(name => /^(chromium_headless_shell|chromium)-\d+$/.test(name))
      .sort((a, b) => Number(b.split("-").pop()) - Number(a.split("-").pop()))
      .flatMap(name => {
        const dir = path.join(cacheDir, name);
        const shellNames = process.platform === "win32"
          ? ["chrome-headless-shell-win64/chrome-headless-shell.exe"]
          : ["chrome-headless-shell-linux64/chrome-headless-shell", "chrome-headless-shell-mac-arm64/chrome-headless-shell"];
        const browserNames = process.platform === "win32"
          ? ["chrome-win64/chrome.exe"]
          : ["chrome-linux64/chrome", "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"];
        return [...shellNames, ...browserNames].map(sub => path.join(dir, sub));
      });
    const found = candidates.find(candidate => fs.existsSync(candidate));
    if (found) return found;
  }
  return undefined;
}

const executablePath = findChromiumExecutable();
const browser = await chromium.launch(executablePath ? { executablePath } : {});
try {
  const built = editions.map(buildEdition);
  for (const item of built) {
    const { edition, paths, writeEpub, writeDocx } = item;
    if (config.formats.includes("digital-pdf")) {
      const page = await browser.newPage();
      await page.setContent(fs.readFileSync(paths.html, "utf8"), { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await page.pdf({
        path: paths.pdf,
        format: config.pdf.format,
        printBackground: true,
        preferCSSPageSize: true,
        tagged: config.pdf.tagged,
        outline: config.pdf.outline,
        margin: config.pdf.margin,
      });
      await page.close();
    }
    if (config.formats.includes("epub")) writeEpub();
    if (config.formats.includes("docx")) await writeDocx();
    for (const [key, filePath] of Object.entries(paths)) {
      const format = key === "pdf" ? "digital-pdf" : key;
      if (config.formats.includes(format)) console.log(`Wrote ${path.relative(root, filePath)}`);
    }
    console.log(`Internal metadata excluded from ${edition.id} export`);
  }
} finally {
  await browser.close();
}
