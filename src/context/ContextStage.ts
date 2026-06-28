import type { PipelineContext, Stage } from "../assistant/pipeline/types.js";
import type { ContextBuilder } from "./ContextBuilder.js";

export class ContextStage implements Stage {
  constructor(private readonly contextBuilder: ContextBuilder) {}

  async execute(context: PipelineContext): Promise<PipelineContext> {
    const builtContext = await this.contextBuilder.build();
    if (builtContext.text) {
      context.systemContext = builtContext.text;
    }

    return context;
  }
}
