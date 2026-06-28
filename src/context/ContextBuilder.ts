import type { BuiltContext, MemoryContextRepository } from "./types.js";

export class ContextBuilder {
  constructor(private readonly memoryRepository: MemoryContextRepository) {}

  async build(): Promise<BuiltContext> {
    const memory = (await this.memoryRepository.readAll()).trim();
    if (!memory) {
      return { text: "" };
    }

    return {
      text: `Memory:\n${memory}`
    };
  }
}
