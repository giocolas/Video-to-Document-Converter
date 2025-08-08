import { Test, TestingModule } from '@nestjs/testing';
import { SrtController } from './srt.controller';
import { IndexSrtDto } from '../dto/index-srt.dto';
import { TokenizerService } from '../services/tokenizer.service';
import { PromptsService } from '../services/prompts.service';

describe('SrtController', () => {
  let controller: SrtController;

  const mockTokenizerService = {
    tokenize: jest.fn(),
    toString: jest.fn(),
  };

  const mockPromptsService = {
    analyzeSRT: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SrtController],
      providers: [
        {
          provide: TokenizerService,
          useValue: mockTokenizerService,
        },
        {
          provide: PromptsService,
          useValue: mockPromptsService,
        },
      ],
    }).compile();

    controller = module.get<SrtController>(SrtController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('index', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should return the SRT content, tokens and AI analysis from the request body', async () => {
      const mockSrtContent = `1
00:00:00,000 --> 00:00:05,000
Hello world

2
00:00:05,000 --> 00:00:10,000
This is a test subtitle`;

      const mockTokens = [
        ['1', '00:00:00,000 --> 00:00:05,000', 'Hello world'],
        ['2', '00:00:05,000 --> 00:00:10,000', 'This is a test subtitle'],
      ];

      const mockCompactedSrt = `1
00:00:00,000 --> 00:00:05,000
Hello world

2
00:00:05,000 --> 00:00:10,000
This is a test subtitle`;

      const mockPromptResult = {
        video_type: 'tutorial',
        title: 'Introduction to Testing',
        abstract: 'A brief tutorial about testing concepts.',
        main_topics: [
          {
            start_at: '00:00:00',
            end_at: '00:00:05',
            title: 'Hello World',
            abstract: 'Basic greeting introduction.',
          },
        ],
      };

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);
      mockPromptsService.analyzeSRT.mockResolvedValue(mockPromptResult);

      const indexSrtDto: IndexSrtDto = {
        srt: mockSrtContent,
      };

      const result = await controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        mockSrtContent,
      );
      expect(mockTokenizerService.tokenize).toHaveBeenCalledTimes(1);
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(mockTokenizerService.toString).toHaveBeenCalledTimes(1);
      expect(mockPromptsService.analyzeSRT).toHaveBeenCalledWith({
        srt: mockCompactedSrt,
      });
      expect(mockPromptsService.analyzeSRT).toHaveBeenCalledTimes(1);
      expect(result).toEqual({
        result: mockPromptResult,
        tokens: mockTokens,
        compactedSrt: mockCompactedSrt,
        srt: mockSrtContent,
      });
    });

    it('should handle simple SRT content', async () => {
      const simpleSrtContent = '1\n00:00:00,000 --> 00:00:05,000\nHello world';
      const mockTokens = [
        ['1', '00:00:00,000 --> 00:00:05,000', 'Hello world'],
      ];
      const mockCompactedSrt = '1\n00:00:00,000 --> 00:00:05,000\nHello world';

      const mockPromptResult = {
        video_type: 'other',
        title: 'Simple Hello',
        abstract: 'A simple hello message.',
        main_topics: [],
      };

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);
      mockPromptsService.analyzeSRT.mockResolvedValue(mockPromptResult);

      const indexSrtDto: IndexSrtDto = {
        srt: simpleSrtContent,
      };

      const result = await controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        simpleSrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(mockPromptsService.analyzeSRT).toHaveBeenCalledWith({
        srt: mockCompactedSrt,
      });
      expect(result).toEqual({
        result: mockPromptResult,
        tokens: mockTokens,
        compactedSrt: mockCompactedSrt,
        srt: simpleSrtContent,
      });
    });

    it('should handle empty SRT content', async () => {
      const emptySrtContent = '';
      const mockTokens: string[][] = [];
      const mockCompactedSrt = '';

      const mockPromptResult = {
        video_type: 'other',
        title: 'Empty Content',
        abstract: 'No content available.',
        main_topics: [],
      };

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);
      mockPromptsService.analyzeSRT.mockResolvedValue(mockPromptResult);

      const indexSrtDto: IndexSrtDto = {
        srt: emptySrtContent,
      };

      const result = await controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        emptySrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(mockPromptsService.analyzeSRT).toHaveBeenCalledWith({
        srt: mockCompactedSrt,
      });
      expect(result).toEqual({
        result: mockPromptResult,
        tokens: mockTokens,
        compactedSrt: mockCompactedSrt,
        srt: emptySrtContent,
      });
    });

    it('should handle multi-line SRT content with special characters', async () => {
      const complexSrtContent = `1
00:00:00,000 --> 00:00:05,000
<i>Welcome to the programming course!</i>

2
00:00:05,000 --> 00:00:10,000
In this episode we will see:
- Variables
- Functions
- Classes

3
00:00:10,000 --> 00:00:15,000
Let's start with an example: "Hello World"`;

      const mockTokens = [
        [
          '1',
          '00:00:00,000 --> 00:00:05,000',
          '<i>Welcome to the programming course!</i>',
        ],
        [
          '2',
          '00:00:05,000 --> 00:00:10,000',
          'In this episode we will see:\n- Variables\n- Functions\n- Classes',
        ],
        [
          '3',
          '00:00:10,000 --> 00:00:15,000',
          'Let\'s start with an example: "Hello World"',
        ],
      ];

      const mockCompactedSrt = `1
00:00:00,000 --> 00:00:05,000
<i>Welcome to the programming course!</i>

2
00:00:05,000 --> 00:00:10,000
In this episode we will see:
- Variables
- Functions
- Classes

3
00:00:10,000 --> 00:00:15,000
Let's start with an example: "Hello World"`;

      const mockPromptResult = {
        video_type: 'tutorial',
        title: 'Programming Course',
        abstract: 'A complete programming course for beginners.',
        main_topics: [
          {
            start_at: '00:00:00',
            end_at: '00:00:05',
            title: 'Introduction',
            abstract: 'Welcome to the course.',
          },
          {
            start_at: '00:00:05',
            end_at: '00:00:10',
            title: 'Course Topics',
            abstract: 'Overview of the topics.',
          },
          {
            start_at: '00:00:10',
            end_at: '00:00:15',
            title: 'First Example',
            abstract: 'Hello World example.',
          },
        ],
      };

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);
      mockPromptsService.analyzeSRT.mockResolvedValue(mockPromptResult);

      const indexSrtDto: IndexSrtDto = {
        srt: complexSrtContent,
      };

      const result = await controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        complexSrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(mockPromptsService.analyzeSRT).toHaveBeenCalledWith({
        srt: mockCompactedSrt,
      });
      expect(result).toEqual({
        result: mockPromptResult,
        tokens: mockTokens,
        compactedSrt: mockCompactedSrt,
        srt: complexSrtContent,
      });
      expect(result.srt).toContain('<i>');
      expect(result.srt).toContain('Hello World');
      expect(result.compactedSrt).toContain('<i>');
      expect(result.compactedSrt).toContain('Hello World');
    });

    it('should handle errors from PromptsService', async () => {
      const mockSrtContent = 'Simple SRT content';
      const mockTokens = [['1', '00:00:00,000 --> 00:00:05,000', 'Test']];
      const mockCompactedSrt = 'Compacted SRT';

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);
      mockPromptsService.analyzeSRT.mockRejectedValue(
        new Error('AI service error'),
      );

      const indexSrtDto: IndexSrtDto = {
        srt: mockSrtContent,
      };

      await expect(controller.index(indexSrtDto)).rejects.toThrow(
        'AI service error',
      );
      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        mockSrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(mockPromptsService.analyzeSRT).toHaveBeenCalledWith({
        srt: mockCompactedSrt,
      });
    });
  });
});
