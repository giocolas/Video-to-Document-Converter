import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';
import { OpenAIModule } from './openai/openai.module';
// import { SrtModule } from './srt/srt.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    HealthModule,
    OpenAIModule,
    /*, SrtModule */
  ],
})
export class AppModule {}
