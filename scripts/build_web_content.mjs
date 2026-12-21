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

function sectionSummary(section, index) {
  return {
    index,
    sectionNo: section.sectionNo,
    slug: section.slug,
    title: section.title,
    titleRuns: section.titleRuns,
    file: `sections/${String(index + 1).padStart(3, "0")}.json`,
  };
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
  const summaries = sections.map(sectionSummary);

  for (let sectionIndex = 0; sectionIndex < sections.length; sectionIndex += 1) {
    const file = summaries[sectionIndex].file;
    fs.writeFileSync(
      path.join(bookDirectory, file),
      JSON.stringify(sections[sectionIndex]),
      "utf8",
    );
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
