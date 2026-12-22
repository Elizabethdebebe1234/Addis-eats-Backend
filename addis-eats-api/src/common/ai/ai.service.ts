
import { CompletionInput, CompletionResult } from './ai.types';

export interface AiService {
  complete(input: CompletionInput): Promise<CompletionResult>;
}
