import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import srtConfig, { srtValidation } from './srt.config';
import { OpenAIModule } from '../openai';
import { SrtController } from './controllers/srt.controller';
import { TokenizerService } from './services/tokenizer.service';
import { PromptsService } from './services/prompts.service';
import { SRTService } from './services/srt.service';
import { OutService } from './services/out.service';

@Module({
  imports: [
    ConfigModule.forFeature(srtConfig),
    ConfigModule.forRoot(srtValidation),
    OpenAIModule,
  ],
  controllers: [SrtController],
  providers: [TokenizerService, PromptsService, SRTService, OutService],
})
export class SrtModule {}
