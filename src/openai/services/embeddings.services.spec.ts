import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { CreateEmbeddingResponse } from 'openai/resources/embeddings';

// Mock OpenAI client
const mockOpenAIClient = {
  embeddings: {
    create: jest.fn(),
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
import { EmbeddingsService } from './embeddings.services';

describe('EmbeddingsService', () => {
  let service: EmbeddingsService;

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

  const mockEmbeddingsResponse: CreateEmbeddingResponse = {
    object: 'list',
    data: [
      {
        object: 'embedding',
        index: 0,
        embedding: [
          0.1, 0.2, 0.3, 0.4, 0.5, -0.1, -0.2, -0.3, 0.6, 0.7, 0.8, -0.4, -0.5,
          0.9, 1.0, -0.6, -0.7, 0.11, 0.12, 0.13,
        ],
      },
    ],
    model: 'text-embedding-ada-002',
    usage: {
      prompt_tokens: 8,
      total_tokens: 8,
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmbeddingsService,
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

    service = module.get<EmbeddingsService>(EmbeddingsService);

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
          EmbeddingsService,
          {
            provide: ConfigService,
            useValue: mockConfigServiceWithSpy,
          },
        ],
      }).compile();

      const serviceWithSpy =
        moduleWithSpy.get<EmbeddingsService>(EmbeddingsService);

      expect(serviceWithSpy).toBeDefined();
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith('OPENAI_HOST');
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith(
        'OPENAI_API_KEY',
      );
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith(
        'OPENAI_EMBEDDINGS_PATH',
      );
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith(
        'OPENAI_EMBEDDINGS_MODEL',
      );
    });

    it('should throw error when OPENAI_HOST is missing', async () => {
      // Create a new module with missing OPENAI_HOST
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          EmbeddingsService,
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
          EmbeddingsService,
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

    it('should throw error when OPENAI_EMBEDDINGS_PATH is missing', async () => {
      // Create a new module with missing OPENAI_EMBEDDINGS_PATH
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          EmbeddingsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_EMBEDDINGS_PATH') return undefined;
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

    it('should throw error when OPENAI_EMBEDDINGS_API_VERSION is missing', async () => {
      // Create a new module with missing OPENAI_EMBEDDINGS_API_VERSION
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          EmbeddingsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_EMBEDDINGS_API_VERSION') return undefined;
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

    it('should throw error when OPENAI_EMBEDDINGS_MODEL is missing', async () => {
      // Create a new module with missing OPENAI_EMBEDDINGS_MODEL
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          EmbeddingsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_EMBEDDINGS_MODEL') return undefined;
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
    it('should return embeddings response when successful', async () => {
      // Arrange
      const inputText = 'Test input text for embeddings';
      mockOpenAIClient.embeddings.create.mockResolvedValue(
        mockEmbeddingsResponse,
      );

      // Act
      const result = await service.exec(inputText);

      // Assert
      expect(mockOpenAIClient.embeddings.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_EMBEDDINGS_MODEL,
        input: inputText,
      });
      expect(result).toEqual(mockEmbeddingsResponse);
    });

    it('should handle empty input text', async () => {
      // Arrange
      const inputText = '';
      mockOpenAIClient.embeddings.create.mockResolvedValue(
        mockEmbeddingsResponse,
      );

      // Act
      const result = await service.exec(inputText);

      // Assert
      expect(mockOpenAIClient.embeddings.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_EMBEDDINGS_MODEL,
        input: inputText,
      });
      expect(result).toEqual(mockEmbeddingsResponse);
    });

    it('should handle special characters in input text', async () => {
      // Arrange
      const inputText =
        'Text with special chars: @#$%^&*(){}[]|\\:";\'<>?,./`~';
      mockOpenAIClient.embeddings.create.mockResolvedValue(
        mockEmbeddingsResponse,
      );

      // Act
      const result = await service.exec(inputText);

      // Assert
      expect(mockOpenAIClient.embeddings.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_EMBEDDINGS_MODEL,
        input: inputText,
      });
      expect(result).toEqual(mockEmbeddingsResponse);
    });

    it('should handle long input text', async () => {
      // Arrange
      const inputText = 'A'.repeat(1000); // Long text
      mockOpenAIClient.embeddings.create.mockResolvedValue(
        mockEmbeddingsResponse,
      );

      // Act
      const result = await service.exec(inputText);

      // Assert
      expect(mockOpenAIClient.embeddings.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_EMBEDDINGS_MODEL,
        input: inputText,
      });
      expect(result).toEqual(mockEmbeddingsResponse);
    });

    it('should handle multilingual text', async () => {
      // Arrange
      const inputText = 'Hello 你好 Hola Bonjour こんにちは مرحبا';
      mockOpenAIClient.embeddings.create.mockResolvedValue(
        mockEmbeddingsResponse,
      );

      // Act
      const result = await service.exec(inputText);

      // Assert
      expect(mockOpenAIClient.embeddings.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_EMBEDDINGS_MODEL,
        input: inputText,
      });
      expect(result).toEqual(mockEmbeddingsResponse);
    });

    it('should propagate OpenAI API errors', async () => {
      // Arrange
      const inputText = 'Test input text';
      const apiError = new Error('OpenAI API Error: Rate limit exceeded');
      mockOpenAIClient.embeddings.create.mockRejectedValue(apiError);

      // Act & Assert
      await expect(service.exec(inputText)).rejects.toThrow(
        'OpenAI API Error: Rate limit exceeded',
      );
      expect(mockOpenAIClient.embeddings.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_EMBEDDINGS_MODEL,
        input: inputText,
      });
    });

    it('should handle network errors', async () => {
      // Arrange
      const inputText = 'Test input text';
      const networkError = new Error('Network error: ECONNREFUSED');
      mockOpenAIClient.embeddings.create.mockRejectedValue(networkError);

      // Act & Assert
      await expect(service.exec(inputText)).rejects.toThrow(
        'Network error: ECONNREFUSED',
      );
    });

    it('should handle authentication errors', async () => {
      // Arrange
      const inputText = 'Test input text';
      const authError = new Error('401 Unauthorized: Invalid API key');
      mockOpenAIClient.embeddings.create.mockRejectedValue(authError);

      // Act & Assert
      await expect(service.exec(inputText)).rejects.toThrow(
        '401 Unauthorized: Invalid API key',
      );
    });

    it('should handle model not found errors', async () => {
      // Arrange
      const inputText = 'Test input text';
      const modelError = new Error('404 Model not found');
      mockOpenAIClient.embeddings.create.mockRejectedValue(modelError);

      // Act & Assert
      await expect(service.exec(inputText)).rejects.toThrow(
        '404 Model not found',
      );
    });

    it('should handle timeout errors', async () => {
      // Arrange
      const inputText = 'Test input text';
      const timeoutError = new Error('Request timeout');
      mockOpenAIClient.embeddings.create.mockRejectedValue(timeoutError);

      // Act & Assert
      await expect(service.exec(inputText)).rejects.toThrow('Request timeout');
    });

    it('should return proper embedding dimensions', async () => {
      // Arrange
      const inputText = 'Test input for vector dimensions';
      const mockResponseWithSpecificDimensions: CreateEmbeddingResponse = {
        ...mockEmbeddingsResponse,
        data: [
          {
            object: 'embedding',
            index: 0,
            embedding: Array.from({ length: 1536 }, () => 0.1), // Standard Ada-002 dimensions
          },
        ],
      };
      mockOpenAIClient.embeddings.create.mockResolvedValue(
        mockResponseWithSpecificDimensions,
      );

      // Act
      const result = await service.exec(inputText);

      // Assert
      expect(result.data[0].embedding).toHaveLength(1536);
      expect(Array.isArray(result.data[0].embedding)).toBe(true);
      expect(typeof result.data[0].embedding[0]).toBe('number');
    });
  });
});
