import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import {
  ChatCompletion,
  ChatCompletionMessageParam,
  ChatCompletionCreateParamsNonStreaming,
} from 'openai/resources/chat/completions';
import { OpenAIVariables } from '../openai.validation';

@Injectable()
export class CompletionsService {
  private readonly logger = new Logger(CompletionsService.name);
  private readonly client: InstanceType<typeof OpenAI>;

  private readonly model: string;

  constructor(private readonly configService: ConfigService<OpenAIVariables>) {
    this.logger.log('Initializing OpenAI Completions Service');

    const host = this.configService.get<string>('OPENAI_HOST');
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    const path = this.configService.get<string>('OPENAI_COMPLETION_PATH');
    const apiVersion = this.configService.get<string>(
      'OPENAI_COMPLETION_API_VERSION',
    );
    const model = this.configService.get<string>('OPENAI_COMPLETION_MODEL');

    if (!host || !apiKey || !path || !apiVersion || !model) {
      const missingVars: string[] = [];
      if (!host) missingVars.push('OPENAI_HOST');
      if (!apiKey) missingVars.push('OPENAI_API_KEY');
      if (!path) missingVars.push('OPENAI_COMPLETION_PATH');
      if (!apiVersion) missingVars.push('OPENAI_COMPLETION_API_VERSION');
      if (!model) missingVars.push('OPENAI_COMPLETION_MODEL');

      throw new Error(
        `OpenAI configuration is missing required variables: ${missingVars.join(', ')}`,
      );
    }

    this.client = new OpenAI({
      apiKey: apiKey,
      baseURL: `${host}${path}`,
      defaultQuery: {
        'api-version': `${apiVersion}`,
      },
    });
    this.model = model;

    this.logger.log(
      `OpenAI Completions Service initialized successfully with model: ${model}`,
    );
  }

  system(content: string): ChatCompletionMessageParam {
    return { role: 'system' as const, content };
  }

  user(content: string): ChatCompletionMessageParam {
    return { role: 'user' as const, content };
  }

  assistant(content: string): ChatCompletionMessageParam {
    return { role: 'assistant' as const, content };
  }

  async exec(
    messages: ChatCompletionMessageParam[],
    options?: Omit<
      ChatCompletionCreateParamsNonStreaming,
      'model' | 'messages'
    >,
  ): Promise<ChatCompletion> {
    const payload = {
      ...options,
      model: `${this.model}`,
      messages,
    };

    this.logger.debug(
      `Starting completion request: ${JSON.stringify(payload)}`,
    );

    try {
      const response = await this.client.chat.completions.create(payload);

      this.logger.debug(
        `Response received with ${response.choices.length} choices`,
      );

      return response as ChatCompletion;
    } catch (error) {
      throw new Error(`Error during completion request: ${error}`);
    }
  }
}
