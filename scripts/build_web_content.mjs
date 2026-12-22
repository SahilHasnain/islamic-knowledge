import fs from "node:fs";
import path from "node:path";

const projectRoot = process.cwd();
const sourceDirectories = [
  path.join(projectRoot, "content/books"),
  path.join(projectRoot, "content/published-books"),
];
const generatedDirectory = path.join(projectRoot, "generated/web-books");
const publicDirectory = path.join(projectRoot, "public/book-data");

function readBooksFrom(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(fs.readFileSync(path.join(directory, file), "utf8")))
    .filter((book) => book.slug && book.title && book.display !== false);
}

const MAX_SECTION_BYTES = 280 * 1024;

function byteSize(value) {
  return Buffer.byteLength(JSON.stringify(value), "utf8");
}

function chunkBlocks(blocks) {
  if (!Array.isArray(blocks) || blocks.length === 0) return [blocks ?? []];
  const chunks = [];
  let current = [];
  let currentBytes = 2; // []

  for (const block of blocks) {
    const blockBytes = byteSize(block);
    const separator = current.length > 0 ? 1 : 0;
    if (current.length > 0 && currentBytes + separator + blockBytes > MAX_SECTION_BYTES) {
      chunks.push(current);
      current = [block];
      currentBytes = 2 + blockBytes;
      continue;
    }
    current.push(block);
    currentBytes += separator + blockBytes;
  }

  if (current.length > 0 || chunks.length === 0) chunks.push(current);
  return chunks;
}

function sectionSummary(section, index, continuationFiles = []) {
  return {
    index,
    sectionNo: section.sectionNo,
    slug: section.slug,
    title: section.title,
    titleRuns: section.titleRuns,
    file: `sections/${String(index + 1).padStart(3, "0")}.json`,
    ...(continuationFiles.length > 0 ? { continuationFiles } : {}),
  };
}

function writeSectionFiles(sectionsDirectory, index, section) {
  const baseName = String(index + 1).padStart(3, "0");
  const blocks = Array.isArray(section.blocks) ? section.blocks : null;
  if (!blocks) {
    const file = `sections/${baseName}.json`;
    fs.writeFileSync(path.join(sectionsDirectory, `${baseName}.json`), JSON.stringify(section), "utf8");
    return { file, continuationFiles: [] };
  }

  const totalBytes = byteSize(section);
  if (totalBytes <= MAX_SECTION_BYTES || blocks.length <= 1) {
    const file = `sections/${baseName}.json`;
    fs.writeFileSync(path.join(sectionsDirectory, `${baseName}.json`), JSON.stringify(section), "utf8");
    return { file, continuationFiles: [] };
  }

  const chunks = chunkBlocks(blocks);
  const continuationFiles = [];
  fs.writeFileSync(
    path.join(sectionsDirectory, `${baseName}.json`),
    JSON.stringify({ ...section, blocks: chunks[0] ?? [] }),
    "utf8",
  );

  for (let chunkIndex = 1; chunkIndex < chunks.length; chunkIndex += 1) {
    const part = String(chunkIndex + 1).padStart(2, "0");
    const fileName = `${baseName}.part${part}.json`;
    continuationFiles.push(`sections/${fileName}`);
    fs.writeFileSync(
      path.join(sectionsDirectory, fileName),
      JSON.stringify({ blocks: chunks[chunkIndex] }),
      "utf8",
    );
  }

  return { file: `sections/${baseName}.json`, continuationFiles };
}

const books = [];
const seenSlugs = new Set();
for (const directory of sourceDirectories) {
  for (const book of readBooksFrom(directory)) {
    if (seenSlugs.has(book.slug)) {
      console.warn(`Skipping duplicate book slug: ${book.slug}`);
      continue;
    }
    seenSlugs.add(book.slug);
    books.push(book);
  }
}
books.sort((a, b) => a.title.localeCompare(b.title));

fs.rmSync(generatedDirectory, { recursive: true, force: true });
fs.mkdirSync(generatedDirectory, { recursive: true });

const index = [];

for (const book of books) {
  const bookDirectory = path.join(generatedDirectory, book.slug);
  const sectionsDirectory = path.join(bookDirectory, "sections");
  fs.mkdirSync(sectionsDirectory, { recursive: true });

  const sections = book.sections ?? [];
  const summaries = [];

  for (let sectionIndex = 0; sectionIndex < sections.length; sectionIndex += 1) {
    const { continuationFiles } = writeSectionFiles(sectionsDirectory, sectionIndex, sections[sectionIndex]);
    summaries.push(sectionSummary(sections[sectionIndex], sectionIndex, continuationFiles));
  }

  fs.writeFileSync(
    path.join(bookDirectory, "manifest.json"),
    JSON.stringify({
      slug: book.slug,
      title: book.title,
      sections: summaries,
    }),
    "utf8",
  );

  index.push({
    slug: book.slug,
    title: book.title,
    author: book.author,
    language: book.language,
    pageCount: book.pageCount,
    sectionCount: sections.length,
  });
}

fs.rmSync(publicDirectory, { recursive: true, force: true });
fs.mkdirSync(path.dirname(publicDirectory), { recursive: true });
fs.cpSync(generatedDirectory, publicDirectory, { recursive: true });
fs.writeFileSync(path.join(publicDirectory, "index.json"), JSON.stringify(index), "utf8");

console.log(`Generated web content for ${books.length} books in ${publicDirectory}`);
