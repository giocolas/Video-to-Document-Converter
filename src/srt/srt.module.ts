import { Module } from '@nestjs/common';
// import { SrtController } from './srt.controller';
import { OpenAIModule } from '../openai/openai.module';

@Module({
  imports: [OpenAIModule],
  // controllers: [SrtController],
})
export class SrtModule {}
