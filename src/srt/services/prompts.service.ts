import { Injectable } from '@nestjs/common';
import { CompletionsService } from '../../openai';

@Injectable()
export class PromptsService {
  constructor(private readonly completionsService: CompletionsService) {}

  /**
   * Execute prompt and return their results as JSON objects
   * @param message The message to prompt the AI with
   * @param variables The variables to pass to the AI
   * @returns The response from the AI
   */
  async asJson<T>(message: string, variables: Record<string, any>): Promise<T> {
    const [data] = await this.completionsService.jsonPrompt<T>(message, {
      variables,
    });

    return data;
  }

  /**
   * Execute multiple prompts and return their results as JSON objects
   * @param prompts The list of prompts to execute
   * @param variables The variables to pass to the AI
   * @returns The responses from the AI as an array of JSON objects
   */
  async asManyJson<T extends Record<string, any>[]>(
    prompts: string[],
    variables: Record<string, any>,
  ): Promise<T> {
    const res = await Promise.all(
      prompts.map((prompt) =>
        this.completionsService.jsonPrompt(prompt, {
          variables,
        }),
      ),
    );

    return res.map((r) => r[0]) as T;
  }
}
