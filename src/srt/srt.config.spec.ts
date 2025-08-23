import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import srtConfig, { srtValidation } from './srt.config';
import { srtValidationSchema } from './srt.validation';

describe('SRT Configuration', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          load: [srtConfig],
          ...srtValidation,
          isGlobal: true,
        }),
      ],
    }).compile();
  });

  afterEach(async () => {
    await module.close();
  });

  describe('srtConfig', () => {
    it('should return configuration object with all required properties', () => {
      // Set environment variables for test
      process.env.SRT_BASE_PATH = '/path/to/srt';

      const config = srtConfig();

      expect(config).toEqual({
        srtBasePath: '/path/to/srt',
      });
    });

    it('should return undefined values when environment variables are not set', () => {
      // Clear environment variables
      delete process.env.SRT_BASE_PATH;

      const config = srtConfig();

      expect(config).toEqual({
        srtBasePath: undefined,
      });
    });

    it('should handle environment variable correctly', () => {
      // Set environment variable
      process.env.SRT_BASE_PATH = '/custom/srt/path';

      const config = srtConfig();

      expect(config.srtBasePath).toBe('/custom/srt/path');
    });
  });

  describe('srtValidation', () => {
    it('should return validation configuration object', () => {
      const validation = srtValidation;

      expect(validation).toEqual({
        validationSchema: srtValidationSchema,
        validationOptions: {
          abortEarly: true,
          allowUnknown: true,
        },
      });
    });

    it('should include the correct validation schema', () => {
      const validation = srtValidation;

      expect(validation.validationSchema).toBe(srtValidationSchema);
    });

    it('should have correct validation options', () => {
      const validation = srtValidation;

      expect(validation.validationOptions.abortEarly).toBe(true);
      expect(validation.validationOptions.allowUnknown).toBe(true);
    });
  });

  describe('Integration with ConfigModule', () => {
    it('should be loadable by ConfigModule', async () => {
      const testModule = await Test.createTestingModule({
        imports: [
          ConfigModule.forRoot({
            load: [srtConfig],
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
            load: [srtConfig],
            ...srtValidation,
          }),
        ],
      }).compile();

      expect(testModule).toBeDefined();
      await testModule.close();
    });
  });
});
