import { Controller, Post, Body, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { CompletionsService } from '../services/completion.service';
import { EmbeddingsService } from '../services/embeddings.service';
import {
  CompletionRequestDto,
  CompletionResponseDto,
} from '../dto/completion.dto';
import {
  EmbeddingsRequestDto,
  EmbeddingsResponseDto,
} from '../dto/embeddings.dto';
import { PromptRequestDto, PromptResponseDto } from '../dto/prompt.dto';
import {
  Message,
  MessagePart,
  MessagePartialType,
  MessageRole,
} from '../dto/message.dto';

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
    examples: {
      'Simple completion': {
        summary: 'Basic text completion',
        description: 'Example of a simple text completion request',
        value: {
          text: 'Complete this sentence: The future of AI is',
          temperature: 0.7,
          max_tokens: 100,
        },
      },
      'Creative writing': {
        summary: 'Creative content generation',
        description:
          'Example for generating creative content with higher temperature',
        value: {
          text: 'Write a short story beginning: In a world where technology and nature coexist',
          temperature: 0.9,
          max_tokens: 200,
          top_p: 0.95,
        },
      },
      'Technical explanation': {
        summary: 'Technical content',
        description: 'Example for generating focused technical content',
        value: {
          text: 'Explain how machine learning algorithms work',
          temperature: 0.3,
          max_tokens: 150,
          frequency_penalty: 0.5,
        },
      },
      'With images': {
        summary: 'Image containing request',
        description: 'Example for processing a request that contains an image',
        value: {
          text: 'What is in this image?',
          images: [
            {
              data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAABQCAYAAABcbTqwAAAA1klEQVR4nO3Y2QrDIBAAQC39/1+2TwWxm8tIbZOZl6gIWciuR1ICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAriDPDoAupen7jhAo6bNYGOg5O4ALqBM0L4yVoB3194z3xEOnx+wA/lyd+FG/HYvmR0ncjkeFdyQeOimQMbZW+9w81+aPWPUVxiCOWGMs7QJ1e+2o9Y146KBAznkn+p47R1swR2wdndr3uYdwC/5STeYO8rvO7DgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADczwvoEykKIJm8ZQAAAABJRU5ErkJggg==',
              name: 'example.png',
            },
          ],
        },
      },
    },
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

    // Build the message array with images if provided:
    let userMessageContent: string | MessagePart[];
    if (request.images && request.images.length > 0) {
      const parts: MessagePart[] = [];
      for (const image of request.images) {
        if (image.name) {
          parts.push({
            type: MessagePartialType.TEXT,
            text: `Image: ${image.name}`,
          });
        }
        parts.push({
          type: MessagePartialType.IMAGE_URL,
          image_url: { url: image.data },
        });
      }
      parts.push({ type: MessagePartialType.TEXT, text: request.text });
      userMessageContent = parts;
    } else {
      userMessageContent = request.text;
    }

    const userMessage = this.completionsService.msg(
      MessageRole.USER,
      userMessageContent,
    );
    const messages: Message[] = [userMessage];

    const completion = await this.completionsService.exec(messages, {
      temperature: request.temperature,
      max_tokens: request.max_tokens,
      top_p: request.top_p,
      frequency_penalty: request.frequency_penalty,
      presence_penalty: request.presence_penalty,
    });
    return { completion: completion.choices[0].message.content || '' };
  }

  @Post('prompt')
  @ApiOperation({
    summary: 'Generate prompt-based text completion',
    description:
      'Generate a text completion using OpenAI API based on a customizable prompt template with variables',
  })
  @ApiBody({
    type: PromptRequestDto,
    description:
      'Request payload containing the prompt template to generate AI prompts',
    examples: {
      'Analysis prompt': {
        summary: 'Generate analytical prompt',
        description: 'Example for generating prompts for data analysis tasks',
        value: {
          text: 'Create a detailed prompt for analyzing {{data_type}} data to identify {{analysis_goal}}. The prompt should include specific instructions for methodology and expected output format.',
          variables: {
            data_type: 'customer behavior',
            analysis_goal: 'purchasing patterns and trends',
          },
          temperature: 0.3,
          max_tokens: 300,
        },
      },
      'Creative prompt': {
        summary: 'Generate creative writing prompt',
        description:
          'Example for generating prompts for creative content generation',
        value: {
          text: 'Generate a comprehensive prompt for creating {{content_type}} about {{topic}}. Include specific guidelines for tone, style, target audience, and key elements to cover.',
          variables: {
            content_type: 'a marketing campaign',
            topic: 'sustainable technology solutions',
          },
          temperature: 0.6,
          max_tokens: 350,
        },
      },
      'Image analysis prompt': {
        summary: 'Generate prompt for image analysis',
        description: 'Example for generating prompts that will analyze images',
        value: {
          text: 'Create a detailed prompt for analyzing the {{image_name}} to extract {{analysis_focus}}. The prompt should specify what details to look for and how to structure the analysis output.',
          variables: {
            image_name: 'uploaded diagram',
            analysis_focus: 'architectural components and their relationships',
          },
          images: [
            {
              data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAABQCAYAAABcbTqwAAAA1klEQVR4nO3Y2QrDIBAAQC39/1+2TwWxm8tIbZOZl6gIWciuR1ICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAriDPDoAupen7jhAo6bNYGOg5O4ALqBM0L4yVoB3194z3xEOnx+wA/lyd+FG/HYvmR0ncjkeFdyQeOimQMbZW+9w81+aPWPUVxiCOWGMs7QJ1e+2o9Y146KBAznkn+p47R1swR2wdndr3uYdwC/5STeYO8rvO7DgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADczwvoEykKIJm8ZQAAAABJRU5ErkJggg==',
              name: 'architecture-diagram.png',
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Prompt completion generated successfully',
    type: PromptResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid input data',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async prompt(@Body() request: PromptRequestDto): Promise<PromptResponseDto> {
    const completion = await this.completionsService.prompt(request.text, {
      variables: request.variables,
      images: request.images,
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
    examples: {
      'Simple text': {
        summary: 'Basic text embedding',
        description: 'Example of converting simple text to embeddings',
        value: {
          text: 'This is a sample text for embedding generation',
        },
      },
      'Technical content': {
        summary: 'Technical documentation',
        description: 'Example of embedding technical content',
        value: {
          text: 'Machine learning is a subset of artificial intelligence that focuses on algorithms that can learn from and make predictions on data',
        },
      },
      'Product description': {
        summary: 'E-commerce content',
        description: 'Example of embedding product information',
        value: {
          text: 'Premium wireless headphones with noise cancellation, 30-hour battery life, and superior sound quality',
        },
      },
    },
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
