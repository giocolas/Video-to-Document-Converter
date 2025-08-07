import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class IndexSrtDto {
  @ApiProperty({
    description: 'The SRT content to index',
    example: '1\n00:00:00,000 --> 00:00:05,000\nHello world',
  })
  @IsString()
  @IsNotEmpty()
  srt: string;
}
