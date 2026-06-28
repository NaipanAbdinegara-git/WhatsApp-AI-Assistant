import { AIGateway } from "./ai/gateway.js";
import { AIProviderError } from "./ai/types.js";
import type { AIChatRequest, AIChatResponse, AIProvider } from "./ai/types.js";
import { logger } from "./utils/logger.js";
import { startWhatsAppClient } from "./whatsapp/client.js";
import { toolExecutor } from "./toolcalling/index.js";

class MockProvider implements AIProvider {
  private cursor = 0;

  constructor(private readonly outcomes: Array<AIChatResponse | AIProviderError>) {}

  async chat(_request: AIChatRequest): Promise<AIChatResponse> {
    const current = this.outcomes[this.cursor];
    this.cursor += 1;

    if (!current) {
      throw new AIProviderError("Mock outcome habis.", {
        transient: false,
        provider: "openrouter"
      });
    }

    if (current instanceof AIProviderError) {
      throw current;
    }

    return current;
  }
}

const runGatewayScenarioTests = async (): Promise<void> => {
  const request = { messages: [{ role: "user" as const, content: "Halo" }] };

  const scenario1 = new AIGateway(
    [
      { name: "openrouter", provider: new MockProvider([{ text: "S1 primary success" }]) },
      { name: "nvidia", provider: new MockProvider([{ text: "S1 fallback should not run" }]) }
    ],
    { maxRetries: 2, requestTimeoutMs: 30000 }
  );
  const result1 = await scenario1.chat(request);
  logger.info(`Scenario 1 passed: ${result1.text}`);

  const scenario2 = new AIGateway(
    [
      {
        name: "openrouter",
        provider: new MockProvider([
          new AIProviderError("429 rate limit", {
            transient: true,
            provider: "openrouter",
            statusCode: 429
          }),
          { text: "S2 retry success" }
        ])
      }
    ],
    { maxRetries: 2, requestTimeoutMs: 30000 }
  );
  const result2 = await scenario2.chat(request);
  logger.info(`Scenario 2 passed: ${result2.text}`);

  const scenario3 = new AIGateway(
    [
      {
        name: "openrouter",
        provider: new MockProvider([
          new AIProviderError("500 upstream error", {
            transient: true,
            provider: "openrouter",
            statusCode: 500
          }),
          new AIProviderError("500 upstream error", {
            transient: true,
            provider: "openrouter",
            statusCode: 500
          }),
          new AIProviderError("500 upstream error", {
            transient: true,
            provider: "openrouter",
            statusCode: 500
          })
        ])
      },
      { name: "nvidia", provider: new MockProvider([{ text: "S3 fallback success" }]) }
    ],
    { maxRetries: 2, requestTimeoutMs: 30000 }
  );
  const result3 = await scenario3.chat(request);
  logger.info(`Scenario 3 passed: ${result3.text}`);

  const scenario4 = new AIGateway(
    [
      {
        name: "openrouter",
        provider: new MockProvider([
          new AIProviderError("429 rate limit", {
            transient: true,
            provider: "openrouter",
            statusCode: 429
          }),
          new AIProviderError("500 upstream error", {
            transient: true,
            provider: "openrouter",
            statusCode: 500
          }),
          new AIProviderError("500 upstream error", {
            transient: true,
            provider: "openrouter",
            statusCode: 500
          })
        ])
      },
      {
        name: "nvidia",
        provider: new MockProvider([
          new AIProviderError("NVIDIA unavailable", {
            transient: true,
            provider: "nvidia"
          }),
          new AIProviderError("NVIDIA unavailable", {
            transient: true,
            provider: "nvidia"
          }),
          new AIProviderError("NVIDIA unavailable", {
            transient: true,
            provider: "nvidia"
          })
        ])
      }
    ],
    { maxRetries: 2, requestTimeoutMs: 30000 }
  );

  try {
    await scenario4.chat(request);
    throw new Error("Scenario 4 gagal: seharusnya melempar friendly error.");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    if (!message.includes("Semua AI provider sedang tidak tersedia")) {
      throw error;
    }
    logger.info("Scenario 4 passed: friendly error returned.");
  }
};

const bootstrap = async (): Promise<void> => {
  if (process.argv.includes("gateway-test")) {
    logger.info("Menjalankan AI Gateway scenario tests...");
    await runGatewayScenarioTests();
    return;
  }

  if (process.argv.includes("tool-calling-test")) {
    logger.info("Menjalankan Tool Calling scenario tests...");
    await runToolCallingScenarioTests();
    return;
  }

  logger.info("Menjalankan WhatsApp bot...");
  await startWhatsAppClient();
};

const runToolCallingScenarioTests = async (): Promise<void> => {
  const toolCallExamples = [
    '{"tool": "calculator", "arguments": {"expression": "2 + 3"}}',
    '```json\n{"tool": "calculator", "arguments": {"expression": "10 * 5"}}\n```',
    '{"tool": "time", "arguments": {}}',
    '```\n{"tool": "calculator", "arguments": {"expression": "100 / 4"}}\n```'
  ];

  logger.info("Testing Tool Executor parseToolCall...");
  for (const example of toolCallExamples) {
    const parsed = toolExecutor.parseToolCall(example);
    if (!parsed) {
      throw new Error(`Gagal parse: ${example}`);
    }
    logger.info(`✓ Parsed: tool=${parsed.tool}, args=${JSON.stringify(parsed.arguments)}`);
  }

  logger.info("Testing Tool Execution...");
  const calcResult = await toolExecutor.execute({ tool: "calculator", arguments: { expression: "2 + 2" } });
  if (!calcResult.ok || calcResult.result !== "4") {
    throw new Error(`Calculator test gagal: ${JSON.stringify(calcResult)}`);
  }
  logger.info(`✓ Calculator: 2 + 2 = ${calcResult.result}`);

  const timeResult = await toolExecutor.execute({ tool: "time", arguments: {} });
  if (!timeResult.ok || !timeResult.result) {
    throw new Error(`Time tool test gagal: ${JSON.stringify(timeResult)}`);
  }
  logger.info(`✓ Time tool: ${timeResult.result}`);

  logger.info("Testing Tool Error Handling...");
  const errorResult = await toolExecutor.execute({ tool: "nonexistent", arguments: {} });
  if (errorResult.ok) {
    throw new Error("Seharusnya gagal untuk tool nonexistent");
  }
  logger.info(`✓ Error handling: ${errorResult.error}`);

  logger.info("✅ All Tool Calling tests passed!");
};

void bootstrap().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  logger.error(`Gagal menjalankan aplikasi: ${message}`);
  process.exit(1);
});
