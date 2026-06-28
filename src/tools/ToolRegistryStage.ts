import type { PipelineContext, Stage } from "../assistant/pipeline/types.js";
import type { ToolRegistry } from "./ToolRegistry.js";

export class ToolRegistryStage implements Stage {
  constructor(private readonly toolRegistry: ToolRegistry) {}

  async execute(context: PipelineContext): Promise<PipelineContext> {
    context.toolRegistryPrompt = this.toolRegistry.buildSystemPrompt();
    return context;
  }
}
