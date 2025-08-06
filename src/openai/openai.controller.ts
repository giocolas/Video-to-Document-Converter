import { Controller, Post, Body, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { CompletionsService } from './services/completion.services';
import { EmbeddingsService } from './services/embeddings.services';
import {
  CompletionRequestDto,
  CompletionResponseDto,
} from './dto/completion.dto';
import {
  EmbeddingsRequestDto,
  EmbeddingsResponseDto,
} from './dto/embeddings.dto';

@ApiTags('OpenAI')
@Controller('openai')
export class OpenAIController {
  private readonly logger = new Logger(OpenAIController.name);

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
    this.logger.log('Received completion request');
    this.logger.debug(`Completion request: ${JSON.stringify(request)}`);

    const completion = await this.completionsService.exec(request.text);
    const result = { completion: completion.choices[0].message.content || '' };

    this.logger.log('Completion request processed successfully');
    return result;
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
    this.logger.log('Received embeddings request');
    this.logger.debug(`Embeddings request: ${JSON.stringify(request)}`);

    const embeddings = await this.embeddingsService.exec(request.text);
    const result = { embeddings: embeddings.data[0].embedding };

    this.logger.log('Embeddings request processed successfully');
    return result;
  }
}
