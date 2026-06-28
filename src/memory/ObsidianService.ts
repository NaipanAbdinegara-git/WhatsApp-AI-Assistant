import { mkdir, readFile, writeFile, appendFile } from "node:fs/promises";
import { dirname, join } from "node:path";

export class ObsidianService {
  constructor(private readonly vaultRoot: string = "vault") {}

  async appendMarkdown(relativePath: string, initialContent: string, content: string): Promise<void> {
    const filePath = join(this.vaultRoot, relativePath);
    await mkdir(dirname(filePath), { recursive: true });

    try {
      await readFile(filePath, "utf8");
    } catch {
      await writeFile(filePath, initialContent, "utf8");
    }

    await appendFile(filePath, content, "utf8");
  }
}
