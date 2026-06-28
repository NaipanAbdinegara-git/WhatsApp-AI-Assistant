import type { PipelineContext, Stage } from "./types.js";

export class Pipeline {
  constructor(private readonly stages: Stage[]) {}

  async run(context: PipelineContext): Promise<PipelineContext> {
    let currentContext = context;
    for (const stage of this.stages) {
      currentContext = await stage.execute(currentContext);
    }
    return currentContext;
  }
}
