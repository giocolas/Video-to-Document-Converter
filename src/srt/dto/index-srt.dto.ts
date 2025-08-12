import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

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

  @ApiProperty({
    description:
      'Optional labels in Markdown format to help categorize and structure the content during SRT to documentation conversion',
    required: false,
    example: `## Content Categories
- **Educational Content**: Technical tutorials and learning materials
- **Development Focus**: Web development, TypeScript, and software architecture
- **Target Audience**: Intermediate to advanced developers
- **Content Type**: Step-by-step tutorial with practical examples

## Content Structure
- **Introduction**: Video overview and objectives
- **Theory**: Conceptual explanations and best practices
- **Practice**: Hands-on implementation and real-world examples
- **Conclusion**: Summary and next steps`,
  })
  @IsString()
  @IsOptional()
  labels?: string;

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
