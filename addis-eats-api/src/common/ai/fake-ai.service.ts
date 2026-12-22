
import { Injectable, Logger } from '@nestjs/common';
import { AiService } from './ai.service';
import { CompletionInput, CompletionResult } from './ai.types';

@Injectable()
export class FakeAiService implements AiService {
  private readonly logger = new Logger(FakeAiService.name);

  async complete(input: CompletionInput): Promise<CompletionResult> {
    const startTime = Date.now();

    this.logger.log('Fake AI completion started');

    // Deterministic response for support-message triage.
    const message = input.user.toLowerCase();

    let category = 'OTHER';

    if (
      message.includes('never arrived') ||
      message.includes('not arrived') ||
      message.includes('delivery') ||
      message.includes('late') ||
      message.includes('did not arrive')
    ) {
      category = 'DELIVERY_FAILURE';
    } else if (
      message.includes('cold') ||
      message.includes('bad food') ||
      message.includes('quality') ||
      message.includes('spoiled')
    ) {
      category = 'FOOD_QUALITY';
    } else if (
      message.includes('payment') ||
      message.includes('charged') ||
      message.includes('telebirr') ||
      message.includes('refund') ||
      message.includes('money')
    ) {
      category = 'PAYMENT';
    } else if (
      message.includes('account') ||
      message.includes('password') ||
      message.includes('phone number')
    ) {
      category = 'ACCOUNT';
    }

    const result: CompletionResult = {
      text: JSON.stringify({
        category,
        urgency: category === 'DELIVERY_FAILURE' ? 'HIGH' : 'LOW',
      }),
      promptTokens: Math.ceil(input.system.length / 4),
      completionTokens: 15,
    };

    const latency = Date.now() - startTime;

    this.logger.log(
      `Fake AI completed in ${latency}ms | ` +
      `inTok=${result.promptTokens} | ` +
      `outTok=${result.completionTokens}`,
    );

    return result;
  }
}
