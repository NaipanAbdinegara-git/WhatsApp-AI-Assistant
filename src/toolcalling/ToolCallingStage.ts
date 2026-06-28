import type { AIGateway } from "../ai/gateway.js";
import type { AIChatMessage } from "../ai/types.js";
import type { PipelineContext, Stage } from "../assistant/pipeline/types.js";
import type { ToolExecutor } from "./ToolExecutor.js";

const buildMessages = (context: PipelineContext): AIChatMessage[] => {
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

  return messages;
};

const buildFinalMessages = (
  context: PipelineContext,
  toolCallText: string,
  toolResultText: string
): AIChatMessage[] => {
  const messages = buildMessages(context);

  messages.push({ role: "assistant", content: toolCallText });
  messages.push({
    role: "system",
    content:
      "Tool already executed. Use the tool result below to answer the user directly. Do not request more tools.\n" +
      toolResultText
  });

  return messages;
};

const formatToolResult = (
  toolName: string,
  execution: { ok: boolean; result?: string; error?: string }
): string => {
  if (execution.ok) {
    return [
      "Tool Execution Result:",
      `Tool: ${toolName}`,
      "Status: success",
      `Result: ${execution.result ?? ""}`
    ].join("\n");
  }

  return [
    "Tool Execution Result:",
    `Tool: ${toolName}`,
    "Status: failed",
    `Error: ${execution.error ?? "Unknown tool error"}`
  ].join("\n");
};

export class ToolCallingStage implements Stage {
  constructor(
    private readonly toolExecutor: ToolExecutor,
    private readonly aiGateway: AIGateway
  ) {}

  async execute(context: PipelineContext): Promise<PipelineContext> {
    const draft = context.aiDraft;
    if (typeof draft !== "string" || draft.trim() === "") {
      throw new Error("AI draft tidak tersedia untuk tool calling.");
    }

    const toolCall = this.toolExecutor.parseToolCall(draft);
    if (!toolCall) {
      context.output = { reply: draft };
      await this.rememberConversation(context, draft);
      return context;
    }

    const execution = await this.toolExecutor.execute(toolCall);
    const toolResultText = formatToolResult(toolCall.tool, execution);
    const finalResponse = await this.aiGateway.chat({
      messages: buildFinalMessages(context, draft, toolResultText)
    });

    context.output = {
      reply: finalResponse.text
    };

    await this.rememberConversation(context, finalResponse.text);
    return context;
  }

  private async rememberConversation(context: PipelineContext, reply: string): Promise<void> {
    if (typeof context.rememberConversation === "function") {
      await context.rememberConversation(reply);
    }
  }
}
