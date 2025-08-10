import { registerAs } from '@nestjs/config';
import { openaiValidationSchema } from './openai.validation';

export default registerAs('openai', () => ({
  host: process.env.OPENAI_HOST,
  apiKey: process.env.OPENAI_API_KEY,
  promptsBasePath: process.env.OPENAI_PROMPTS_BASE_PATH,
  completionPath: process.env.OPENAI_COMPLETION_PATH,
  completionApiVersion: process.env.OPENAI_COMPLETION_API_VERSION,
  completionModel: process.env.OPENAI_COMPLETION_MODEL,
  embeddingsPath: process.env.OPENAI_EMBEDDINGS_PATH,
  embeddingsApiVersion: process.env.OPENAI_EMBEDDINGS_API_VERSION,
  embeddingsModel: process.env.OPENAI_EMBEDDINGS_MODEL,
}));

export const openaiValidation = registerAs('openaiValidation', () => ({
  validationSchema: openaiValidationSchema,
  validationOptions: {
    abortEarly: true,
    allowUnknown: true,
  },
}));
