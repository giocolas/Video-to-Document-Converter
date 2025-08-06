import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';
import { OpenAIModule } from './openai/openai.module';

@Module({
  imports: [ConfigModule.forRoot(), HealthModule, OpenAIModule],
})
export class AppModule {}
