import { Test, TestingModule } from '@nestjs/testing';
import { ChatCompletion } from 'openai/resources/chat/completions';
import { CreateEmbeddingResponse } from 'openai/resources/embeddings';
import { SrtController } from './srt.controller';
import { CompletionsService } from '../openai/services/completion.services';
import { EmbeddingsService } from '../openai/services/embeddings.services';
import {
  CompletionRequestDto,
  CompletionResponseDto,
} from '../openai/dto/completion.dto';
import {
  EmbeddingsRequestDto,
  EmbeddingsResponseDto,
} from '../openai/dto/embeddings.dto';

describe('SRTController', () => {
  let controller: SrtController;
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
      controllers: [SrtController],
      providers: [
        {
          provide: CompletionsService,
          useValue: {
            exec: jest.fn(),
            user: jest.fn().mockImplementation((content: string) => ({
              role: 'user' as const,
              content,
            })),
            system: jest.fn().mockImplementation((content: string) => ({
              role: 'system' as const,
              content,
            })),
            assistant: jest.fn().mockImplementation((content: string) => ({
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

    controller = module.get<SrtController>(SrtController);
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
});
