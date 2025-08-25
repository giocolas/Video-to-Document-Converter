import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';
import { OpenAIModule } from './openai/openai.module';
import { SrtModule } from './srt/srt.module';
import { PromptsModule } from './prompts/prompts.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    HealthModule,
    OpenAIModule,
    SrtModule,
    PromptsModule,
  ],
})
export class AppModule {}
