import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProcessSrtDto } from '../dto/process-srt.dto';
import { ProcessFileDto } from '../dto/process-file.dto';
import { SrtOutputDto } from '../dto/srt-output.dto';
import { SRTService } from '../services/srt.service';

@ApiTags('SRT')
@Controller('srt')
export class SrtController {
  constructor(private readonly srtService: SRTService) {}

  @Post('index')
  @ApiOperation({ summary: 'Index SRT content' })
  async index(@Body() body: ProcessSrtDto): Promise<SrtOutputDto> {
    return this.srtService.processSrt(body);
  }

  @Post('file')
  @ApiOperation({ summary: 'Index SRT content by file name' })
  async indexFile(@Body() body: ProcessFileDto): Promise<SrtOutputDto> {
    return this.srtService.processFile(body);
  }
}
