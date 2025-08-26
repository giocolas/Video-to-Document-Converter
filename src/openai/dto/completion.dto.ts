import {
  IsArray,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  Max,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ImageDto } from './image.dto';

export class CompletionRequestDto {
  @ApiProperty({
    description: 'Input text to be processed for completion by the AI model',
    example: 'Complete this sentence: The future of AI is',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  text!: string;

  @ApiProperty({
    required: false,
    description: 'An array of images to include in the request.',
    type: [ImageDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImageDto)
  images?: ImageDto[];

  @ApiProperty({
    description:
      'Controls randomness in the output. Higher values (towards 2) make output more random, lower values (towards 0) make it more focused and deterministic',
    example: 0.7,
    minimum: 0,
    maximum: 2,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;

  @ApiProperty({
    description:
      'Maximum number of tokens to generate in the completion. One token is roughly 4 characters for normal English text',
    example: 150,
    minimum: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  max_tokens?: number;

  @ApiProperty({
    description:
      'An alternative to sampling with temperature. Controls diversity via nucleus sampling where 1.0 means all tokens are considered',
    example: 0.9,
    minimum: 0,
    maximum: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  top_p?: number;

  @ApiProperty({
    description:
      'Penalizes new tokens based on their existing frequency in the text. Positive values reduce repetition of frequently used words',
    example: 0.5,
    minimum: -2,
    maximum: 2,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(-2)
  @Max(2)
  frequency_penalty?: number;

  @ApiProperty({
    description:
      'Penalizes new tokens based on whether they appear in the text so far. Positive values encourage the model to talk about new topics',
    example: 0.6,
    minimum: -2,
    maximum: 2,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(-2)
  @Max(2)
  presence_penalty?: number;
}

export class CompletionResponseDto {
  @ApiProperty({
    description: 'AI-generated text completion based on the input prompt',
    example:
      'The future of AI is bright and full of possibilities, promising to revolutionize industries and enhance human capabilities.',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  completion!: string;
}
