import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ChatCompletion } from 'openai/resources/chat/completions';

// Mock OpenAI client
const mockOpenAIClient = {
  chat: {
    completions: {
      create: jest.fn(),
    },
  },
};

// Mock OpenAI constructor - must be done before importing the service
jest.mock('openai', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => mockOpenAIClient),
  };
});

// Import the service AFTER mocking OpenAI
import { CompletionsService } from './completion.services';

describe('CompletionsService', () => {
  let service: CompletionsService;

  const mockConfig = {
    OPENAI_HOST: 'https://api.openai.com',
    OPENAI_API_KEY: 'test-api-key',
    OPENAI_COMPLETION_PATH: '/v1/chat/completions',
    OPENAI_COMPLETION_API_VERSION: '2024-02-01',
    OPENAI_COMPLETION_MODEL: 'gpt-3.5-turbo',
    OPENAI_EMBEDDINGS_PATH: '/v1/embeddings',
    OPENAI_EMBEDDINGS_API_VERSION: '2024-02-01',
    OPENAI_EMBEDDINGS_MODEL: 'text-embedding-ada-002',
  };

  const mockCompletionResponse: ChatCompletion = {
    id: 'chatcmpl-test-id',
    object: 'chat.completion',
    created: Date.now(),
    model: 'gpt-3.5-turbo',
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
      completion_tokens: 15,
      total_tokens: 25,
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompletionsService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string) => {
              return mockConfig[key as keyof typeof mockConfig];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<CompletionsService>(CompletionsService);

    // Reset mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('constructor', () => {
    it('should initialize with correct configuration', async () => {
      // Create a spy before creating the module
      const mockConfigServiceWithSpy = {
        get: jest.fn().mockImplementation((key: string) => {
          return mockConfig[key as keyof typeof mockConfig];
        }),
      };

      const moduleWithSpy: TestingModule = await Test.createTestingModule({
        providers: [
          CompletionsService,
          {
            provide: ConfigService,
            useValue: mockConfigServiceWithSpy,
          },
        ],
      }).compile();

      const serviceWithSpy =
        moduleWithSpy.get<CompletionsService>(CompletionsService);

      expect(serviceWithSpy).toBeDefined();
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith('OPENAI_HOST');
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith(
        'OPENAI_API_KEY',
      );
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith(
        'OPENAI_COMPLETION_PATH',
      );
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith(
        'OPENAI_COMPLETION_MODEL',
      );
    });

    it('should throw error when OPENAI_HOST is missing', async () => {
      // Create a new module with missing OPENAI_HOST
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          CompletionsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_HOST') return undefined;
                return mockConfig[key as keyof typeof mockConfig];
              }),
            },
          },
        ],
      });

      await expect(moduleWithMissingConfig.compile()).rejects.toThrow(
        'OpenAI configuration is missing',
      );
    });

    it('should throw error when OPENAI_API_KEY is missing', async () => {
      // Create a new module with missing OPENAI_API_KEY
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          CompletionsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_API_KEY') return undefined;
                return mockConfig[key as keyof typeof mockConfig];
              }),
            },
          },
        ],
      });

      await expect(moduleWithMissingConfig.compile()).rejects.toThrow(
        'OpenAI configuration is missing',
      );
    });

    it('should throw error when OPENAI_COMPLETION_PATH is missing', async () => {
      // Create a new module with missing OPENAI_COMPLETION_PATH
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          CompletionsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_COMPLETION_PATH') return undefined;
                return mockConfig[key as keyof typeof mockConfig];
              }),
            },
          },
        ],
      });

      await expect(moduleWithMissingConfig.compile()).rejects.toThrow(
        'OpenAI configuration is missing',
      );
    });

    it('should throw error when OPENAI_COMPLETION_API_VERSION is missing', async () => {
      // Create a new module with missing OPENAI_COMPLETION_API_VERSION
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          CompletionsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_COMPLETION_API_VERSION') return undefined;
                return mockConfig[key as keyof typeof mockConfig];
              }),
            },
          },
        ],
      });

      await expect(moduleWithMissingConfig.compile()).rejects.toThrow(
        'OpenAI configuration is missing',
      );
    });

    it('should throw error when OPENAI_COMPLETION_MODEL is missing', async () => {
      // Create a new module with missing OPENAI_COMPLETION_MODEL
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          CompletionsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_COMPLETION_MODEL') return undefined;
                return mockConfig[key as keyof typeof mockConfig];
              }),
            },
          },
        ],
      });

      await expect(moduleWithMissingConfig.compile()).rejects.toThrow(
        'OpenAI configuration is missing',
      );
    });
  });

  describe('exec', () => {
    it('should return completion response when successful', async () => {
      // Arrange
      const inputText = 'Test input text for completion';
      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      // Act
      const result = await service.exec(inputText);

      // Assert
      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: [{ role: 'user', content: inputText }],
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle empty input text', async () => {
      // Arrange
      const inputText = '';
      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      // Act
      const result = await service.exec(inputText);

      // Assert
      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: [{ role: 'user', content: inputText }],
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should propagate OpenAI API errors', async () => {
      // Arrange
      const inputText = 'Test input text';
      const apiError = new Error('OpenAI API Error: Rate limit exceeded');
      mockOpenAIClient.chat.completions.create.mockRejectedValue(apiError);

      // Act & Assert
      await expect(service.exec(inputText)).rejects.toThrow(
        'OpenAI API Error: Rate limit exceeded',
      );
      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: [{ role: 'user', content: inputText }],
      });
    });

    it('should handle network errors', async () => {
      // Arrange
      const inputText = 'Test input text';
      const networkError = new Error('Network error: ECONNREFUSED');
      mockOpenAIClient.chat.completions.create.mockRejectedValue(networkError);

      // Act & Assert
      await expect(service.exec(inputText)).rejects.toThrow(
        'Network error: ECONNREFUSED',
      );
    });

    it('should handle authentication errors', async () => {
      // Arrange
      const inputText = 'Test input text';
      const authError = new Error('401 Unauthorized: Invalid API key');
      mockOpenAIClient.chat.completions.create.mockRejectedValue(authError);

      // Act & Assert
      await expect(service.exec(inputText)).rejects.toThrow(
        '401 Unauthorized: Invalid API key',
      );
    });
  });
});
