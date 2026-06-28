import type { AIGateway } from "../ai/gateway.js";
import type { AssistantMessageInput, AssistantMessageOutput } from "./types.js";
import { Pipeline } from "./pipeline/Pipeline.js";
import { ValidationStage } from "./pipeline/stages/ValidationStage.js";
import { MemoryStage } from "./pipeline/stages/MemoryStage.js";
import { AIStage } from "./pipeline/stages/AIStage.js";
import { memoryEngine } from "../memory/index.js";
import { contextBuilder, ContextStage } from "../context/index.js";
import { personalityBuilder, PersonalityStage } from "../personality/index.js";
import { conversationMemory, ConversationStage } from "../conversation/index.js";
import { toolRegistry, ToolRegistryStage } from "../tools/index.js";
import { createToolCallingStage } from "../toolcalling/index.js";

export class Assistant {
  private readonly pipeline: Pipeline;

  constructor(private readonly aiGateway: AIGateway) {
    this.pipeline = new Pipeline([
      new ValidationStage(),
      new ContextStage(contextBuilder),
      new MemoryStage(memoryEngine),
      new ConversationStage(conversationMemory),
      new PersonalityStage(personalityBuilder),
      new ToolRegistryStage(toolRegistry),
      new AIStage(this.aiGateway),
      createToolCallingStage(this.aiGateway)
    ]);
  }

  async handleMessage(input: AssistantMessageInput): Promise<AssistantMessageOutput> {
    const context = { input };
    const result = await this.pipeline.run(context);

    if (!result.output) {
      throw new Error("Pipeline selesai tanpa menghasilkan output.");
    }

    return result.output;
  }
}
