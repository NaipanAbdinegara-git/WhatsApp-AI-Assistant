import { ContextBuilder } from "./ContextBuilder.js";
import { MarkdownMemoryContextRepository } from "./MarkdownMemoryContextRepository.js";

export * from "./ContextBuilder.js";
export * from "./ContextStage.js";
export * from "./MarkdownMemoryContextRepository.js";
export * from "./types.js";

const memoryContextRepository = new MarkdownMemoryContextRepository(
  process.env.OBSIDIAN_VAULT_DIR ?? "vault"
);

export const contextBuilder = new ContextBuilder(memoryContextRepository);
