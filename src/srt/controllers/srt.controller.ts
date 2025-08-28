import {
  Body,
  Controller,
  Post,
  Headers,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiTags,
  ApiConsumes,
  ApiBody,
  ApiResponse,
} from '@nestjs/swagger';
import { ProcessSrtDto } from '../dto/process-srt.dto';
import { ProcessFileDto } from '../dto/process-file.dto';
import { SrtOutputDto } from '../dto/srt-output.dto';
import { SRTService } from '../services/srt.service';

@ApiTags('SRT')
@Controller('srt')
export class SrtController {
  constructor(private readonly srtService: SRTService) {}

  @Post('index')
  @ApiOperation({
    summary: 'Index SRT content',
    description: 'Supports JSON and text/plain content types',
  })
  @ApiConsumes('application/json', 'text/plain')
  @ApiBody({
    description: 'SRT content in various formats',
    examples: {
      'application/json': {
        value: {
          srt: '1\n00:00:00,000 --> 00:00:05,000\nWelcome to our video tutorial',
          vocabulary:
            '## Technical Vocabulary\n- **Tutorial**: Educational content',
        },
      },
      'text/plain': {
        value:
          '1\n00:00:00,000 --> 00:00:05,000\nWelcome to our video tutorial',
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'SRT content processed successfully',
    type: SrtOutputDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid input data',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async index(
    @Body() body: any,
    @Headers('content-type') contentType?: string,
  ): Promise<SrtOutputDto> {
    const lowerContentType = contentType?.toLowerCase() || '';

    // Handle text/plain
    if (lowerContentType.includes('text/plain')) {
      console.debug(`typeof body: ${typeof body}`);
      if (typeof body !== 'string') {
        throw new BadRequestException(
          'Expected plain text content for text/plain content-type',
        );
      }

      const processSrtDto: ProcessSrtDto = {
        srt: body,
      };

      return this.srtService.processSrt(processSrtDto);
    }

    // Handle application/json (default behavior)
    if (!body || typeof body !== 'object') {
      throw new BadRequestException('Invalid JSON body');
    }

    // Cast to ProcessSrtDto to access properties safely
    const bodyAsDto = body as ProcessSrtDto;

    if (!bodyAsDto.srt) {
      throw new BadRequestException('SRT content is required');
    }

    const processSrtDto: ProcessSrtDto = {
      srt: String(bodyAsDto.srt),
      vocabulary: bodyAsDto.vocabulary
        ? String(bodyAsDto.vocabulary)
        : undefined,
    };

    return this.srtService.processSrt(processSrtDto);
  }

  @Post('file')
  @ApiOperation({ summary: 'Index SRT content by file name' })
  @ApiResponse({
    status: 201,
    description: 'SRT file processed successfully',
    type: SrtOutputDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid input data',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async indexFile(@Body() body: ProcessFileDto): Promise<SrtOutputDto> {
    return this.srtService.processFile(body);
  }
}
