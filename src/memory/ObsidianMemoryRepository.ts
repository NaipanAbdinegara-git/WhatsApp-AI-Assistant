import { ObsidianService } from "./ObsidianService.js";
import type { MemoryEntry, MemoryRepository } from "./types.js";

const MEMORY_INBOX_PATH = "Memory/inbox.md";
const MEMORY_INBOX_HEADER = "# Memory Log\n\n";

const normalizeContent = (content: string): string => content.replace(/\s+/g, " ").trim();

export class ObsidianMemoryRepository implements MemoryRepository {
  constructor(private readonly obsidian: ObsidianService) {}

  async save(entry: MemoryEntry): Promise<void> {
    const markdown = `* Time: ${entry.createdAt.toISOString()}\n  Content: ${normalizeContent(
      entry.content
    )}\n\n`;

    await this.obsidian.appendMarkdown(MEMORY_INBOX_PATH, MEMORY_INBOX_HEADER, markdown);
  }
}
