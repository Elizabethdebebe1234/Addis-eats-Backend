import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import OpenAI from "openai";
import { AiService } from "./ai.service";
import { CompletionInput, CompletionResult } from "./ai.types";

@Injectable()
export class OpenAiService implements AiService {
  private readonly logger = new Logger(OpenAiService.name);
  private client?: OpenAI;

  constructor(private readonly configService: ConfigService) {}

  private getClient(): OpenAI {
    if (this.client) {
      return this.client;
    }

    const apiKey = this.configService.get<string>("OPENAI_API_KEY");

    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    this.client = new OpenAI({
      apiKey,
      timeout: 10_000,
      maxRetries: 0,
    });

    return this.client;
  }

  async complete(input: CompletionInput): Promise<CompletionResult> {
    const client = this.getClient();
    const model =
      this.configService.get<string>("OPENAI_MODEL") || "gpt-4o-mini";

    const maxAttempts = 3;
    const startTime = Date.now();

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await client.chat.completions.create({
          model,
          messages: [
            { role: "system", content: input.system },
            { role: "user", content: input.user },
          ],
          temperature: input.temperature ?? 0,
          max_tokens: input.maxTokens,
        });

        const result: CompletionResult = {
          text: response.choices[0]?.message?.content ?? "",
          promptTokens: response.usage?.prompt_tokens ?? 0,
          completionTokens: response.usage?.completion_tokens ?? 0,
        };

        const latency = Date.now() - startTime;

        this.logger.log(
          `OpenAI completed | latency=${latency}ms | ` +
            `inTok=${result.promptTokens} | ` +
            `outTok=${result.completionTokens} | ` +
            `attempt=${attempt}`,
        );

        return result;
      } catch (error: unknown) {
        const status =
          typeof error === "object" && error !== null && "status" in error
            ? Number((error as { status?: number }).status)
            : undefined;

        const retryable =
          status === 429 ||
          (status !== undefined && status >= 500 && status < 600);

        if (!retryable || attempt === maxAttempts) {
          this.logger.error(
            `OpenAI request failed | status=${status ?? "unknown"} | attempt=${attempt}`,
          );
          throw error;
        }

        this.logger.warn(
          `OpenAI temporary error | status=${status} | retry=${attempt}/${maxAttempts - 1}`,
        );

        await new Promise((resolve) =>
          setTimeout(resolve, 500 * attempt),
        );
      }
    }

    throw new Error("OpenAI request failed after all retry attempts");
  }
}