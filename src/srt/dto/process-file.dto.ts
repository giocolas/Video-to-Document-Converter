import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ProcessFileDto {
  @ApiProperty({
    description: 'The SRT file to process',
    example: 'name_of_the_srt_file_with_or_without_srt_extension',
  })
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @ApiProperty({
    description:
      'Optional vocabulary in Markdown format providing definitions and context for technical terms used in the SRT content',
    required: false,
    example: `## Technical Vocabulary

### Web Development Terms
- **TypeScript**: A strongly typed programming language that builds on JavaScript
- **Clean Code Architecture**: Design principles focusing on readable, maintainable, and scalable code
- **Code Quality**: Measures of code maintainability, reliability, and performance

### Development Concepts
- **Advanced Techniques**: Sophisticated programming patterns and methodologies
- **Real-world Example**: Practical implementation scenarios that mirror actual production environments
- **Tutorial**: Educational content designed to teach specific skills or concepts

### Architecture Patterns
- **Modular Design**: Breaking down applications into independent, reusable components
- **Best Practices**: Established methods and conventions that lead to better software development outcomes`,
  })
  @IsString()
  @IsOptional()
  vocabulary?: string;
}
