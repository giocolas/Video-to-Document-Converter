import { validationSchema, EnvironmentVariables } from './main.env';

describe('Environment Validation Schema', () => {
  describe('NODE_ENV', () => {
    it('should accept valid environment values', () => {
      const validValues = ['development', 'production', 'test'];

      validValues.forEach((value) => {
        const result = validationSchema.validate({
          NODE_ENV: value,
        });
        expect(result.error).toBeUndefined();
      });
    });

    it('should reject invalid environment values', () => {
      const result = validationSchema.validate({
        NODE_ENV: 'invalid-env',
      });
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain(
        '"NODE_ENV" must be one of [development, production, test]',
      );
    });

    it('should default to development when not provided', () => {
      const result = validationSchema.validate({});
      expect(result.error).toBeUndefined();
      expect((result.value as EnvironmentVariables).NODE_ENV).toBe(
        'development',
      );
    });
  });

  describe('PORT', () => {
    it('should accept numeric port values', () => {
      const result = validationSchema.validate({
        PORT: 8080,
      });
      expect(result.error).toBeUndefined();
      expect((result.value as EnvironmentVariables).PORT).toBe(8080);
    });

    it('should reject non-numeric port values', () => {
      const result = validationSchema.validate({
        PORT: 'abc',
      });
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('"PORT" must be a number');
    });

    it('should default to 3000 when not provided', () => {
      const result = validationSchema.validate({});
      expect(result.error).toBeUndefined();
      expect((result.value as EnvironmentVariables).PORT).toBe(3000);
    });
  });

  describe('CORS_ENABLED', () => {
    it('should accept boolean values', () => {
      const trueResult = validationSchema.validate({
        CORS_ENABLED: true,
      });
      expect(trueResult.error).toBeUndefined();
      expect((trueResult.value as EnvironmentVariables).CORS_ENABLED).toBe(
        true,
      );

      const falseResult = validationSchema.validate({
        CORS_ENABLED: false,
      });
      expect(falseResult.error).toBeUndefined();
      expect((falseResult.value as EnvironmentVariables).CORS_ENABLED).toBe(
        false,
      );
    });

    it('should reject non-boolean values', () => {
      const result = validationSchema.validate({
        CORS_ENABLED: 'yes',
      });
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain(
        '"CORS_ENABLED" must be a boolean',
      );
    });

    it('should default to false when not provided', () => {
      const result = validationSchema.validate({});
      expect(result.error).toBeUndefined();
      expect((result.value as EnvironmentVariables).CORS_ENABLED).toBe(false);
    });
  });

  describe('CORS_ORIGINS', () => {
    it('should accept string values', () => {
      const result = validationSchema.validate({
        CORS_ORIGINS: 'http://localhost:3000,https://example.com',
      });
      expect(result.error).toBeUndefined();
      expect((result.value as EnvironmentVariables).CORS_ORIGINS).toBe(
        'http://localhost:3000,https://example.com',
      );
    });

    it('should accept wildcard *', () => {
      const result = validationSchema.validate({
        CORS_ORIGINS: '*',
      });
      expect(result.error).toBeUndefined();
      expect((result.value as EnvironmentVariables).CORS_ORIGINS).toBe('*');
    });

    it('should default to * when not provided', () => {
      const result = validationSchema.validate({});
      expect(result.error).toBeUndefined();
      expect((result.value as EnvironmentVariables).CORS_ORIGINS).toBe('*');
    });
  });

  describe('SWAGGER_ENABLED', () => {
    it('should accept boolean values', () => {
      const trueResult = validationSchema.validate({
        SWAGGER_ENABLED: true,
      });
      expect(trueResult.error).toBeUndefined();
      expect((trueResult.value as EnvironmentVariables).SWAGGER_ENABLED).toBe(
        true,
      );

      const falseResult = validationSchema.validate({
        SWAGGER_ENABLED: false,
      });
      expect(falseResult.error).toBeUndefined();
      expect((falseResult.value as EnvironmentVariables).SWAGGER_ENABLED).toBe(
        false,
      );
    });

    it('should reject non-boolean values', () => {
      const result = validationSchema.validate({
        SWAGGER_ENABLED: 'yes',
      });
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain(
        '"SWAGGER_ENABLED" must be a boolean',
      );
    });

    it('should default to true when not provided', () => {
      const result = validationSchema.validate({});
      expect(result.error).toBeUndefined();
      expect((result.value as EnvironmentVariables).SWAGGER_ENABLED).toBe(true);
    });
  });

  describe('SWAGGER_URI', () => {
    it('should accept string values', () => {
      const result = validationSchema.validate({
        SWAGGER_URI: '/custom/docs',
      });
      expect(result.error).toBeUndefined();
      expect((result.value as EnvironmentVariables).SWAGGER_URI).toBe(
        '/custom/docs',
      );
    });

    it('should default to /api/docs when not provided', () => {
      const result = validationSchema.validate({});
      expect(result.error).toBeUndefined();
      expect((result.value as EnvironmentVariables).SWAGGER_URI).toBe(
        '/api/docs',
      );
    });
  });

  describe('Full environment validation', () => {
    it('should validate a complete environment object', () => {
      const fullEnv: Partial<EnvironmentVariables> = {
        NODE_ENV: 'production',
        PORT: 5000,
        CORS_ENABLED: true,
        CORS_ORIGINS: 'http://localhost:5000,https://api.example.com',
        SWAGGER_ENABLED: false,
        SWAGGER_URI: '/docs',
      };

      const result = validationSchema.validate(fullEnv);
      expect(result.error).toBeUndefined();
      expect(result.value).toEqual(fullEnv);
    });

    it('should apply defaults for missing values', () => {
      const minimalEnv = {};

      const result = validationSchema.validate(minimalEnv);
      expect(result.error).toBeUndefined();
      expect(result.value).toEqual({
        NODE_ENV: 'development',
        PORT: 3000,
        CORS_ENABLED: false,
        CORS_ORIGINS: '*',
        SWAGGER_ENABLED: true,
        SWAGGER_URI: '/api/docs',
      });
    });
  });
});
