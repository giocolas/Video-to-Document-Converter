import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),

  // CORS Configuration
  CORS_ENABLED: Joi.boolean().default(false),
  CORS_ORIGINS: Joi.string().default('*'),

  // Swagger Configuration
  SWAGGER_ENABLED: Joi.boolean().default(true),
  SWAGGER_URI: Joi.string().default('/api/docs'),
});

export interface EnvironmentVariables {
  NODE_ENV: string;
  PORT: number;

  // CORS Configuration
  CORS_ENABLED: boolean;
  CORS_ORIGINS: string;

  // Swagger Configuration
  SWAGGER_ENABLED: boolean;
  SWAGGER_URI: string;
}
