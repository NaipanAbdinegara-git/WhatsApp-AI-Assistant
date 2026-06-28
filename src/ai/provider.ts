import { NvidiaProvider } from "./nvidia.js";
import { OpenRouterProvider } from "./openrouter.js";
import type { AIProvider, AIProviderEntry, AIProviderName } from "./types.js";

type AIProviderConfig = {
  providerOrder: AIProviderName[];
  openRouterApiKey?: string;
  openRouterModel?: string;
  nvidiaApiKey?: string;
  nvidiaModel?: string;
  nvidiaBaseUrl?: string;
};

const requireEnv = (value: string | undefined, key: string): string => {
  if (!value) {
    throw new Error(`Environment variable ${key} wajib diisi.`);
  }
  return value;
};

const createProviderByName = (name: AIProviderName, config: AIProviderConfig): AIProvider => {
  if (name === "openrouter") {
    return new OpenRouterProvider(
      requireEnv(config.openRouterApiKey, "OPENROUTER_API_KEY"),
      requireEnv(config.openRouterModel, "OPENROUTER_MODEL")
    );
  }

  return new NvidiaProvider(
    requireEnv(config.nvidiaApiKey, "NVIDIA_API_KEY"),
    requireEnv(config.nvidiaModel, "NVIDIA_MODEL"),
    config.nvidiaBaseUrl ?? "https://integrate.api.nvidia.com"
  );
};

export const createAIProviders = (config: AIProviderConfig): AIProviderEntry[] => {
  return config.providerOrder.map((name) => ({
    name,
    provider: createProviderByName(name, config)
  }));
};
