import { Test, TestingModule } from '@nestjs/testing';
import { ChatCompletion } from 'openai/resources/chat/completions';
import { CreateEmbeddingResponse } from 'openai/resources/embeddings';
import { OpenAIController } from './openai.controller';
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
import { ImageDto } from '../dto/image.dto';
import { MessagePart, MessagePartialType } from '../dto/message.dto';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';

describe('OpenAIController', () => {
  let controller: OpenAIController;
  let completionsService: CompletionsService;
  let embeddingsService: EmbeddingsService;

  // Mock data with proper types
  const mockCompletionResponse: ChatCompletion = {
    id: 'test-id',
    object: 'chat.completion',
    created: Date.now(),
    model: 'test-model',
    choices: [
      {
        index: 0,
        message: {
          role: 'assistant',
          content: 'This is a test completion response',
          refusal: null,
        },
        logprobs: null,
        finish_reason: 'stop',
      },
    ],
    usage: {
      prompt_tokens: 10,
      completion_tokens: 20,
      total_tokens: 30,
    },
  };

  const mockEmbeddingsResponse: CreateEmbeddingResponse = {
    object: 'list',
    data: [
      {
        object: 'embedding',
        index: 0,
        embedding: [0.1, 0.2, 0.3, 0.4, 0.5],
      },
    ],
    model: 'test-model',
    usage: {
      prompt_tokens: 5,
      total_tokens: 5,
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OpenAIController],
      providers: [
        {
          provide: CompletionsService,
          useValue: {
            exec: jest.fn(),
            prompt: jest.fn(),
            msg: jest
              .fn()
              .mockImplementation((role: string, content: string | any[]) => ({
                role,
                content,
              })),
            usrMsg: jest.fn().mockImplementation((content: string) => ({
              role: 'user' as const,
              content,
            })),
            sysMsg: jest.fn().mockImplementation((content: string) => ({
              role: 'system' as const,
              content,
            })),
            assistantMsg: jest.fn().mockImplementation((content: string) => ({
              role: 'assistant' as const,
              content,
            })),
          },
        },
        {
          provide: EmbeddingsService,
          useValue: {
            exec: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<OpenAIController>(OpenAIController);
    completionsService = module.get<CompletionsService>(CompletionsService);
    embeddingsService = module.get<EmbeddingsService>(EmbeddingsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('complete', () => {
    it('should return completion response when valid request is provided', async () => {
      const request: CompletionRequestDto = {
        text: 'Test input text',
      };
      const expectedResponse: CompletionResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'exec')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.complete(request);

      const execSpy = jest.spyOn(completionsService, 'exec');
      expect(execSpy).toHaveBeenCalledWith(
        [{ role: 'user', content: request.text }],
        {
          temperature: undefined,
          max_tokens: undefined,
          top_p: undefined,
          frequency_penalty: undefined,
          presence_penalty: undefined,
        },
      );
      expect(result).toEqual(expectedResponse);
    });

    it('should pass all optional parameters to completion service', async () => {
      const request: CompletionRequestDto = {
        text: 'Test input text with all parameters',
        temperature: 0.8,
        max_tokens: 500,
        top_p: 0.95,
        frequency_penalty: 0.5,
        presence_penalty: 0.3,
      };
      const expectedResponse: CompletionResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'exec')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.complete(request);

      const execSpy = jest.spyOn(completionsService, 'exec');

      expect(execSpy).toHaveBeenCalledWith(
        [{ role: 'user', content: request.text }],
        {
          temperature: 0.8,
          max_tokens: 500,
          top_p: 0.95,
          frequency_penalty: 0.5,
          presence_penalty: 0.3,
        },
      );
      expect(result).toEqual(expectedResponse);
    });

    it('should handle empty completion response', async () => {
      const request: CompletionRequestDto = {
        text: 'Test input text',
      };
      const mockEmptyResponse: ChatCompletion = {
        ...mockCompletionResponse,
        choices: [
          {
            ...mockCompletionResponse.choices[0],
            message: {
              role: 'assistant',
              content: null,
              refusal: null,
            },
          },
        ],
      };
      const expectedResponse: CompletionResponseDto = {
        completion: '',
      };

      jest
        .spyOn(completionsService, 'exec')
        .mockResolvedValue(mockEmptyResponse);

      const result = await controller.complete(request);

      const execSpy = jest.spyOn(completionsService, 'exec');
      expect(execSpy).toHaveBeenCalledWith(
        [{ role: 'user', content: request.text }],
        {
          temperature: undefined,
          max_tokens: undefined,
          top_p: undefined,
          frequency_penalty: undefined,
          presence_penalty: undefined,
        },
      );
      expect(result).toEqual(expectedResponse);
    });

    it('should handle service errors', async () => {
      const request: CompletionRequestDto = {
        text: 'Test input text',
      };
      const errorMessage = 'OpenAI service error';

      jest
        .spyOn(completionsService, 'exec')
        .mockRejectedValue(new Error(errorMessage));

      await expect(controller.complete(request)).rejects.toThrow(errorMessage);
    });

    it('should handle completion requests with images', async () => {
      const request: CompletionRequestDto = {
        text: 'Describe this image',
        images: [
          {
            data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...',
            name: 'test-image.png',
          },
        ],
      };
      const expectedResponse: CompletionResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'exec')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.complete(request);

      const msgSpy = jest.spyOn(completionsService, 'msg');
      const expectedMessageContent: MessagePart[] = [
        {
          type: MessagePartialType.TEXT,
          text: 'Image: test-image.png',
        },
        {
          type: MessagePartialType.IMAGE_URL,
          image_url: {
            url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...',
          },
        },
        { type: MessagePartialType.TEXT, text: 'Describe this image' },
      ];

      expect(msgSpy).toHaveBeenCalledWith('user', expectedMessageContent);
      expect(result).toEqual(expectedResponse);
    });

    it('should handle completion requests with multiple images', async () => {
      const request: CompletionRequestDto = {
        text: 'Compare these images',
        images: [
          {
            data: 'data:image/png;base64,first-image...',
            name: 'first.png',
          },
          {
            data: 'data:image/jpg;base64,second-image...',
            name: 'second.jpg',
          },
        ],
      };
      const expectedResponse: CompletionResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'exec')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.complete(request);

      const msgSpy = jest.spyOn(completionsService, 'msg');
      const expectedMessageContent: MessagePart[] = [
        {
          type: MessagePartialType.TEXT,
          text: 'Image: first.png',
        },
        {
          type: MessagePartialType.IMAGE_URL,
          image_url: {
            url: 'data:image/png;base64,first-image...',
          },
        },
        {
          type: MessagePartialType.TEXT,
          text: 'Image: second.jpg',
        },
        {
          type: MessagePartialType.IMAGE_URL,
          image_url: {
            url: 'data:image/jpg;base64,second-image...',
          },
        },
        { type: MessagePartialType.TEXT, text: 'Compare these images' },
      ];

      expect(msgSpy).toHaveBeenCalledWith('user', expectedMessageContent);
      expect(result).toEqual(expectedResponse);
    });

    it('should handle completion requests with images without names', async () => {
      const request: CompletionRequestDto = {
        text: 'What do you see?',
        images: [
          {
            data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...',
            // No name property
          },
        ],
      };
      const expectedResponse: CompletionResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'exec')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.complete(request);

      const msgSpy = jest.spyOn(completionsService, 'msg');
      const expectedMessageContent: MessagePart[] = [
        {
          type: MessagePartialType.IMAGE_URL,
          image_url: {
            url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...',
          },
        },
        { type: MessagePartialType.TEXT, text: 'What do you see?' },
      ];

      expect(msgSpy).toHaveBeenCalledWith('user', expectedMessageContent);
      expect(result).toEqual(expectedResponse);
    });

    it('should handle DTO validation with images array transformation', async () => {
      const plainObject = {
        text: 'Analyze this image',
        images: [
          {
            data: 'data:image/png;base64,test-image-data...',
            name: 'test.png',
          },
        ],
      };

      const dto = plainToClass(CompletionRequestDto, plainObject);

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
      expect(dto.images).toBeDefined();
      expect(dto.images![0]).toBeInstanceOf(ImageDto);
      expect(dto.images![0].data).toBe(
        'data:image/png;base64,test-image-data...',
      );
      expect(dto.images![0].name).toBe('test.png');

      const expectedResponse: CompletionResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'exec')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.complete(dto);

      expect(result).toEqual(expectedResponse);
    });
  });

  describe('prompt', () => {
    it('should return prompt completion response when valid request is provided', async () => {
      const request: PromptRequestDto = {
        text: 'Hello {{name}}!',
        variables: { name: 'World' },
      };
      const expectedResponse: PromptResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'prompt')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.prompt(request);

      const promptSpy = jest.spyOn(completionsService, 'prompt');
      expect(promptSpy).toHaveBeenCalledWith(request.text, {
        variables: request.variables,
      });
      expect(result).toEqual(expectedResponse);
    });

    it('should pass all optional parameters to prompt service', async () => {
      const request: PromptRequestDto = {
        text: 'Hello {{name}}! The weather is {{weather}}.',
        variables: { name: 'Alice', weather: 'sunny' },
        temperature: 0.7,
        max_tokens: 150,
        top_p: 0.9,
        frequency_penalty: 0.2,
        presence_penalty: 0.1,
      };
      const expectedResponse: PromptResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'prompt')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.prompt(request);

      const promptSpy = jest.spyOn(completionsService, 'prompt');
      expect(promptSpy).toHaveBeenCalledWith(request.text, {
        variables: request.variables,
      });
      expect(result).toEqual(expectedResponse);
    });

    it('should handle empty completion response from prompt', async () => {
      const request: PromptRequestDto = {
        text: 'Test prompt {{variable}}',
        variables: { variable: 'test' },
      };
      const mockEmptyResponse: ChatCompletion = {
        ...mockCompletionResponse,
        choices: [
          {
            ...mockCompletionResponse.choices[0],
            message: {
              role: 'assistant',
              content: null,
              refusal: null,
            },
          },
        ],
      };
      const expectedResponse: PromptResponseDto = {
        completion: '',
      };

      jest
        .spyOn(completionsService, 'prompt')
        .mockResolvedValue(mockEmptyResponse);

      const result = await controller.prompt(request);

      const promptSpy = jest.spyOn(completionsService, 'prompt');
      expect(promptSpy).toHaveBeenCalledWith(request.text, {
        variables: request.variables,
      });
      expect(result).toEqual(expectedResponse);
    });

    it('should handle prompt service errors', async () => {
      const request: PromptRequestDto = {
        text: 'Test prompt {{variable}}',
        variables: { variable: 'test' },
      };
      const errorMessage = 'OpenAI prompt service error';

      jest
        .spyOn(completionsService, 'prompt')
        .mockRejectedValue(new Error(errorMessage));

      await expect(controller.prompt(request)).rejects.toThrow(errorMessage);
    });

    it('should handle complex variables object', async () => {
      const request: PromptRequestDto = {
        text: 'Process {{data.items}} with {{config.settings.mode}}',
        variables: {
          data: {
            items: ['item1', 'item2', 'item3'],
          },
          config: {
            settings: {
              mode: 'advanced',
            },
          },
        },
      };
      const expectedResponse: PromptResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'prompt')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.prompt(request);

      const promptSpy = jest.spyOn(completionsService, 'prompt');
      expect(promptSpy).toHaveBeenCalledWith(request.text, {
        variables: request.variables,
      });
      expect(result).toEqual(expectedResponse);
    });

    it('should handle prompt requests with single image including name', async () => {
      const request: PromptRequestDto = {
        text: 'Analyze this image for {{purpose}}',
        variables: { purpose: 'security vulnerabilities' },
        images: [
          {
            data: 'data:image/png;base64,test-image-data...',
            name: 'screenshot.png',
          },
        ],
      };
      const expectedResponse: PromptResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'prompt')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.prompt(request);

      const promptSpy = jest.spyOn(completionsService, 'prompt');
      expect(promptSpy).toHaveBeenCalledWith(request.text, {
        variables: request.variables,
        images: request.images,
      });
      expect(result).toEqual(expectedResponse);
    });

    it('should handle completion requests with multiple images without names', async () => {
      const request: PromptRequestDto = {
        text: 'What do you see in this {{text}}?',
        variables: { text: 'image' },
        images: [
          {
            data: 'data:image/png;base64,first-image...',
          },
          {
            data: 'data:image/png;base64,second-image...',
          },
        ],
      };
      const expectedResponse: PromptResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'prompt')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.prompt(request);

      const promptSpy = jest.spyOn(completionsService, 'prompt');
      expect(promptSpy).toHaveBeenCalledWith(request.text, {
        variables: request.variables,
        images: request.images,
      });
      expect(result).toEqual(expectedResponse);
    });

    it('should handle DTO validation with images array transformation', async () => {
      const plainObject = {
        text: 'Analyze this {{text}}?',
        variables: { text: 'image' },
        images: [
          {
            data: 'data:image/png;base64,test-image-data...',
            name: 'test.png',
          },
        ],
      };

      const dto = plainToClass(PromptRequestDto, plainObject);

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
      expect(dto.images).toBeDefined();
      expect(dto.images![0]).toBeInstanceOf(ImageDto);
      expect(dto.images![0].data).toBe(
        'data:image/png;base64,test-image-data...',
      );
      expect(dto.images![0].name).toBe('test.png');

      const expectedResponse: PromptResponseDto = {
        completion: 'This is a test completion response',
      };

      jest
        .spyOn(completionsService, 'prompt')
        .mockResolvedValue(mockCompletionResponse);

      const result = await controller.prompt(dto);

      expect(result).toEqual(expectedResponse);
    });
  });

  describe('embed', () => {
    it('should return embeddings response when valid request is provided', async () => {
      const request: EmbeddingsRequestDto = {
        text: 'Test input text for embeddings',
      };
      const expectedResponse: EmbeddingsResponseDto = {
        embeddings: [0.1, 0.2, 0.3, 0.4, 0.5],
      };

      jest
        .spyOn(embeddingsService, 'exec')
        .mockResolvedValue(mockEmbeddingsResponse);

      const result = await controller.embed(request);

      const execSpy = jest.spyOn(embeddingsService, 'exec');
      expect(execSpy).toHaveBeenCalledWith(request.text);
      expect(result).toEqual(expectedResponse);
    });

    it('should handle service errors', async () => {
      const request: EmbeddingsRequestDto = {
        text: 'Test input text for embeddings',
      };
      const errorMessage = 'OpenAI embeddings service error';

      jest
        .spyOn(embeddingsService, 'exec')
        .mockRejectedValue(new Error(errorMessage));

      await expect(controller.embed(request)).rejects.toThrow(errorMessage);
    });

    it('should handle different embedding array sizes', async () => {
      const request: EmbeddingsRequestDto = {
        text: 'Test input text for embeddings',
      };
      const largeEmbedding = new Array(1536).fill(0).map((_, i) => i * 0.001);
      const mockLargeEmbeddingsResponse: CreateEmbeddingResponse = {
        ...mockEmbeddingsResponse,
        data: [
          {
            ...mockEmbeddingsResponse.data[0],
            embedding: largeEmbedding,
          },
        ],
      };
      const expectedResponse: EmbeddingsResponseDto = {
        embeddings: largeEmbedding,
      };

      jest
        .spyOn(embeddingsService, 'exec')
        .mockResolvedValue(mockLargeEmbeddingsResponse);

      const result = await controller.embed(request);

      const execSpy = jest.spyOn(embeddingsService, 'exec');
      expect(execSpy).toHaveBeenCalledWith(request.text);
      expect(result).toEqual(expectedResponse);
      expect(result.embeddings).toHaveLength(1536);
    });
  });

  describe('constructor', () => {
    it('should inject services correctly', () => {
      expect(controller).toBeDefined();
      expect(completionsService).toBeDefined();
      expect(embeddingsService).toBeDefined();
    });
  });

  describe('DTO Validation', () => {
    it('should validate PromptResponseDto correctly', async () => {
      const plainObject = {
        completion: 'This is a test response',
      };

      const dto = plainToClass(PromptResponseDto, plainObject);
      const errors = await validate(dto);

      expect(errors.length).toBe(0);
      expect(dto.completion).toBe('This is a test response');
    });

    it('should reject invalid PromptResponseDto', async () => {
      const plainObject = {
        completion: '', // Empty string should fail validation
      };

      const dto = plainToClass(PromptResponseDto, plainObject);
      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('completion');
    });
  });
});
