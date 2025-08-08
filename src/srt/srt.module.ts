import { Module } from '@nestjs/common';
import { OpenAIModule } from '../openai';
import { SrtController } from './controllers/srt.controller';
import { TokenizerService } from './services/tokenizer.service';
import { PromptsService } from './services/prompts.service';

@Module({
  imports: [OpenAIModule],
  controllers: [SrtController],
  providers: [TokenizerService, PromptsService],
})
export class SrtModule {}
