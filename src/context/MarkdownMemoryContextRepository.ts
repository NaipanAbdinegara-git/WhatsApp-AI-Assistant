import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { MemoryContextRepository } from "./types.js";

const MEMORY_INBOX_PATH = "Memory/inbox.md";

export class MarkdownMemoryContextRepository implements MemoryContextRepository {
  constructor(private readonly vaultRoot: string = "vault") {}

  async readAll(): Promise<string> {
    try {
      return await readFile(join(this.vaultRoot, MEMORY_INBOX_PATH), "utf8");
    } catch {
      return "";
    }
  }
}
