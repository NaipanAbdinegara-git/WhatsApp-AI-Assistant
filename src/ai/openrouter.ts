import { AIProviderError } from "./types.js";
import type { AIChatRequest, AIChatResponse, AIProvider } from "./types.js";

type OpenRouterChoice = {
  message?: {
    content?: string;
  };
};

type OpenRouterResponse = {
  choices?: OpenRouterChoice[];
};

export class OpenRouterProvider implements AIProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model: string
  ) {}

  async chat(request: AIChatRequest): Promise<AIChatResponse> {
    let response: Response;
    try {
      response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: request.messages
        })
      });
    } catch (error) {
      throw new AIProviderError("OpenRouter network error", {
        transient: true,
        provider: "openrouter",
        cause: error
      });
    }

    if (!response.ok) {
      const body = await response.text();
      const transient = response.status === 429 || response.status >= 500;
      throw new AIProviderError(`OpenRouter request gagal (${response.status}): ${body}`, {
        transient,
        provider: "openrouter",
        statusCode: response.status
      });
    }

    const data = (await response.json()) as OpenRouterResponse;
    const text = data.choices?.[0]?.message?.content?.trim();

    if (!text) {
      throw new AIProviderError("OpenRouter response tidak memiliki konten jawaban.", {
        transient: false,
        provider: "openrouter"
      });
    }

    return { text };
  }
}
