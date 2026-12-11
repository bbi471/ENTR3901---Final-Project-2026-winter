import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = resolve(scriptDirectory, "..");
const repositoryDirectory = resolve(projectDirectory, "..");
const fixtureDirectory = resolve(projectDirectory, "src/data/generated");

await mkdir(fixtureDirectory, { recursive: true });

for (const name of ["games.json", "taxonomy.json", "feedback.json"]) {
  await copyFile(
    resolve(repositoryDirectory, "data", name),
    resolve(fixtureDirectory, name),
  );
}

console.log("Synchronized synthetic catalog and feedback fixtures.");
