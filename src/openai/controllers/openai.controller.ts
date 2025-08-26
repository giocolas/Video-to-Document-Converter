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
      'Generate a text completion using OpenAI API based on a customizable prompt template with variables. ' +
      'The template can contain variables in the format {{variable}} that will be replaced with values provided in the variables object. ' +
      'This endpoint is ideal for generating structured and repeatable content.',
  })
  @ApiBody({
    type: PromptRequestDto,
    description:
      'Request payload containing the prompt template to be completed',
    examples: {
      'Article summary': {
        summary: 'Generate a summary',
        description: 'Example for generating a personalized summary of a topic',
        value: {
          text: 'Write a summary of {{topic}} in {{language}} with a {{style}} style of about {{length}} words',
          variables: {
            topic: 'artificial intelligence',
            language: 'English',
            style: 'professional',
            length: '200',
          },
          temperature: 0.7,
          max_tokens: 300,
        },
      },
      'Professional email': {
        summary: 'Create business email',
        description: 'Example for generating a personalized professional email',
        value: {
          text: 'Write a professional email to {{recipient}} about {{subject}}. The tone should be {{tone}}.',
          variables: {
            recipient: 'the development team',
            subject: 'the new software release',
            tone: 'formal but friendly',
          },
          temperature: 0.5,
          max_tokens: 250,
        },
      },
      'Product description': {
        summary: 'Marketing description',
        description:
          'Example for generating a product description for e-commerce',
        value: {
          text: 'Create an engaging description for {{product}} targeted at {{target}}. Highlight the benefits {{benefits}}.',
          variables: {
            product: 'Android smartphone',
            target: 'young professionals',
            benefits: 'productivity, elegant design, long battery life',
          },
          temperature: 0.8,
          max_tokens: 200,
        },
      },
      'With images': {
        summary: 'Image containing request',
        description: 'Example for processing a request that contains an image',
        value: {
          text: 'What is in this {{text}}?',
          variables: {
            text: 'image',
          },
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
    description: 'Prompt completion generated successfully',
    type: PromptResponseDto,
    content: {
      'application/json': {
        examples: {
          'Generated summary': {
            summary: 'Example of AI summary',
            value: {
              completion:
                'Artificial intelligence represents one of the most significant innovations of our time. This technology promises to revolutionize numerous sectors, from industrial automation to personalized medicine. Modern AI is based on machine learning and deep learning algorithms that allow systems to learn autonomously from data.',
            },
          },
          'Generated email': {
            summary: 'Example of professional email',
            value: {
              completion:
                'Subject: New Software Release\n\nDear development team,\n\nI hope this email finds you well. I am writing to update you on our new software release, which represents an important milestone for our project. Thank you for your commitment and dedication.\n\nBest regards',
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid input data',
    content: {
      'application/json': {
        examples: {
          'Missing template': {
            summary: 'Missing prompt template',
            value: {
              statusCode: 400,
              message: ['text should not be empty'],
              error: 'Bad Request',
            },
          },
          'Missing variables': {
            summary: 'Missing variables object',
            value: {
              statusCode: 400,
              message: ['variables should not be empty'],
              error: 'Bad Request',
            },
          },
          'Invalid parameters': {
            summary: 'Temperature parameter out of range',
            value: {
              statusCode: 400,
              message: ['temperature must not be greater than 2'],
              error: 'Bad Request',
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    content: {
      'application/json': {
        examples: {
          'OpenAI error': {
            summary: 'OpenAI API call error',
            value: {
              statusCode: 500,
              message: 'Error during OpenAI API call',
              error: 'Internal Server Error',
            },
          },
        },
      },
    },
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
