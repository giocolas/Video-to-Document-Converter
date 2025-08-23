import * as Joi from 'joi';

export const srtValidationSchema = Joi.object({
  SRT_BASE_PATH: Joi.string().required(),
});

export interface SRTVariables {
  SRT_BASE_PATH: string;
}
