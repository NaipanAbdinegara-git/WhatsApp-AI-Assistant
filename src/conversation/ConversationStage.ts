import type { PipelineContext, Stage } from "../assistant/pipeline/types.js";
import type { ConversationMemory } from "./ConversationMemory.js";

export class ConversationStage implements Stage {
  constructor(private readonly conversationMemory: ConversationMemory) {}

  async execute(context: PipelineContext): Promise<PipelineContext> {
    const userId = this.conversationMemory.getUserId(context.input.sender);
    const conversationContext = await this.conversationMemory.getContext(userId);

    if (conversationContext) {
      context.conversationContext = conversationContext;
    }

    context.rememberConversation = async (assistantReply: string): Promise<void> => {
      await this.conversationMemory.remember(userId, "user", context.input.text);
      await this.conversationMemory.remember(userId, "assistant", assistantReply);
    };

    return context;
  }
}
