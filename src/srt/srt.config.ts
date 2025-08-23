import { registerAs } from '@nestjs/config';
import { srtValidationSchema } from './srt.validation';

export default registerAs('srt', () => ({
  srtBasePath: process.env.SRT_BASE_PATH,
}));

export const srtValidation = {
  validationSchema: srtValidationSchema,
  validationOptions: {
    abortEarly: true,
    allowUnknown: true,
  },
};
