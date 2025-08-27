import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class IndexFileDto {
  @ApiProperty({
    description: 'The SRT file to index',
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

class LangDto {
  @ApiProperty({
    description: 'Language code (ISO 639-1)',
    example: 'it',
  })
  id: string;

  @ApiProperty({
    description: 'Full language name',
    example: 'Italian',
  })
  name: string;
}

class QuestionAnswersDto {
  @ApiProperty({
    description: 'The question being answered',
    example: 'What is Kubernetes?',
  })
  q: string;

  @ApiProperty({
    description: 'The answer to the question',
    example: 'Kubernetes is an open-source container orchestration platform.',
  })
  a: string;
}

class ContentSectionDto {
  @ApiProperty({
    description: 'Timestamp in SRT format (HH:MM:SS,mmm --> HH:MM:SS,mmm)',
    example: '00:02:30,000 --> 00:05:15,500',
  })
  time: string;

  @ApiProperty({
    description: 'Section title or topic',
    example: 'Introduction to Kubernetes Pods',
  })
  title: string;

  @ApiProperty({
    description: 'Detailed content or transcript for this section',
    example:
      'In this section we explore what Kubernetes Pods are, their structure and how they are used to group related containers...',
  })
  content: string;

  @ApiProperty({
    description: 'Specific keywords for this content section',
    example: ['Pod', 'Container', 'Kubernetes', 'Cluster'],
    required: false,
  })
  @IsOptional()
  keywords?: string[];

  @ApiProperty({
    description:
      'Array of questions and answers related to this content section',
    type: [QuestionAnswersDto],
    required: false,
  })
  @IsOptional()
  questions?: QuestionAnswersDto[];
}

export class IndexFileOutputDto {
  @ApiProperty({
    description: 'Language information detected from the SRT content',
    type: LangDto,
    example: {
      id: 'it',
      name: 'Italian',
    },
  })
  lang: LangDto;

  @ApiProperty({
    description: 'Main title of the video/content derived from the SRT file',
    example: 'Demystifying Kubernetes: Complete Practical Course',
  })
  title: string;

  @ApiProperty({
    description: 'Subtitle or secondary title providing additional context',
    example:
      'A complete guide to get started with Kubernetes from theory to practice',
  })
  subtitle: string;

  @ApiProperty({
    description: 'Abstract or summary of the content covered in the video',
    example:
      'This video provides a comprehensive overview of Kubernetes, starting from basic concepts to practical implementations. Topics covered include pods, services, deployments and best practices for managing containerized clusters.',
  })
  abstract: string;

  @ApiProperty({
    description: 'Array of main keywords extracted from the content',
    example: [
      'Kubernetes',
      'Docker',
      'Containers',
      'DevOps',
      'Cloud Native',
      'Orchestration',
    ],
    required: false,
  })
  @IsOptional()
  keywords?: string[];

  @ApiProperty({
    description:
      'Array of indexed content sections with timestamps and detailed information',
    type: [ContentSectionDto],
    example: [
      {
        time: '00:02:30,000 --> 00:05:15,500',
        title: 'Introduction to Kubernetes Pods',
        content:
          'In this section we explore what Kubernetes Pods are, their structure and how they are used to group related containers. A Pod represents the smallest deployable unit in Kubernetes...',
        keywords: ['Pod', 'Container', 'Kubernetes', 'Cluster'],
        questions: [
          {
            q: 'What is a Kubernetes Pod?',
            a: 'A Kubernetes Pod is the smallest deployable unit in Kubernetes, representing a single instance of a running process in a cluster.',
          },
        ],
      },
      {
        time: '00:05:15,500 --> 00:08:45,200',
        title: 'Services and Networking',
        content:
          'Now we see how Services enable communication between Pods and access from outside the cluster. Services provide a stable endpoint...',
        keywords: ['Services', 'Networking', 'ClusterIP', 'NodePort'],
        questions: [
          {
            q: 'What is a Kubernetes Service?',
            a: 'A Kubernetes Service is an abstraction that defines a logical set of Pods and a policy by which to access them.',
          },
        ],
      },
    ],
  })
  contents: ContentSectionDto[];
}
