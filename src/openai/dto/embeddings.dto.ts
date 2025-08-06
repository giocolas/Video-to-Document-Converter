import { IsString, IsNotEmpty, IsArray, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EmbeddingsRequestDto {
  @ApiProperty({
    description: 'Text to be converted to embeddings',
    example: 'This is a sample text for embedding generation',
  })
  @IsString()
  @IsNotEmpty()
  text: string;
}

export class EmbeddingsResponseDto {
  @ApiProperty({
    description: 'Array of numerical embeddings representing the input text',
    example: [0.1, -0.2, 0.35, -0.8, 0.92],
    type: [Number],
  })
  @IsArray()
  @IsNumber({}, { each: true })
  embeddings: number[];
}
