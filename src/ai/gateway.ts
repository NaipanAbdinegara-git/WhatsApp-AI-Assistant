import { logger } from "../utils/logger.js";
import type { AIChatRequest, AIChatResponse, AIProviderEntry, AIProviderName } from "./types.js";
import { AIProviderError } from "./types.js";

type AIGatewayConfig = {
  maxRetries: number;
  requestTimeoutMs: number;
};

const FRIENDLY_ERROR_MESSAGE =
  "Semua AI provider sedang tidak tersedia. Silakan coba lagi beberapa saat lagi.";

const BASE_BACKOFF_MS = 500;

const sleep = async (ms: number): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, ms));
};

const normalizeError = (error: unknown, provider: AIProviderName): AIProviderError => {
  if (error instanceof AIProviderError) {
    return error;
  }

  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    const hasTimeout = message.includes("timeout");
    const hasNetworkIssue =
      message.includes("network") ||
      message.includes("fetch failed") ||
      message.includes("econn") ||
      message.includes("enotfound") ||
      message.includes("socket");
    const has429 = message.includes("429");
    const has500 = message.includes("500");

    return new AIProviderError(error.message, {
      transient: hasTimeout || hasNetworkIssue || has429 || has500,
      provider,
      cause: error
    });
  }

  return new AIProviderError("Unknown provider error", {
    transient: false,
    provider,
    cause: error
  });
};

const withTimeout = async <T>(
  promise: Promise<T>,
  timeoutMs: number,
  provider: AIProviderName
): Promise<T> => {
  const timeoutPromise = new Promise<never>((_, reject) => {
    const timer = setTimeout(() => {
      reject(
        new AIProviderError(`Request timeout setelah ${timeoutMs}ms`, {
          transient: true,
          provider
        })
      );
    }, timeoutMs);

    promise.finally(() => clearTimeout(timer)).catch(() => undefined);
  });

  return Promise.race([promise, timeoutPromise]);
};

export class AIGateway {
  constructor(
    private readonly providers: AIProviderEntry[],
    private readonly config: AIGatewayConfig
  ) {}

  async chat(request: AIChatRequest): Promise<AIChatResponse> {
    const errors: string[] = [];

    for (let providerIndex = 0; providerIndex < this.providers.length; providerIndex += 1) {
      const current = this.providers[providerIndex];
      if (!current) {
        continue;
      }
      const hasNextProvider = providerIndex < this.providers.length - 1;

      logger.info(`Using provider: ${current.name}`);

      for (let attempt = 0; attempt <= this.config.maxRetries; attempt += 1) {
        try {
          return await withTimeout(
            current.provider.chat(request),
            this.config.requestTimeoutMs,
            current.name
          );
        } catch (error) {
          const normalizedError = normalizeError(error, current.name);
          const attemptNumber = attempt + 1;
          const canRetry = normalizedError.transient && attempt < this.config.maxRetries;

          errors.push(`${current.name}: ${normalizedError.message}`);

          if (canRetry) {
            const retryCount = attempt + 1;
            const backoffMs = BASE_BACKOFF_MS * 2 ** attempt;
            logger.warn(`Retry ${retryCount} - ${current.name} dalam ${backoffMs}ms`);
            await sleep(backoffMs);
            continue;
          }

          logger.warn(
            `${current.name} gagal pada percobaan ${attemptNumber}: ${normalizedError.message}`
          );

          if (hasNextProvider) {
            const nextProvider = this.providers[providerIndex + 1];
            if (nextProvider) {
              logger.warn(`Switching provider: ${nextProvider.name}`);
            }
          }
          break;
        }
      }
    }

    logger.error(`All providers failed: ${errors.join(" | ")}`);
    throw new Error(FRIENDLY_ERROR_MESSAGE);
  }
}
