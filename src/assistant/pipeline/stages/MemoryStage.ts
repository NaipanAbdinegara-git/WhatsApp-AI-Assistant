import { logger } from "../../../utils/logger.js";
import type { MemoryEngine } from "../../../memory/index.js";
import type { PipelineContext, Stage } from "../types.js";

export class MemoryStage implements Stage {
  constructor(private readonly memoryEngine: MemoryEngine) {}

  async execute(context: PipelineContext): Promise<PipelineContext> {
    try {
      await this.memoryEngine.saveIfTriggered(context.input.text);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown memory error";
      logger.warn(`Memory save gagal: ${message}`);
    }

    return context;
  }
}
