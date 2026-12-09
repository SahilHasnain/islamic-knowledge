#!/usr/bin/env node
// Snapshot the English kalam fields from the records actually imported by the app.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const appRoot = process.argv[2] || "D:/Projects/kalam-e-raza";
const output = process.argv[3] || path.join(__dirname, "..", "source", "english-kalam", "app-rendered-english-kalams.json");
const indexPath = path.join(appRoot, "src", "data", "index.ts");
const indexSource = fs.readFileSync(indexPath, "utf8");
const modulePaths = [...indexSource.matchAll(/from\s+"@\/src\/data\/merged\/([^"\n]+)"/g)].map((match) => match[1]);

function loadKalam(modulePath) {
  const file = path.join(appRoot, "src", "data", "merged", `${modulePath}.ts`);
  const source = fs.readFileSync(file, "utf8")
    .replace(/^import type[^\n]*\n/m, "")
    .replace("const kalam: Kalam = {", "const kalam = {")
    .replace("export default kalam;", "module.exports = kalam;");
  const module = { exports: {} };
  vm.runInNewContext(source, { module }, { filename: file });
  return module.exports;
}

const kalams = modulePaths.map((modulePath) => ({ modulePath, kalam: loadKalam(modulePath) }))
  .filter(({ kalam }) => kalam.titleEn || kalam.versesEn?.length)
  .map(({ modulePath, kalam }) => ({
    id: kalam.id,
    sourceModule: `src/data/merged/${modulePath}.ts`,
    poetNameEn: kalam.poetNameEn,
    titleEn: kalam.titleEn,
    versesEn: kalam.versesEn || [],
  }));

fs.mkdirSync(path.dirname(output), { recursive: true });
const lines = ["{", `  "appSource": ${JSON.stringify("src/data/index.ts + src/data/merged/*.ts")},`, `  "englishKalamCount": ${kalams.length},`, '  "kalams": ['];
lines.push(...kalams.map((kalam, index) => `    ${JSON.stringify(kalam)}${index < kalams.length - 1 ? "," : ""}`));
lines.push("  ]", "}");
fs.writeFileSync(output, `${lines.join("\n")}\n`, "utf8");
console.log(`Exported ${kalams.length} app-rendered English kalams to ${output}`);
