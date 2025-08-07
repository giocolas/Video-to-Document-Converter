import { Module } from '@nestjs/common';
import { OpenAIModule } from '../openai/openai.module';
import { SrtController } from './srt.controller';
import { TokenizerService } from './services/tokenizer.service';

@Module({
  imports: [OpenAIModule],
  controllers: [SrtController],
  providers: [TokenizerService],
})
export class SrtModule {}
