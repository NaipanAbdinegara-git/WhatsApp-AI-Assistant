import type { Stage, PipelineContext } from "../types.js";

export class ValidationStage implements Stage {
  async execute(context: PipelineContext): Promise<PipelineContext> {
    const { input } = context;
    if (!input || typeof input.text !== "string" || input.text.trim() === "") {
      throw new Error("Input text tidak valid.");
    }
    return context;
  }
}
