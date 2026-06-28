import type { ToolRegistry } from "../tools/ToolRegistry.js";
import type { ToolCallRequest, ToolExecutionResult, ToolHandlerMap } from "./types.js";

const TOOL_CALL_PATTERN = /\{\s*"tool"\s*:\s*"([^"]+)"\s*,\s*"arguments"\s*:\s*(\{[\s\S]*\})\s*\}/m;

const stripCodeFence = (text: string): string => {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced?.[1]?.trim() ?? trimmed;
};

const parseJsonObject = (text: string): ToolCallRequest | undefined => {
  const candidate = stripCodeFence(text);

  try {
    const parsed = JSON.parse(candidate) as Partial<ToolCallRequest>;
    if (typeof parsed.tool === "string") {
      return {
        tool: parsed.tool,
        arguments: parsed.arguments && typeof parsed.arguments === "object" ? parsed.arguments : {}
      };
    }
  } catch {
    const match = candidate.match(TOOL_CALL_PATTERN);
    if (match && match[1] && match[2]) {
      const tool = match[1];
      const rawArguments = match[2];
      try {
        const arguments_ = JSON.parse(rawArguments) as Record<string, unknown>;
        return { tool, arguments: arguments_ };
      } catch {
        return undefined;
      }
    }
  }

  return undefined;
};

export class ToolExecutor {
  constructor(
    private readonly registry: ToolRegistry,
    private readonly handlers: ToolHandlerMap
  ) {}

  parseToolCall(text: string): ToolCallRequest | undefined {
    return parseJsonObject(text);
  }

  async execute(request: ToolCallRequest): Promise<ToolExecutionResult> {
    const tool = this.registry.list().find((entry) => entry.name === request.tool);
    if (!tool) {
      return {
        tool: request.tool,
        ok: false,
        error: `Tool ${request.tool} tidak ditemukan di registry.`
      };
    }

    const handler = this.handlers[request.tool];
    if (!handler) {
      return {
        tool: request.tool,
        ok: false,
        error: `Tool ${request.tool} belum tersedia.`
      };
    }

    try {
      const result = await handler(request.arguments ?? {});
      return {
        tool: request.tool,
        ok: true,
        result
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown tool error";
      return {
        tool: request.tool,
        ok: false,
        error: message
      };
    }
  }
}
