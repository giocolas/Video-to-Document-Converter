import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CompletionRequestDto {
  @ApiProperty({
    description: 'Text to be processed for completion',
    example: 'Complete this sentence: The future of AI is',
  })
  @IsString()
  @IsNotEmpty()
  text!: string;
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
