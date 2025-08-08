import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IndexSrtDto } from '../dto/index-srt.dto';
import { TokenizerService } from '../services/tokenizer.service';
import { PromptsService } from '../services/prompts.service';

@ApiTags('SRT')
@Controller('srt')
export class SrtController {
  constructor(
    private readonly tokenizerService: TokenizerService,
    private readonly promptsService: PromptsService,
  ) {}

  @Post('index')
  @ApiOperation({ summary: 'Index SRT content' })
  async index(@Body() body: IndexSrtDto) {
    const tokens = this.tokenizerService.tokenize(body.srt);
    const compactedSrt = this.tokenizerService.toString(tokens);

    const promptResult = await this.promptsService.analyzeSRT({
      srt: compactedSrt,
    });

    return {
      result: promptResult,
      tokens,
      compactedSrt,
      srt: body.srt,
    };
  }
}
