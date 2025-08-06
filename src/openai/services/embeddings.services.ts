import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { CreateEmbeddingResponse } from 'openai/resources/embeddings';
import { OpenAIVariables } from '../openai.validation';

@Injectable()
export class EmbeddingsService {
  private readonly logger = new Logger(EmbeddingsService.name);
  private readonly client: InstanceType<typeof OpenAI>;

  private readonly model: string;

  constructor(private readonly configService: ConfigService<OpenAIVariables>) {
    this.logger.log('Initializing OpenAI Embeddings Service');

    const host = this.configService.get<string>('OPENAI_HOST');
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    const path = this.configService.get<string>('OPENAI_EMBEDDINGS_PATH');
    const apiVersion = this.configService.get<string>(
      'OPENAI_EMBEDDINGS_API_VERSION',
    );
    const model = this.configService.get<string>('OPENAI_EMBEDDINGS_MODEL');

    if (!host || !apiKey || !path || !apiVersion || !model) {
      const missingVars: string[] = [];
      if (!host) missingVars.push('OPENAI_HOST');
      if (!apiKey) missingVars.push('OPENAI_API_KEY');
      if (!path) missingVars.push('OPENAI_EMBEDDINGS_PATH');
      if (!apiVersion) missingVars.push('OPENAI_EMBEDDINGS_API_VERSION');
      if (!model) missingVars.push('OPENAI_EMBEDDINGS_MODEL');

      this.logger.error(
        `OpenAI configuration is missing required variables: ${missingVars.join(', ')}`,
      );
      throw new Error('OpenAI configuration is missing');
    }

    this.client = new OpenAI({
      apiKey,
      baseURL: `${host}${path}`,
      defaultQuery: {
        'api-version': `${apiVersion}`,
      },
    });
    this.model = model;

    this.logger.log(
      `OpenAI Embeddings Service initialized successfully with model: ${model}`,
    );
  }

  async exec(text: string): Promise<CreateEmbeddingResponse> {
    this.logger.log('Starting embeddings request');
    this.logger.debug(`Request text length: ${text.length} characters`);

    try {
      const response = (await this.client.embeddings.create({
        model: `${this.model}`,
        input: text,
      })) as CreateEmbeddingResponse;

      this.logger.log('Embeddings request completed successfully');
      this.logger.debug(
        `Response received with ${response.data.length} embeddings`,
      );

      return response;
    } catch (error) {
      this.logger.error('Error during embeddings request', error);
      throw error;
    }
  }
}
