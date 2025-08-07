import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IndexSrtDto } from './dto/index-srt.dto';

@ApiTags('SRT')
@Controller('srt')
export class SrtController {
  @Post('index')
  @ApiOperation({ summary: 'Index SRT content' })
  index(@Body() body: IndexSrtDto) {
    return body.srt;
  }
}
