import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

export async function loadDocs() {
  const { companyDataDir } = useRuntimeConfig();
  if (!companyDataDir) throw new Error("Company data folder is not set");

  const entries = await readdir(companyDataDir, {
    recursive: true,
    withFileTypes: true,
  });

  let text = "";
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
    const path = join(entry.parentPath, entry.name);
    text += `\n## ${relative(companyDataDir, path)}\n${await readFile(path, "utf-8")}`;
  }

  if (!text) throw new Error("No .md files found in the company data folder");
  return text;
}
