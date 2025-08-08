import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class IndexSrtDto {
  @ApiProperty({
    description: 'The SRT content to index',
    example: `1
00:00:00,000 --> 00:00:05,000
Welcome to our video tutorial

2
00:00:06,500 --> 00:00:12,000
Today we will learn about
advanced web development techniques

3
00:00:13,500 --> 00:00:18,000
First, let's discuss the importance
of clean code architecture

4
00:00:18,500 --> 00:00:23,500
We'll explore TypeScript features
and how they improve code quality

5
00:00:25,500 --> 00:00:30,000
Finally, we'll implement
a real-world example together`,
  })
  @IsString()
  @IsNotEmpty()
  srt: string;
}
