import { AIGateway } from "../ai/gateway.js";
import { toolRegistry } from "../tools/index.js";
import { ToolCallingStage } from "./ToolCallingStage.js";
import { ToolExecutor } from "./ToolExecutor.js";
import type { ToolHandlerMap } from "./types.js";

const safeCalculate = (expression: string): string => {
  const trimmed = expression.trim();
  if (!trimmed) {
    throw new Error("Expression wajib diisi.");
  }

  if (!/^[0-9+\-*/().%\s]+$/.test(trimmed)) {
    throw new Error("Expression mengandung karakter tidak valid.");
  }

  const result = Function(`"use strict"; return (${trimmed});`)();
  if (typeof result !== "number" || !Number.isFinite(result)) {
    throw new Error("Hasil kalkulasi tidak valid.");
  }

  return String(result);
};

const defaultToolHandlers: ToolHandlerMap = {
  calculator(arguments_) {
    const expressionValue = arguments_.expression ?? arguments_.input ?? arguments_.query;
    if (typeof expressionValue !== "string") {
      throw new Error("calculator membutuhkan argument expression.");
    }

    return safeCalculate(expressionValue);
  },
  time() {
    return new Date().toLocaleString();
  }
};

export * from "./ToolCallingStage.js";
export * from "./ToolExecutor.js";
export * from "./types.js";

export const toolExecutor = new ToolExecutor(toolRegistry, defaultToolHandlers);

export const createToolCallingStage = (aiGateway: AIGateway): ToolCallingStage => {
  return new ToolCallingStage(toolExecutor, aiGateway);
};
