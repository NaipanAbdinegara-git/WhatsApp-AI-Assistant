import { AIGateway } from "./gateway.js";
import { createAIProviders } from "./provider.js";
import type { AIProvider, AIProviderName } from "./types.js";

class AIService {
  constructor(private readonly provider: AIProvider) {}

  async chat(message: string): Promise<string> {
    const response = await this.provider.chat({
      messages: [{ role: "user", content: message }]
    });
    return response.text;
  }
}

const parseProvider = (value: string | undefined, key: string): AIProviderName => {
  const normalized = (value ?? "").toLowerCase();
  if (normalized === "openrouter" || normalized === "nvidia") {
    return normalized;
  }
  throw new Error(`${key} harus bernilai 'openrouter' atau 'nvidia'.`);
};

const parsePositiveInt = (value: string | undefined, fallback: number, key: string): number => {
  if (!value) {
    return fallback;
  }
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`${key} harus berupa angka >= 0.`);
  }
  return parsed;
};

const primaryProvider = parseProvider(process.env.AI_PROVIDER ?? "openrouter", "AI_PROVIDER");
const fallbackProvider = process.env.AI_FALLBACK_PROVIDER
  ? parseProvider(process.env.AI_FALLBACK_PROVIDER, "AI_FALLBACK_PROVIDER")
  : primaryProvider === "openrouter"
    ? "nvidia"
    : "openrouter";

const providerOrder: AIProviderName[] =
  primaryProvider === fallbackProvider
    ? [primaryProvider]
    : [primaryProvider, fallbackProvider];

const maxRetries = parsePositiveInt(process.env.MAX_RETRIES, 2, "MAX_RETRIES");
const requestTimeoutSeconds = parsePositiveInt(process.env.REQUEST_TIMEOUT, 30, "REQUEST_TIMEOUT");

const providers = createAIProviders({
  providerOrder,
  openRouterApiKey: process.env.OPENROUTER_API_KEY,
  openRouterModel: process.env.OPENROUTER_MODEL,
  nvidiaApiKey: process.env.NVIDIA_API_KEY,
  nvidiaModel: process.env.NVIDIA_MODEL,
  nvidiaBaseUrl: process.env.NVIDIA_BASE_URL
});

export const gateway = new AIGateway(providers, {
  maxRetries,
  requestTimeoutMs: requestTimeoutSeconds * 1000
});

const aiProvider: AIProvider = {
  chat: (request) => gateway.chat(request)
};

export const ai = new AIService(aiProvider);
