import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPublishedBookJson, slugify } from "./published-book-json.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(repoRoot, "content", "published-books");

const editions = [
  {
    slug: "addawatul-makkiyyah-english",
    title: "Addawlatul Makkiyyah",
    subtitle: "English Translation",
    author: "Imam Ahmad Raza Khan Barelvi",
    language: "English",
    manuscript: "publishing/addawatul-makkiyyah-english-json/manuscript",
  },
  {
    slug: "shifa-shareef-english",
    title: "Shifa Shareef",
    subtitle: "English Translation",
    author: "Imam Qadi Iyad",
    language: "English",
    manuscript: "publishing/shifa-shareef-english/manuscript",
  },
  {
    slug: "ikhteyarate-mustafa-english",
    title: "The Power of the Last Prophet",
    subtitle: "English Translation",
    author: "Imran Raza Attari",
    language: "English",
    manuscript: "publishing/ikhteyarate-mustafa-english/manuscript",
  },
  {
    slug: "ikhteyarate-mustafa-hindi",
    title: "Ikhteyarate Mustafa",
    subtitle: "Hindi Transliteration",
    author: "Imran Raza Attari",
    language: "Hindi",
    manuscript: "publishing/ikhteyarate-mustafa-hindi/manuscript",
  },
  {
    slug: "bahare-shariat-easy-roman-urdu",
    title: "Bahaare Shariat",
    subtitle: "Easy Roman Urdu",
    author: "Sadr-ush-Shariah",
    language: "Roman Urdu",
    manuscript: "publishing/bahar-e-shariat-easy-roman-urdu/manuscript",
  },
  {
    slug: "mirat-ul-manajih-easy-roman-urdu",
    title: "Mirat-ul-Manajih",
    subtitle: "Easy Roman Urdu",
    author: "Mufti Ahmad Yar Khan Naeemi",
    language: "Roman Urdu",
    manuscript: "publishing/mirat-ul-manajih-easy-roman-urdu/manuscript",
  },
  {
    slug: "muntakhab-ahadees-english",
    title: "Muntakhab Ahadees",
    subtitle: "English Translation",
    author: "Jamaat-e-Islami",
    language: "English",
    manuscript: "publishing/muntakhab-ahadees-english/manuscript",
  },
  {
    slug: "siratul-jinan-easy-roman-urdu",
    title: "Siratul Jinan",
    subtitle: "Easy Roman Urdu",
    author: "Mufti Qasim Attari",
    language: "Roman Urdu",
    manuscript: "publishing/siratul-jinan-easy-roman-urdu/manuscript",
  },
  {
    slug: "siratul-jinan-english",
    title: "Siratul Jinan",
    subtitle: "English Translation",
    author: "Mufti Qasim Attari",
    language: "English",
    manuscript: "publishing/siratul-jinan-english/manuscript",
  },
  {
    slug: "siratul-jinan-al-fatihah-english",
    title: "Siratul Jinan — Surah Al-Fatihah",
    subtitle: "English Translation",
    author: "Mufti Qasim Attari",
    language: "English",
    manuscript: "publishing/siratul-jinan-english/manuscript/12-surah-al-fatihah/01-surah-al-fatihah-english-01.md",
  },
  {
    slug: "tadbir-e-falah-w-najat-w-islah-english",
    title: "Tadbir-e-Falah wa Najat wa Islah",
    subtitle: "English Translation",
    author: "Maktaba-tul-Madina",
    language: "English",
    manuscript: "publishing/tadbir-e-falah-w-najat-w-islah/english/manuscript",
  },
  {
    slug: "tadbir-e-falah-w-najat-w-islah-easy-roman-urdu",
    title: "Tadbir-e-Falah wa Najat wa Islah",
    subtitle: "Easy Roman Urdu",
    author: "Maktaba-tul-Madina",
    language: "Roman Urdu",
    manuscript: "publishing/tadbir-e-falah-w-najat-w-islah/easy-roman-urdu/manuscript",
  },
  {
    slug: "tawakkul-roman",
    title: "Tawakkul",
    subtitle: "The Missing Peace in the Journey of Life",
    author: "Shaykh Faheem",
    language: "Roman Urdu",
    manuscript: "publishing/tawakkul-the-missing-peace/manuscript",
  },
];

async function markdownFiles(directory) {
  if (directory.endsWith(".md")) return [directory];
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(fullPath));
    else if (entry.isFile() && entry.name.endsWith(".md") && !/^(README|MIGRATION_STATUS)(\.md)?$/i.test(entry.name)) files.push(fullPath);
  }
  return files;
}

async function buildEdition(edition) {
  const manuscriptDirectory = path.join(repoRoot, edition.manuscript);
  const files = await markdownFiles(manuscriptDirectory);
  if (!files.length) throw new Error(`No manuscript Markdown found for ${edition.slug}`);

  const sources = [];
  for (const file of files) {
    const relativeSource = path.relative(repoRoot, file).split(path.sep).join("/");
    let markdown = await readFile(file, "utf8");
    if (edition.contentStart) {
      const start = markdown.indexOf(edition.contentStart);
      if (start < 0) throw new Error(`Could not find content start marker in ${relativeSource}`);
      markdown = markdown.slice(start);
    }
    if (edition.contentEnd) {
      const end = markdown.indexOf(edition.contentEnd);
      if (end >= 0) markdown = markdown.slice(0, end);
    }
    if (edition.prependMarkdown) markdown = `${edition.prependMarkdown}${markdown}`;
    sources.push({
      sourceFile: relativeSource,
      slug: slugify(path.basename(file, ".md")),
      fallbackTitle: path.basename(file, ".md").replace(/^\d+-/, "").replaceAll("-", " "),
      markdown,
    });
  }

  const book = buildPublishedBookJson({
    slug: edition.slug,
    title: edition.title,
    subtitle: edition.subtitle,
    author: edition.author,
    language: edition.language,
    sources,
  });
  await writeFile(path.join(outputDirectory, `${edition.slug}.json`), `${JSON.stringify(book)}\n`, "utf8");
  console.log(`${edition.slug}: ${book.sections.length} manuscript files → sections`);
}

await mkdir(outputDirectory, { recursive: true });
const requestedSlugs = process.argv.slice(2);
const selectedEditions = requestedSlugs.length
  ? editions.filter((edition) => requestedSlugs.includes(edition.slug))
  : editions;
const unknownSlugs = requestedSlugs.filter((slug) => !editions.some((edition) => edition.slug === slug));
if (unknownSlugs.length) throw new Error(`Unknown edition slug(s): ${unknownSlugs.join(", ")}`);
for (const edition of selectedEditions) await buildEdition(edition);
