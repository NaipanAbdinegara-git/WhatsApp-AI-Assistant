import type { Stage, PipelineContext } from "../types.js";
import type { AIGateway } from "../../../ai/gateway.js";
import type { AIChatMessage } from "../../../ai/types.js";

export class AIStage implements Stage {
  constructor(private readonly aiGateway: AIGateway) {}

  async execute(context: PipelineContext): Promise<PipelineContext> {
    if (context.output) {
      return context;
    }

    const messages: AIChatMessage[] = [];

    if (context.personalityPrompt) {
      messages.push({ role: "system", content: String(context.personalityPrompt) });
    }

    if (context.systemContext) {
      messages.push({ role: "system", content: String(context.systemContext) });
    }

    if (context.conversationContext) {
      messages.push({ role: "system", content: String(context.conversationContext) });
    }

    if (context.toolRegistryPrompt) {
      messages.push({ role: "system", content: String(context.toolRegistryPrompt) });
    }

    messages.push({ role: "user", content: context.input.text });

    const response = await this.aiGateway.chat({ messages });

    context.aiDraft = response.text;

    return context;
  }
}
