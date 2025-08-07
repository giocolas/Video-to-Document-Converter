import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import {
  ChatCompletion,
  ChatCompletionMessageParam,
} from 'openai/resources/chat/completions';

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
        'OpenAI configuration is missing required variables: OPENAI_HOST',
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
        'OpenAI configuration is missing required variables: OPENAI_API_KEY',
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
        'OpenAI configuration is missing required variables: OPENAI_COMPLETION_PATH',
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
        'OpenAI configuration is missing required variables: OPENAI_COMPLETION_API_VERSION',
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
        'OpenAI configuration is missing required variables: OPENAI_COMPLETION_MODEL',
      );
    });
  });

  describe('user', () => {
    it('should return user message object', () => {
      const content = 'Test user message';
      const result = service.user(content);
      expect(result).toEqual({ role: 'user', content });
    });
  });

  describe('system', () => {
    it('should return system message object', () => {
      const content = 'Test system message';
      const result = service.system(content);
      expect(result).toEqual({ role: 'system', content });
    });
  });

  describe('assistant', () => {
    it('should return assistant message object', () => {
      const content = 'Test assistant message';
      const result = service.assistant(content);
      expect(result).toEqual({ role: 'assistant', content });
    });
  });

  describe('exec', () => {
    it('should return completion response when successful', async () => {
      const input: ChatCompletionMessageParam[] = [
        { role: 'user', content: 'Test input text for completion' },
      ];
      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.exec(input);

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: input,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle errors', async () => {
      const input: ChatCompletionMessageParam[] = [
        { role: 'user', content: 'Test input text for completion' },
      ];
      const apiError = new Error('OpenAI Error');
      const errorSpy = jest.spyOn(service['logger'], 'error');

      mockOpenAIClient.chat.completions.create.mockRejectedValue(apiError);

      await expect(service.exec(input)).rejects.toThrow('OpenAI Error');
      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: input,
      });

      errorSpy.mockRestore();
    });
  });
});
