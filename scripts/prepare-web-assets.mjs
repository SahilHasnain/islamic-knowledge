import { cp, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(repositoryRoot, "content", "covers");
const destination = path.join(repositoryRoot, "public", "covers");

await mkdir(destination, { recursive: true });
if (existsSync(source)) {
  await cp(source, destination, { recursive: true });
}

