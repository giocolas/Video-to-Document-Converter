import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CompletionRequestDto {
  @ApiProperty({
    description: 'Text to be processed for completion',
    example: 'Complete this sentence: The future of AI is',
  })
  @IsString()
  @IsNotEmpty()
  text!: string;

  @ApiProperty({
    description: 'Temperature',
    example: 0.7,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;

  @ApiProperty({
    description: 'Maximum number of tokens',
    example: 150,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  max_tokens?: number;

  @ApiProperty({
    description: 'Top-p parameter',
    example: 0.9,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  top_p?: number;

  @ApiProperty({
    description: 'Frequency penalty',
    example: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(-2)
  @Max(2)
  frequency_penalty?: number;

  @ApiProperty({
    description: 'Presence penalty',
    example: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(-2)
  @Max(2)
  presence_penalty?: number;
}

export class CompletionResponseDto {
  @ApiProperty({
    description: 'Generated completion text',
    example: 'The future of AI is bright and full of possibilities.',
  })
  @IsString()
  @IsNotEmpty()
  completion!: string;
}
