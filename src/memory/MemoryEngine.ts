import type { MemoryRepository, MemorySaveResult } from "./types.js";

const MEMORY_TRIGGERS = [/^ingat ya\s+(.+)$/i, /^catat ya\s+(.+)$/i, /^remember\s+(.+)$/i, /^note\s+(.+)$/i];

export class MemoryEngine {
  constructor(private readonly repository: MemoryRepository) {}

  async saveIfTriggered(text: string): Promise<MemorySaveResult> {
    const content = this.extractMemoryContent(text);
    if (!content) {
      return { saved: false };
    }

    const entry = {
      content,
      createdAt: new Date()
    };

    await this.repository.save(entry);
    return { saved: true, entry };
  }

  private extractMemoryContent(text: string): string | undefined {
    const normalized = text.trim();

    for (const trigger of MEMORY_TRIGGERS) {
      const match = normalized.match(trigger);
      const content = match?.[1]?.trim();
      if (content) {
        return content;
      }
    }

    return undefined;
  }
}
