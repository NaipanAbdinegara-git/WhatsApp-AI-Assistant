import type { ToolDefinition } from "./types.js";

export class ToolRegistry {
  constructor(private readonly tools: ToolDefinition[]) {}

  list(): ToolDefinition[] {
    return [...this.tools];
  }

  buildSystemPrompt(): string {
    const lines = this.tools.map(
      (tool) => `* ${tool.name}: ${tool.description} Input: ${tool.input}. Output: ${tool.output}.`
    );

    return [
      "Available Tools:",
      lines.join("\n"),
      "",
      "If you need a tool, respond with exactly one JSON object in this format:",
      `{"tool":"calculator","arguments":{"expression":"25*40"}}`,
      "Only one tool call per request.",
      "If no tool is needed, answer normally."
    ].join("\n");
  }
}
