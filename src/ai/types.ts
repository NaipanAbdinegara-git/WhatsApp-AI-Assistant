export type AIMessageRole = "system" | "user" | "assistant";

export type AIChatMessage = {
  role: AIMessageRole;
  content: string;
};

export type AIChatRequest = {
  messages: AIChatMessage[];
};

export type AIChatResponse = {
  text: string;
};

export interface AIProvider {
  chat(request: AIChatRequest): Promise<AIChatResponse>;
}

export type AIProviderName = "openrouter" | "nvidia";

export type AIProviderEntry = {
  name: AIProviderName;
  provider: AIProvider;
};

type AIProviderErrorParams = {
  transient: boolean;
  provider: AIProviderName;
  statusCode?: number;
  cause?: unknown;
};

export class AIProviderError extends Error {
  readonly transient: boolean;
  readonly provider: AIProviderName;
  readonly statusCode?: number;

  constructor(message: string, params: AIProviderErrorParams) {
    super(message, { cause: params.cause });
    this.name = "AIProviderError";
    this.transient = params.transient;
    this.provider = params.provider;
    this.statusCode = params.statusCode;
  }
}
