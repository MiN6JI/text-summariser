import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

// which folders each role can read
const ACCESS: Record<string, string[]> = {
  employee: ["public"],
  hr: ["public", "hr"],
  legal: ["public", "legal"],
  leadership: ["public", "hr", "legal", "confidential", "restricted"],
};

export async function loadDocs(role: string, employeeId: string) {
  const { companyDataDir } = useRuntimeConfig();
  if (!companyDataDir) throw new Error("Company data folder is not set");

  const folders = [...(ACCESS[role] ?? [])];

  if (role === "hr" || role === "leadership") {
    const ids = await readdir(join(companyDataDir, "employees"));
    folders.push(
      ...ids.filter((id) => /^E\d{3}$/.test(id)).map((id) => `employees/${id}`),
    );
  } else if (/^E\d{3}$/.test(employeeId)) {
    folders.push(`employees/${employeeId}`); // only their own records
  }

  let text = "";
  for (const folder of folders) {
    const dir = join(companyDataDir, folder);
    for (const file of await readdir(dir)) {
      if (!file.endsWith(".md")) continue;
      text += `\n## ${folder}/${file}\n${await readFile(join(dir, file), "utf-8")}`;
    }
  }
  return text;
}
