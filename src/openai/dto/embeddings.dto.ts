import { IsString, IsNotEmpty, IsArray, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EmbeddingsRequestDto {
  @ApiProperty({
    description:
      'Input text to be converted into numerical vector embeddings. The text should be meaningful content for best results',
    example: 'This is a sample text for embedding generation',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  text: string;
}

export class EmbeddingsResponseDto {
  @ApiProperty({
    description:
      'Array of floating-point numbers representing the semantic meaning of the input text as a high-dimensional vector. Typically contains 1536 dimensions for OpenAI text-embedding models',
    example: [
      0.1, -0.2, 0.35, -0.8, 0.92, 0.15, -0.45, 0.72, -0.33, 0.88, 0.21, -0.67,
      0.44, -0.91, 0.58,
    ],
    type: [Number],
    isArray: true,
  })
  @IsArray()
  @IsNumber({}, { each: true })
  embeddings: number[];
}
