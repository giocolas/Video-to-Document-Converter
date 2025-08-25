import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';

// Mock fs/promises module
jest.mock('fs/promises');

// Import the service AFTER mocking fs
import { PromptsService } from './prompts.service';

describe('PromptsService', () => {
  let service: PromptsService;
  let mockFs: jest.Mocked<typeof fs>;

  const mockConfig = {
    NODE_ENV: 'production',
    OPENAI_PROMPTS_BASE_PATH: '/test/prompts',
  };

  beforeEach(async () => {
    mockFs = fs as jest.Mocked<typeof fs>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromptsService,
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

    service = module.get<PromptsService>(PromptsService);

    // Reset mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('constructor', () => {
    it('should initialize with production mode by default', async () => {
      const mockConfigServiceWithSpy = {
        get: jest.fn().mockImplementation((key: string) => {
          return mockConfig[key as keyof typeof mockConfig];
        }),
      };

      const moduleWithSpy: TestingModule = await Test.createTestingModule({
        providers: [
          PromptsService,
          {
            provide: ConfigService,
            useValue: mockConfigServiceWithSpy,
          },
        ],
      }).compile();

      const serviceWithSpy = moduleWithSpy.get<PromptsService>(PromptsService);

      expect(serviceWithSpy).toBeDefined();
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith('NODE_ENV');
    });

    it('should initialize with development mode when NODE_ENV is development', async () => {
      const devConfig = { ...mockConfig, NODE_ENV: 'development' };

      const moduleWithDevConfig: TestingModule = await Test.createTestingModule(
        {
          providers: [
            PromptsService,
            {
              provide: ConfigService,
              useValue: {
                get: jest.fn().mockImplementation((key: string) => {
                  return devConfig[key as keyof typeof devConfig];
                }),
              },
            },
          ],
        },
      ).compile();

      const serviceWithDevConfig =
        moduleWithDevConfig.get<PromptsService>(PromptsService);

      expect(serviceWithDevConfig).toBeDefined();
    });
  });

  describe('listPrompts', () => {
    it('should return list of prompt names', async () => {
      const mockFiles = ['prompt1.md', 'prompt2.md', 'not-a-prompt.txt'];

      mockFs.readdir.mockResolvedValue(mockFiles as never);

      const result = await service.listPrompts();

      expect(result).toEqual(['prompt1', 'prompt2']);
      expect(mockFs.readdir).toHaveBeenCalledWith('/test/prompts');
    });

    it('should throw error when OPENAI_PROMPTS_BASE_PATH is not configured', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          PromptsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue(undefined),
            },
          },
        ],
      }).compile();

      const serviceWithoutConfig = module.get<PromptsService>(PromptsService);

      await expect(serviceWithoutConfig.listPrompts()).rejects.toThrow(
        'OPENAI_PROMPTS_BASE_PATH is not configured',
      );
    });

    it('should throw error when prompts directory does not exist', async () => {
      const error = new Error(
        'ENOENT: no such file or directory',
      ) as NodeJS.ErrnoException;
      error.code = 'ENOENT';
      mockFs.readdir.mockRejectedValue(error);

      await expect(service.listPrompts()).rejects.toThrow(
        'Prompts directory not found at path: /test/prompts',
      );
    });

    it('should throw generic error for other filesystem errors', async () => {
      const error = new Error('Permission denied');
      mockFs.readdir.mockRejectedValue(error);

      await expect(service.listPrompts()).rejects.toThrow(
        'Failed to list prompts from /test/prompts',
      );
    });

    it('should return empty array when no .md files are found', async () => {
      const mockFiles = ['file1.txt', 'file2.json'];

      mockFs.readdir.mockResolvedValue(mockFiles as never);

      const result = await service.listPrompts();

      expect(result).toEqual([]);
    });
  });

  describe('getPrompt', () => {
    const mockPromptContent = 'This is a test prompt content';

    it('should return prompt content for valid prompt name', async () => {
      mockFs.readFile.mockResolvedValue(mockPromptContent);

      const result = await service.getPrompt('test-prompt');

      expect(result).toBe(mockPromptContent);
      expect(mockFs.readFile).toHaveBeenCalledWith(
        '/test/prompts/test-prompt.md',
        'utf-8',
      );
    });

    it('should cache prompt content in production mode', async () => {
      mockFs.readFile.mockResolvedValue(mockPromptContent);

      // First call
      await service.getPrompt('test-prompt');
      // Second call
      const result = await service.getPrompt('test-prompt');

      expect(result).toBe(mockPromptContent);
      expect(mockFs.readFile).toHaveBeenCalledTimes(1);
    });

    it('should not cache prompt content in development mode', async () => {
      const devConfig = { ...mockConfig, NODE_ENV: 'development' };

      const moduleWithDevConfig: TestingModule = await Test.createTestingModule(
        {
          providers: [
            PromptsService,
            {
              provide: ConfigService,
              useValue: {
                get: jest.fn().mockImplementation((key: string) => {
                  return devConfig[key as keyof typeof devConfig];
                }),
              },
            },
          ],
        },
      ).compile();

      const serviceWithDevConfig =
        moduleWithDevConfig.get<PromptsService>(PromptsService);

      mockFs.readFile.mockResolvedValue(mockPromptContent);

      // First call
      await serviceWithDevConfig.getPrompt('test-prompt');
      // Second call
      await serviceWithDevConfig.getPrompt('test-prompt');

      expect(mockFs.readFile).toHaveBeenCalledTimes(2);
    });

    it('should automatically add .md extension if not present', async () => {
      mockFs.readFile.mockResolvedValue(mockPromptContent);

      await service.getPrompt('test-prompt');

      expect(mockFs.readFile).toHaveBeenCalledWith(
        '/test/prompts/test-prompt.md',
        'utf-8',
      );
    });

    it('should handle prompt names with .md extension', async () => {
      mockFs.readFile.mockResolvedValue(mockPromptContent);

      await service.getPrompt('test-prompt.md');

      expect(mockFs.readFile).toHaveBeenCalledWith(
        '/test/prompts/test-prompt.md',
        'utf-8',
      );
    });

    it('should normalize prompt names by removing leading/trailing slashes', async () => {
      mockFs.readFile.mockResolvedValue(mockPromptContent);

      await service.getPrompt('/test-prompt/');

      expect(mockFs.readFile).toHaveBeenCalledWith(
        '/test/prompts/test-prompt.md',
        'utf-8',
      );
    });

    it('should throw error when OPENAI_PROMPTS_BASE_PATH is not configured', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          PromptsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue(undefined),
            },
          },
        ],
      }).compile();

      const serviceWithoutConfig = module.get<PromptsService>(PromptsService);

      await expect(serviceWithoutConfig.getPrompt('test')).rejects.toThrow(
        'OPENAI_PROMPTS_BASE_PATH is not configured',
      );
    });

    it('should throw error when prompt file does not exist', async () => {
      const error = new Error(
        'ENOENT: no such file or directory',
      ) as NodeJS.ErrnoException;
      error.code = 'ENOENT';
      mockFs.readFile.mockRejectedValue(error);

      await expect(service.getPrompt('non-existent')).rejects.toThrow(
        'Prompt file not found: /test/prompts/non-existent.md',
      );
    });

    it('should re-throw other filesystem errors', async () => {
      const error = new Error('Permission denied');
      mockFs.readFile.mockRejectedValue(error);

      await expect(service.getPrompt('test-prompt')).rejects.toThrow(
        'Permission denied',
      );
    });
  });
});
