
import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { AI_SERVICE } from '../common/ai/ai.constants';
import type { AiService } from '../common/ai/ai.service';
import { CompletionResult } from '../common/ai/ai.types';

import {
  TriageResultDto,
  TRIAGE_CATEGORIES,
} from './dto/triage-result.dto';

import { readFileSync } from 'fs';
import { join } from 'path';

@Injectable()
export class SupportService {
  private readonly logger = new Logger(SupportService.name);
  private readonly systemPrompt: string;

  constructor(
    @Inject(AI_SERVICE)
    private readonly aiService: AiService,
  ) {
    this.systemPrompt = readFileSync(
      join(process.cwd(), 'prompts', 'triage.system.md'),
      'utf8',
    );
  }

  async triage(message: string): Promise<TriageResultDto> {
    // Remove phone-like numbers before sending text to the AI provider.
    const sanitizedMessage = message.replace(
      /(?:\+?\d[\d\s().-]{7,}\d)/g,
      '[REDACTED PHONE NUMBER]',
    );

    try {
      const result: CompletionResult = await this.aiService.complete({
        system: this.systemPrompt,
        user: sanitizedMessage,
        maxTokens: 40,
        temperature: 0,
      });

      const parsed = JSON.parse(result.text);

      const triage = plainToInstance(TriageResultDto, parsed);

      const errors = await validate(triage);

      if (errors.length > 0) {
        this.logger.warn('AI returned an invalid triage result; using fallback');
        return this.fallback();
      }

      if (!TRIAGE_CATEGORIES.includes(triage.category)) {
        this.logger.warn('AI returned an unknown category; using fallback');
        return this.fallback();
      }

      return triage;
    } catch {
      this.logger.warn('AI triage failed; using fallback');
      return this.fallback();
    }
  }

  private fallback(): TriageResultDto {
    return {
      category: 'OTHER',
      urgency: 'LOW',
    };
  }
}
