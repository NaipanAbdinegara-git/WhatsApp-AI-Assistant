import { MemoryEngine } from "./MemoryEngine.js";
import { ObsidianMemoryRepository } from "./ObsidianMemoryRepository.js";
import { ObsidianService } from "./ObsidianService.js";

export * from "./MemoryEngine.js";
export * from "./ObsidianMemoryRepository.js";
export * from "./ObsidianService.js";
export * from "./types.js";

const obsidianService = new ObsidianService(process.env.OBSIDIAN_VAULT_DIR ?? "vault");
const memoryRepository = new ObsidianMemoryRepository(obsidianService);

export const memoryEngine = new MemoryEngine(memoryRepository);
