import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PromptsController } from './controllers/prompts.controller';
import { PromptsService } from './services/prompts.service';

@Module({
  imports: [ConfigModule],
  controllers: [PromptsController],
  providers: [PromptsService],
})
export class PromptsModule {}
