import { Test, TestingModule } from '@nestjs/testing';
import { PromptsService } from './prompts.service';
import { CompletionsService } from '../../openai';
import { VideoAnalysis } from '../dto/video-analysis.dto';

describe('PromptsService', () => {
  let service: PromptsService;
  let mockCompletionsService: jest.Mocked<CompletionsService>;

  beforeEach(async () => {
    const mockCompletionsServiceValue = {
      jsonPrompt: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromptsService,
        {
          provide: CompletionsService,
          useValue: mockCompletionsServiceValue,
        },
      ],
    }).compile();

    service = module.get<PromptsService>(PromptsService);
    mockCompletionsService = module.get(CompletionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('analyzeSRT', () => {
    it('should analyze SRT content and return structured video analysis', async () => {
      const mockSrtContent = `1
00:00:00,000 --> 00:00:05,000
Welcome to the programming course

2
00:00:05,000 --> 00:00:10,000
Today we will learn about variables

3
00:00:10,000 --> 00:00:15,000
Let's start with an example`;

      const expectedAnalysis: VideoAnalysis = {
        video_type: 'tutorial',
        title: 'Programming Course Introduction',
        abstract: 'An introductory programming course covering basic concepts.',
        main_topics: [
          {
            start_at: '00:00:00',
            end_at: '00:00:05',
            title: 'Course Welcome',
            abstract: 'Introduction to the programming course.',
          },
          {
            start_at: '00:00:05',
            end_at: '00:00:10',
            title: 'Variables Topic',
            abstract: 'Learning about variables in programming.',
          },
          {
            start_at: '00:00:10',
            end_at: '00:00:15',
            title: 'Practical Example',
            abstract: 'Starting with a practical example.',
          },
        ],
      };

      mockCompletionsService.jsonPrompt.mockResolvedValue([
        expectedAnalysis,
        {} as any,
      ]);

      const result = await service.analyzeSRT({ srt: mockSrtContent });

      const jsonPromptSpy = jest.spyOn(mockCompletionsService, 'jsonPrompt');
      expect(jsonPromptSpy).toHaveBeenCalledWith(
        `
  Subtitle text:
  ---
  {{srt}}`,
        {
          system: `
  Analyze the subtitle text below and return a JSON object:
  {
    "video_type": "<presentation|meeting|tutorial|interview|other>",
    "title": "<video title, max 10 words>",
    "abstract": "<video abstract, 1-2 sentences>",
    "main_topics": [
      {
        "start_at": "<hh:mm:ss>",
        "end_at": "<hh:mm:ss>",
        "title": "<topic title, max 10 words>",
        "abstract": "<topic abstract, 1-2 sentences>"
      },
      ...
    ]
  }`,
          variables: {
            srt: mockSrtContent,
          },
        },
      );

      expect(result).toEqual(expectedAnalysis);
    });

    it('should handle empty SRT content', async () => {
      const emptySrtContent = '';
      const expectedAnalysis: VideoAnalysis = {
        video_type: 'other',
        title: 'Empty Video',
        abstract: 'No content available for analysis.',
        main_topics: [],
      };

      mockCompletionsService.jsonPrompt.mockResolvedValue([
        expectedAnalysis,
        {} as any,
      ]);

      const result = await service.analyzeSRT({ srt: emptySrtContent });

      const jsonPromptSpy = jest.spyOn(mockCompletionsService, 'jsonPrompt');
      expect(jsonPromptSpy).toHaveBeenCalledWith(
        `
  Subtitle text:
  ---
  {{srt}}`,
        {
          system: `
  Analyze the subtitle text below and return a JSON object:
  {
    "video_type": "<presentation|meeting|tutorial|interview|other>",
    "title": "<video title, max 10 words>",
    "abstract": "<video abstract, 1-2 sentences>",
    "main_topics": [
      {
        "start_at": "<hh:mm:ss>",
        "end_at": "<hh:mm:ss>",
        "title": "<topic title, max 10 words>",
        "abstract": "<topic abstract, 1-2 sentences>"
      },
      ...
    ]
  }`,
          variables: {
            srt: emptySrtContent,
          },
        },
      );

      expect(result).toEqual(expectedAnalysis);
    });

    it('should handle SRT content with special characters and formatting', async () => {
      const complexSrtContent = `1
00:00:00,000 --> 00:00:05,000
<i>Welcome to the <b>Advanced</b> Course!</i>

2
00:00:05,000 --> 00:00:10,000
Topics include:
- Object-Oriented Programming
- Design Patterns
- Best Practices

3
00:00:10,000 --> 00:00:15,000
"Let's dive into the details," said the instructor.`;

      const expectedAnalysis: VideoAnalysis = {
        video_type: 'tutorial',
        title: 'Advanced Programming Course',
        abstract:
          'An advanced course covering OOP, design patterns, and best practices.',
        main_topics: [
          {
            start_at: '00:00:00',
            end_at: '00:00:05',
            title: 'Course Introduction',
            abstract: 'Welcome to the advanced programming course.',
          },
          {
            start_at: '00:00:05',
            end_at: '00:00:10',
            title: 'Course Topics Overview',
            abstract: 'Overview of advanced programming topics.',
          },
          {
            start_at: '00:00:10',
            end_at: '00:00:15',
            title: 'Instructor Introduction',
            abstract: 'Instructor preparing to dive into details.',
          },
        ],
      };

      mockCompletionsService.jsonPrompt.mockResolvedValue([
        expectedAnalysis,
        {} as any,
      ]);

      const result = await service.analyzeSRT({ srt: complexSrtContent });

      const jsonPromptSpy = jest.spyOn(mockCompletionsService, 'jsonPrompt');
      expect(jsonPromptSpy).toHaveBeenCalledWith(
        `
  Subtitle text:
  ---
  {{srt}}`,
        {
          system: `
  Analyze the subtitle text below and return a JSON object:
  {
    "video_type": "<presentation|meeting|tutorial|interview|other>",
    "title": "<video title, max 10 words>",
    "abstract": "<video abstract, 1-2 sentences>",
    "main_topics": [
      {
        "start_at": "<hh:mm:ss>",
        "end_at": "<hh:mm:ss>",
        "title": "<topic title, max 10 words>",
        "abstract": "<topic abstract, 1-2 sentences>"
      },
      ...
    ]
  }`,
          variables: {
            srt: complexSrtContent,
          },
        },
      );

      expect(result).toEqual(expectedAnalysis);
    });

    it('should handle different video types correctly', async () => {
      const meetingSrtContent = `1
00:00:00,000 --> 00:00:05,000
Good morning everyone, let's start our weekly standup

2
00:00:05,000 --> 00:00:10,000
John, can you update us on your progress?

3
00:00:10,000 --> 00:00:15,000
Sure, I completed the authentication feature`;

      const expectedMeetingAnalysis: VideoAnalysis = {
        video_type: 'meeting',
        title: 'Weekly Team Standup',
        abstract: 'Team standup meeting discussing project progress.',
        main_topics: [
          {
            start_at: '00:00:00',
            end_at: '00:00:05',
            title: 'Meeting Start',
            abstract: 'Opening of the weekly standup meeting.',
          },
          {
            start_at: '00:00:05',
            end_at: '00:00:15',
            title: 'Progress Updates',
            abstract: 'Team members sharing their progress updates.',
          },
        ],
      };

      mockCompletionsService.jsonPrompt.mockResolvedValue([
        expectedMeetingAnalysis,
        {} as any,
      ]);

      const result = await service.analyzeSRT({ srt: meetingSrtContent });

      expect(result.video_type).toBe('meeting');
      expect(result).toEqual(expectedMeetingAnalysis);
    });

    it('should handle errors from CompletionsService', async () => {
      const srtContent = 'Sample SRT content';
      const errorMessage = 'OpenAI API error';

      mockCompletionsService.jsonPrompt.mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(service.analyzeSRT({ srt: srtContent })).rejects.toThrow(
        errorMessage,
      );

      const jsonPromptSpy = jest.spyOn(mockCompletionsService, 'jsonPrompt');
      expect(jsonPromptSpy).toHaveBeenCalledWith(
        `
  Subtitle text:
  ---
  {{srt}}`,
        {
          system: `
  Analyze the subtitle text below and return a JSON object:
  {
    "video_type": "<presentation|meeting|tutorial|interview|other>",
    "title": "<video title, max 10 words>",
    "abstract": "<video abstract, 1-2 sentences>",
    "main_topics": [
      {
        "start_at": "<hh:mm:ss>",
        "end_at": "<hh:mm:ss>",
        "title": "<topic title, max 10 words>",
        "abstract": "<topic abstract, 1-2 sentences>"
      },
      ...
    ]
  }`,
          variables: {
            srt: srtContent,
          },
        },
      );
    });

    it('should handle long SRT content with multiple topics', async () => {
      const longSrtContent = `1
00:00:00,000 --> 00:00:10,000
Today we're going to learn about web development

2
00:00:10,000 --> 00:00:20,000
First, let's talk about HTML basics

3
00:00:20,000 --> 00:00:30,000
HTML stands for HyperText Markup Language

4
00:00:30,000 --> 00:00:40,000
Now let's move on to CSS styling

5
00:00:40,000 --> 00:00:50,000
CSS controls the visual presentation

6
00:00:50,000 --> 00:01:00,000
Finally, we'll discuss JavaScript functionality`;

      const expectedLongAnalysis: VideoAnalysis = {
        video_type: 'tutorial',
        title: 'Complete Web Development Guide',
        abstract:
          'Comprehensive tutorial covering HTML, CSS, and JavaScript fundamentals.',
        main_topics: [
          {
            start_at: '00:00:00',
            end_at: '00:00:10',
            title: 'Introduction',
            abstract: 'Introduction to web development concepts.',
          },
          {
            start_at: '00:00:10',
            end_at: '00:00:30',
            title: 'HTML Basics',
            abstract: 'Understanding HTML and its fundamentals.',
          },
          {
            start_at: '00:00:30',
            end_at: '00:00:50',
            title: 'CSS Styling',
            abstract: 'Learning CSS for visual presentation.',
          },
          {
            start_at: '00:00:50',
            end_at: '00:01:00',
            title: 'JavaScript Functionality',
            abstract: 'Introduction to JavaScript programming.',
          },
        ],
      };

      mockCompletionsService.jsonPrompt.mockResolvedValue([
        expectedLongAnalysis,
        {} as any,
      ]);

      const result = await service.analyzeSRT({ srt: longSrtContent });

      expect(result).toEqual(expectedLongAnalysis);
      expect(result.main_topics).toHaveLength(4);
      expect(result.main_topics[0].title).toBe('Introduction');
      expect(result.main_topics[3].title).toBe('JavaScript Functionality');
    });
  });
});
