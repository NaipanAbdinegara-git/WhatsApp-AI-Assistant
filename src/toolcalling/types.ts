export type ToolCallRequest = {
  tool: string;
  arguments?: Record<string, unknown>;
};

export type ToolExecutionResult = {
  tool: string;
  ok: boolean;
  result?: string;
  error?: string;
};

export type ToolHandler = (arguments_: Record<string, unknown>) => Promise<string> | string;

export type ToolHandlerMap = Record<string, ToolHandler>;
