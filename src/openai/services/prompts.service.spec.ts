import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';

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

  describe('get', () => {
    const mockPromptContent = 'This is a test prompt content';

    beforeEach(() => {
      mockFs.readFile.mockResolvedValue(mockPromptContent);
    });

    it('should return prompt content when file exists', async () => {
      const promptName = 'test-prompt';
      const result = await service.get(promptName);

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join(mockConfig.OPENAI_PROMPTS_BASE_PATH, 'test-prompt.md'),
        'utf-8',
      );
      expect(result).toBe(mockPromptContent);
    });

    it('should normalize prompt name by adding .md extension', async () => {
      const promptName = 'test-prompt';
      await service.get(promptName);

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join(mockConfig.OPENAI_PROMPTS_BASE_PATH, 'test-prompt.md'),
        'utf-8',
      );
    });

    it('should not add .md extension if already present', async () => {
      const promptName = 'test-prompt.md';
      await service.get(promptName);

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join(mockConfig.OPENAI_PROMPTS_BASE_PATH, 'test-prompt.md'),
        'utf-8',
      );
    });

    it('should remove leading and trailing slashes from prompt name', async () => {
      const promptName = '/test-prompt/';
      await service.get(promptName);

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join(mockConfig.OPENAI_PROMPTS_BASE_PATH, 'test-prompt.md'),
        'utf-8',
      );
    });

    it('should handle prompt names with different extensions', async () => {
      const promptName = 'test-prompt.txt';
      await service.get(promptName);

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join(mockConfig.OPENAI_PROMPTS_BASE_PATH, 'test-prompt.txt'),
        'utf-8',
      );
    });

    it('should cache prompt content in production mode', async () => {
      const promptName = 'test-prompt';

      // First call
      const result1 = await service.get(promptName);
      expect(result1).toBe(mockPromptContent);
      expect(mockFs.readFile).toHaveBeenCalledTimes(1);

      // Second call should use cache
      const result2 = await service.get(promptName);
      expect(result2).toBe(mockPromptContent);
      expect(mockFs.readFile).toHaveBeenCalledTimes(1); // Should not be called again
    });

    it('should not cache in development mode', async () => {
      // Create service in development mode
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

      const devService =
        moduleWithDevConfig.get<PromptsService>(PromptsService);
      const promptName = 'test-prompt';

      // First call
      const result1 = await devService.get(promptName);
      expect(result1).toBe(mockPromptContent);
      expect(mockFs.readFile).toHaveBeenCalledTimes(1);

      // Second call should NOT use cache in dev mode
      const result2 = await devService.get(promptName);
      expect(result2).toBe(mockPromptContent);
      expect(mockFs.readFile).toHaveBeenCalledTimes(2); // Should be called again
    });

    it('should throw error when OPENAI_PROMPTS_BASE_PATH is not configured', async () => {
      const moduleWithMissingConfig: TestingModule =
        await Test.createTestingModule({
          providers: [
            PromptsService,
            {
              provide: ConfigService,
              useValue: {
                get: jest.fn().mockImplementation((key: string) => {
                  if (key === 'OPENAI_PROMPTS_BASE_PATH') return undefined;
                  return mockConfig[key as keyof typeof mockConfig];
                }),
              },
            },
          ],
        }).compile();

      const serviceWithMissingConfig =
        moduleWithMissingConfig.get<PromptsService>(PromptsService);

      await expect(serviceWithMissingConfig.get('test-prompt')).rejects.toThrow(
        'OPENAI_PROMPTS_BASE_PATH is not configured',
      );
    });

    it('should throw custom error when prompt file is not found', async () => {
      const enoentError = new Error('File not found') as NodeJS.ErrnoException;
      enoentError.code = 'ENOENT';
      mockFs.readFile.mockRejectedValue(enoentError);

      const promptName = 'non-existent-prompt';

      await expect(service.get(promptName)).rejects.toThrow(
        'Prompt file not found: non-existent-prompt.md',
      );
    });

    it('should re-throw other file system errors', async () => {
      const permissionError = new Error(
        'Permission denied',
      ) as NodeJS.ErrnoException;
      permissionError.code = 'EACCES';
      mockFs.readFile.mockRejectedValue(permissionError);

      const promptName = 'test-prompt';

      await expect(service.get(promptName)).rejects.toThrow(
        'Permission denied',
      );
    });

    it('should handle special characters in prompt names', async () => {
      const promptName = 'test-prompt@#$%^&*()';
      await service.get(promptName);

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join(
          mockConfig.OPENAI_PROMPTS_BASE_PATH,
          'test-prompt@#$%^&*().md',
        ),
        'utf-8',
      );
    });

    it('should handle nested path in prompt names', async () => {
      const promptName = 'folder/subfolder/test-prompt';
      await service.get(promptName);

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join(
          mockConfig.OPENAI_PROMPTS_BASE_PATH,
          'folder/subfolder/test-prompt.md',
        ),
        'utf-8',
      );
    });

    it('should handle multiple slashes in prompt names', async () => {
      const promptName = '///test-prompt///';
      await service.get(promptName);

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join(mockConfig.OPENAI_PROMPTS_BASE_PATH, 'test-prompt.md'),
        'utf-8',
      );
    });

    it('should handle empty prompt content', async () => {
      const emptyContent = '';
      mockFs.readFile.mockResolvedValue(emptyContent);

      const promptName = 'empty-prompt';
      const result = await service.get(promptName);

      expect(result).toBe(emptyContent);
    });

    it('should handle large prompt content', async () => {
      const largeContent = 'A'.repeat(10000);
      mockFs.readFile.mockResolvedValue(largeContent);

      const promptName = 'large-prompt';
      const result = await service.get(promptName);

      expect(result).toBe(largeContent);
    });

    it('should handle prompt content with special characters', async () => {
      const specialContent =
        'Prompt with émojis 🚀 and spéciàl characters: @#$%^&*(){}[]|\\:";\'<>?,./`~';
      mockFs.readFile.mockResolvedValue(specialContent);

      const promptName = 'special-prompt';
      const result = await service.get(promptName);

      expect(result).toBe(specialContent);
    });
  });

  describe('normalizePromptName (private method behavior)', () => {
    it('should demonstrate normalization through public get method', async () => {
      const testCases = [
        { input: 'test', expected: 'test.md' },
        { input: 'test.md', expected: 'test.md' },
      ];

      for (const testCase of testCases) {
        const testContent = 'test content';
        mockFs.readFile.mockResolvedValue(testContent);

        const expectedContent = await service.get(testCase.input);
        expect(expectedContent).toBe(testContent);
      }
    });
  });
});
