import { AIProviderError } from "./types.js";
import type { AIChatRequest, AIChatResponse, AIProvider } from "./types.js";

type NvidiaChoice = {
  message?: {
    content?: string;
  };
};

type NvidiaResponse = {
  choices?: NvidiaChoice[];
};

export class NvidiaProvider implements AIProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model: string,
    private readonly baseUrl: string
  ) {}

  async chat(request: AIChatRequest): Promise<AIChatResponse> {
    const endpoint = `${this.baseUrl.replace(/\/$/, "")}/v1/chat/completions`;

    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: request.messages,
          stream: false
        })
      });
    } catch (error) {
      throw new AIProviderError("NVIDIA network error", {
        transient: true,
        provider: "nvidia",
        cause: error
      });
    }

    if (!response.ok) {
      const body = await response.text();
      const transient = response.status === 429 || response.status >= 500;
      throw new AIProviderError(`NVIDIA request gagal (${response.status}): ${body}`, {
        transient,
        provider: "nvidia",
        statusCode: response.status
      });
    }

    const data = (await response.json()) as NvidiaResponse;
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) {
      throw new AIProviderError("NVIDIA response tidak memiliki konten jawaban.", {
        transient: false,
        provider: "nvidia"
      });
    }

    return { text };
  }
}
