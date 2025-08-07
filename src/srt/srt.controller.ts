import { Controller, Post, Body, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { CompletionsService } from '../openai/services/completion.services';
import { EmbeddingsService } from '../openai/services/embeddings.services';
import {
  CompletionRequestDto,
  CompletionResponseDto,
} from '../openai/dto/completion.dto';
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import {
  EmbeddingsRequestDto,
  EmbeddingsResponseDto,
} from '../openai/dto/embeddings.dto';

@ApiTags('SRT')
@Controller('srt')
export class SrtController {
  private readonly logger = new Logger(SrtController.name);

  constructor(
    private readonly completionsService: CompletionsService,
    private readonly embeddingsService: EmbeddingsService,
  ) {}

  @Post('completion')
  @ApiOperation({
    summary: 'Generate text completion',
    description:
      'Generate a text completion using OpenAI API based on the provided input text',
  })
  @ApiBody({
    type: CompletionRequestDto,
    description: 'Request payload containing the text to be completed',
  })
  @ApiResponse({
    status: 201,
    description: 'Text completion generated successfully',
    type: CompletionResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid input data',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async complete(
    @Body() request: CompletionRequestDto,
  ): Promise<CompletionResponseDto> {
    this.logger.debug(`Completion request: ${JSON.stringify(request)}`);

    const messages: ChatCompletionMessageParam[] = [
      this.completionsService.user(request.text),
    ];

    const completion = await this.completionsService.exec(messages, {
      temperature: request.temperature,
      max_tokens: request.max_tokens,
      top_p: request.top_p,
      frequency_penalty: request.frequency_penalty,
      presence_penalty: request.presence_penalty,
    });
    return { completion: completion.choices[0].message.content || '' };
  }

  @Post('embeddings')
  @ApiOperation({
    summary: 'Generate text embeddings',
    description: 'Convert input text to numerical embeddings using OpenAI API',
  })
  @ApiBody({
    type: EmbeddingsRequestDto,
    description:
      'Request payload containing the text to be converted to embeddings',
  })
  @ApiResponse({
    status: 201,
    description: 'Text embeddings generated successfully',
    type: EmbeddingsResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid input data',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async embed(
    @Body() request: EmbeddingsRequestDto,
  ): Promise<EmbeddingsResponseDto> {
    this.logger.debug(`Embeddings request: ${JSON.stringify(request)}`);

    const embeddings = await this.embeddingsService.exec(request.text);
    return { embeddings: embeddings.data[0].embedding };
  }
}
