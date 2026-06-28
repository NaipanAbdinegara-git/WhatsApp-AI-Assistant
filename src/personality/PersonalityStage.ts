import type { PipelineContext, Stage } from "../assistant/pipeline/types.js";
import type { PersonalityBuilder } from "./PersonalityBuilder.js";

export class PersonalityStage implements Stage {
  constructor(private readonly personalityBuilder: PersonalityBuilder) {}

  async execute(context: PipelineContext): Promise<PipelineContext> {
    const personality = await this.personalityBuilder.build();
    context.personalityPrompt = personality.systemPrompt;
    return context;
  }
}
