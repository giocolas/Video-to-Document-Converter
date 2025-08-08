import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IndexSrtDto } from './dto/index-srt.dto';
import { TokenizerService } from './services/tokenizer.service';

@ApiTags('SRT')
@Controller('srt')
export class SrtController {
  constructor(private readonly tokenizerService: TokenizerService) {}

  @Post('index')
  @ApiOperation({ summary: 'Index SRT content' })
  index(@Body() body: IndexSrtDto) {
    const tokens = this.tokenizerService.tokenize(body.srt);
    const compactedSrt = this.tokenizerService.toString(tokens);

    return {
      tokens,
      compactedSrt,
      srt: body.srt,
    };
  }
}
