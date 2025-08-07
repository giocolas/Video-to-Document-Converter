import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import openaiConfig, { openaiValidation } from './openai.config';
import { OpenAIController } from './openai.controller';
import { CompletionsService } from './services/completion.services';
import { EmbeddingsService } from './services/embeddings.services';

@Module({
  imports: [
    ConfigModule.forFeature(openaiConfig),
    ConfigModule.forFeature(openaiValidation),
  ],
  controllers: [OpenAIController],
  providers: [CompletionsService, EmbeddingsService],
  exports: [CompletionsService, EmbeddingsService],
})
export class OpenAIModule {}
