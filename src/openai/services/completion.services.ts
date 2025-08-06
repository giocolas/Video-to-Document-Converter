import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { ChatCompletion } from 'openai/resources/chat/completions';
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

      this.logger.error(
        `OpenAI configuration is missing required variables: ${missingVars.join(', ')}`,
      );
      throw new Error('OpenAI configuration is missing');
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

  async exec(text: string): Promise<ChatCompletion> {
    this.logger.log('Starting completion request');
    this.logger.debug(`Request text length: ${text.length} characters`);

    try {
      const response = await this.client.chat.completions.create({
        model: `${this.model}`,
        messages: [{ role: 'user', content: text }],
      });

      this.logger.log('Completion request completed successfully');
      this.logger.debug(
        `Response received with ${response.choices.length} choices`,
      );

      return response as ChatCompletion;
    } catch (error) {
      this.logger.error('Error during completion request');
      throw error;
    }
  }
}
