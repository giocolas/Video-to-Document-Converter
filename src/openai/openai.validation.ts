import * as Joi from 'joi';

export const openaiValidationSchema = Joi.object({
  OPENAI_HOST: Joi.string().required(),
  OPENAI_API_KEY: Joi.string().required(),
  OPENAI_PROMPTS_BASE_PATH: Joi.string().required(),
  OPENAI_COMPLETION_PATH: Joi.string().required(),
  OPENAI_COMPLETION_API_VERSION: Joi.string().required(),
  OPENAI_COMPLETION_MODEL: Joi.string().required(),
  OPENAI_EMBEDDINGS_PATH: Joi.string().required(),
  OPENAI_EMBEDDINGS_API_VERSION: Joi.string().required(),
  OPENAI_EMBEDDINGS_MODEL: Joi.string().required(),
});

export interface OpenAIVariables {
  OPENAI_HOST: string;
  OPENAI_API_KEY: string;
  OPENAI_PROMPTS_BASE_PATH: string;
  OPENAI_COMPLETION_PATH: string;
  OPENAI_COMPLETION_API_VERSION: string;
  OPENAI_COMPLETION_MODEL: string;
  OPENAI_EMBEDDINGS_PATH: string;
  OPENAI_EMBEDDINGS_API_VERSION: string;
  OPENAI_EMBEDDINGS_MODEL: string;
}
