import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import openaiConfig, { openaiValidation } from './openai.config';
import { openaiValidationSchema } from './openai.validation';

describe('OpenAI Configuration', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          load: [openaiConfig, openaiValidation],
          isGlobal: true,
        }),
      ],
    }).compile();
  });

  afterEach(async () => {
    await module.close();
  });

  describe('openaiConfig', () => {
    it('should return configuration object with all required properties', () => {
      // Set environment variables for test
      process.env.OPENAI_HOST = 'https://api.openai.com';
      process.env.OPENAI_API_KEY = 'sk-test-key';
      process.env.OPENAI_PROMPTS_BASE_PATH = '/path/to/prompts';
      process.env.OPENAI_COMPLETION_PATH = '/v1/chat/completions';
      process.env.OPENAI_COMPLETION_API_VERSION = '2024-02-01';
      process.env.OPENAI_COMPLETION_MODEL = 'gpt-4';
      process.env.OPENAI_EMBEDDINGS_PATH = '/v1/embeddings';
      process.env.OPENAI_EMBEDDINGS_API_VERSION = '2024-02-01';
      process.env.OPENAI_EMBEDDINGS_MODEL = 'text-embedding-3-small';

      const config = openaiConfig();

      expect(config).toEqual({
        host: 'https://api.openai.com',
        apiKey: 'sk-test-key',
        promptsBasePath: '/path/to/prompts',
        completionPath: '/v1/chat/completions',
        completionApiVersion: '2024-02-01',
        completionModel: 'gpt-4',
        embeddingsPath: '/v1/embeddings',
        embeddingsApiVersion: '2024-02-01',
        embeddingsModel: 'text-embedding-3-small',
      });
    });

    it('should return undefined values when environment variables are not set', () => {
      // Clear environment variables
      delete process.env.OPENAI_HOST;
      delete process.env.OPENAI_API_KEY;
      delete process.env.OPENAI_PROMPTS_BASE_PATH;
      delete process.env.OPENAI_COMPLETION_PATH;
      delete process.env.OPENAI_COMPLETION_API_VERSION;
      delete process.env.OPENAI_COMPLETION_MODEL;
      delete process.env.OPENAI_EMBEDDINGS_PATH;
      delete process.env.OPENAI_EMBEDDINGS_API_VERSION;
      delete process.env.OPENAI_EMBEDDINGS_MODEL;

      const config = openaiConfig();

      expect(config).toEqual({
        host: undefined,
        apiKey: undefined,
        promptsBasePath: undefined,
        completionPath: undefined,
        completionApiVersion: undefined,
        completionModel: undefined,
        embeddingsPath: undefined,
        embeddingsApiVersion: undefined,
        embeddingsModel: undefined,
      });
    });

    it('should handle partial environment variables', () => {
      // Set only some environment variables
      process.env.OPENAI_HOST = 'https://api.openai.com';
      process.env.OPENAI_API_KEY = 'sk-test-key';
      delete process.env.OPENAI_PROMPTS_BASE_PATH;
      delete process.env.OPENAI_COMPLETION_PATH;
      delete process.env.OPENAI_COMPLETION_API_VERSION;
      delete process.env.OPENAI_COMPLETION_MODEL;
      delete process.env.OPENAI_EMBEDDINGS_PATH;
      delete process.env.OPENAI_EMBEDDINGS_API_VERSION;
      delete process.env.OPENAI_EMBEDDINGS_MODEL;

      const config = openaiConfig();

      expect(config.host).toBe('https://api.openai.com');
      expect(config.apiKey).toBe('sk-test-key');
      expect(config.promptsBasePath).toBeUndefined();
      expect(config.completionPath).toBeUndefined();
      expect(config.completionApiVersion).toBeUndefined();
      expect(config.completionModel).toBeUndefined();
      expect(config.embeddingsPath).toBeUndefined();
      expect(config.embeddingsApiVersion).toBeUndefined();
      expect(config.embeddingsModel).toBeUndefined();
    });
  });

  describe('openaiValidation', () => {
    it('should return validation configuration object', () => {
      const validation = openaiValidation();

      expect(validation).toEqual({
        validationSchema: openaiValidationSchema,
        validationOptions: {
          abortEarly: true,
          allowUnknown: true,
        },
      });
    });

    it('should include the correct validation schema', () => {
      const validation = openaiValidation();

      expect(validation.validationSchema).toBe(openaiValidationSchema);
    });

    it('should have correct validation options', () => {
      const validation = openaiValidation();

      expect(validation.validationOptions.abortEarly).toBe(true);
      expect(validation.validationOptions.allowUnknown).toBe(true);
    });
  });

  describe('Integration with ConfigModule', () => {
    it('should be loadable by ConfigModule', async () => {
      const testModule = await Test.createTestingModule({
        imports: [
          ConfigModule.forRoot({
            load: [openaiConfig],
          }),
        ],
      }).compile();

      expect(testModule).toBeDefined();
      await testModule.close();
    });

    it('should be loadable with validation by ConfigModule', async () => {
      const testModule = await Test.createTestingModule({
        imports: [
          ConfigModule.forRoot({
            load: [openaiConfig, openaiValidation],
          }),
        ],
      }).compile();

      expect(testModule).toBeDefined();
      await testModule.close();
    });
  });
});
