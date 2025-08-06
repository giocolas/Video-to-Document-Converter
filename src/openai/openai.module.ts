import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import openaiConfig, { openaiValidation } from './openai.config';
import { CompletionsService } from './services/completion.services';
import { EmbeddingsService } from './services/embeddings.services';

@Module({
  imports: [
    ConfigModule.forFeature(openaiConfig),
    ConfigModule.forFeature(openaiValidation),
  ],
  providers: [CompletionsService, EmbeddingsService],
  exports: [CompletionsService, EmbeddingsService],
})
export class OpenAIModule {}
