import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export type TextMark = "bold" | "italic" | "code" | "superscript" | "subscript";
export type TextRun = { text: string; marks?: TextMark[]; href?: string };
export type BookListItem = { marker?: string; text: string; runs?: TextRun[] };
export type BookBlock = {
  sequenceNo?: number;
  blockType?: string;
  text?: string;
  runs?: TextRun[];
  items?: BookListItem[];
  listType?: "ordered" | "unordered";
  pdfPage?: number;
  printedPage?: number;
};
export type BookSection = { sectionNo?: number; slug?: string; title?: string; titleRuns?: TextRun[]; blocks?: BookBlock[] };
export type BookSectionSummary = Pick<BookSection, "sectionNo" | "slug" | "title" | "titleRuns"> & { index: number; file: string; continuationFiles?: string[] };
export type BookManifest = { slug: string; title: string; sections: BookSectionSummary[] };
export type Book = {
  slug: string;
  title: string;
  display?: boolean;
  author?: string;
  language?: string;
  subtitle?: string;
  pageCount?: number;
  toc?: { title?: string; printedPage?: number }[];
  sections?: BookSection[];
};

const booksDirectories = [
  path.join(process.cwd(), "content/books"),
  path.join(process.cwd(), "content/published-books"),
];

function readBooksFrom(directory: string): Book[] {
  return readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(readFileSync(path.join(directory, file), "utf8")) as Book)
    .filter((book) => book.slug && book.title && book.display !== false);
}

export function getBooks(): Book[] {
  const seenSlugs = new Set<string>();
  return booksDirectories.flatMap(readBooksFrom)
    .filter((book) => {
      if (seenSlugs.has(book.slug)) return false;
      seenSlugs.add(book.slug);
      return true;
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function getBook(slug: string): Book | undefined {
  for (const directory of booksDirectories) {
    const candidate = path.join(directory, `${slug}.json`);
    if (existsSync(candidate)) {
      const book = JSON.parse(readFileSync(candidate, "utf8")) as Book;
      if (book.slug === slug && book.display !== false) return book;
    }
  }
  return getBooks().find((book) => book.slug === slug);
}

export function getBookManifest(slug: string): BookManifest | undefined {
  const manifestPath = path.join(process.cwd(), "public/book-data", slug, "manifest.json");
  if (existsSync(manifestPath)) {
    return JSON.parse(readFileSync(manifestPath, "utf8")) as BookManifest;
  }

  const book = getBook(slug);
  if (!book) return undefined;
  return {
    slug: book.slug,
    title: book.title,
    sections: (book.sections ?? []).map((section, index) => ({
      index,
      sectionNo: section.sectionNo,
      slug: section.slug,
      title: section.title,
      titleRuns: section.titleRuns,
      file: `sections/${String(index + 1).padStart(3, "0")}.json`,
    })),
  };
}

function firstSectionText(section?: BookSection): string | undefined {
  return section?.blocks?.find((block) => block.text?.trim())?.text;
}

export function getBookDescription(book: Book): string {
  const sections = book.sections ?? [];
  const text = firstSectionText(sections[1]) ?? firstSectionText(sections[0]);
  return text?.replace(/\s+/g, " ").trim().slice(0, 150) || `${book.language || "A treasured work"} · ${book.pageCount ? `${book.pageCount} pages` : "Read in the library"}`;
}

export function getBookCover(book: Book): string | undefined {
  return existsSync(path.join(process.cwd(), "content/covers", `${book.slug}.png`))
    ? `/covers/${book.slug}.png`
    : undefined;
}
