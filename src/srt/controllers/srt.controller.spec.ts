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
    asText: jest.fn(),
  };

  const mockPromptsService = {
    asJson: jest.fn(),
    asManyJson: jest.fn(),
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

      const mockLangResult = { lang: 'en', name: 'English' };
      const mockDomainResult = { srt: mockCompactedSrt };
      const mockHeadersResult = {
        title: 'Introduction to Testing',
        abstract: 'A brief tutorial about testing concepts.',
      };
      const mockContentResult = { text: 'Hello world This is a test subtitle' };
      const mockLabelsResult = {
        items: [{ value: 'tutorial', reason: 'Educational content' }],
      };
      const mockTopicsResult = {
        items: [
          {
            start_at: '00:00:00',
            end_at: '00:00:05',
            title: 'Hello World',
            abstract: 'Basic greeting introduction.',
          },
        ],
      };
      const mockQasResult = [{ items: ['What is this video about?'] }];

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);
      mockTokenizerService.asText.mockReturnValue(
        'Hello world\nThis is a test subtitle',
      );

      // Mock the first asManyJson call (detect-lang and apply-vocabulary)
      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockLangResult,
        mockDomainResult,
      ]);
      // Mock the second asManyJson call (headers and content)
      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockHeadersResult,
        mockContentResult,
      ]);
      // Mock the third asManyJson call (labels, topics, and qas)
      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockLabelsResult,
        mockTopicsResult,
        mockQasResult,
      ]);

      const indexSrtDto: IndexSrtDto = {
        srt: mockSrtContent,
        vocabulary: 'Test vocabulary',
        labels: 'Test labels',
      };

      const result = await controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        mockSrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(mockTokenizerService.asText).toHaveBeenCalledWith(mockTokens, 2);

      expect(mockPromptsService.asManyJson).toHaveBeenCalledTimes(3);
      expect(mockPromptsService.asManyJson).toHaveBeenNthCalledWith(
        1,
        ['@detect-lang', '@srt-index-apply-vocabulary'],
        {
          text: 'Hello world\nThis is a test subtitle',
          srt: mockCompactedSrt,
          vocabulary: 'Test vocabulary',
        },
      );
      expect(mockPromptsService.asManyJson).toHaveBeenNthCalledWith(
        2,
        ['@srt-index-headers', '@srt-index-content'],
        {
          lang: mockLangResult,
          srt: mockDomainResult.srt,
        },
      );
      expect(mockPromptsService.asManyJson).toHaveBeenNthCalledWith(
        3,
        ['@srt-index-labels', '@srt-index-topics', '@generate-qa'],
        {
          lang: mockLangResult,
          srt: mockDomainResult.srt,
          labels: 'Test labels',
          content: mockContentResult.text,
        },
      );

      expect(result).toEqual({
        lang: mockLangResult,
        headers: mockHeadersResult,
        content: mockContentResult.text,
        labels: mockLabelsResult.items,
        topics: mockTopicsResult.items,
        qas: mockQasResult,
        domainSrt: mockDomainResult,
        compactedSrt: mockCompactedSrt,
      });
    });

    it('should handle simple SRT content', async () => {
      const simpleSrtContent = '1\n00:00:00,000 --> 00:00:05,000\nHello world';
      const mockTokens = [
        ['1', '00:00:00,000 --> 00:00:05,000', 'Hello world'],
      ];
      const mockCompactedSrt = '1\n00:00:00,000 --> 00:00:05,000\nHello world';

      const mockLangResult = { lang: 'en', name: 'English' };
      const mockDomainResult = { srt: mockCompactedSrt };
      const mockHeadersResult = {
        title: 'Simple Hello',
        abstract: 'A simple hello message.',
      };
      const mockContentResult = { text: 'Hello world' };
      const mockLabelsResult = { items: [] };
      const mockTopicsResult = { items: [] };
      const mockQasResult = [{ items: [] }];

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);
      mockTokenizerService.asText.mockReturnValue('Hello world');

      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockLangResult,
        mockDomainResult,
      ]);
      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockHeadersResult,
        mockContentResult,
      ]);
      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockLabelsResult,
        mockTopicsResult,
        mockQasResult,
      ]);

      const indexSrtDto: IndexSrtDto = {
        srt: simpleSrtContent,
      };

      const result = await controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        simpleSrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(mockTokenizerService.asText).toHaveBeenCalledWith(mockTokens, 2);
      expect(mockPromptsService.asManyJson).toHaveBeenCalledTimes(3);
      expect(result).toEqual({
        lang: mockLangResult,
        headers: mockHeadersResult,
        content: mockContentResult.text,
        labels: mockLabelsResult.items,
        topics: mockTopicsResult.items,
        qas: mockQasResult,
        domainSrt: mockDomainResult,
        compactedSrt: mockCompactedSrt,
      });
    });

    it('should handle empty SRT content', async () => {
      const emptySrtContent = '';
      const mockTokens: string[][] = [];
      const mockCompactedSrt = '';

      const mockLangResult = { lang: 'unknown', name: 'Unknown' };
      const mockDomainResult = { srt: '' };
      const mockHeadersResult = {
        title: 'Empty Content',
        abstract: 'No content available.',
      };
      const mockContentResult = { text: '' };
      const mockLabelsResult = { items: [] };
      const mockTopicsResult = { items: [] };
      const mockQasResult = [{ items: [] }];

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);
      mockTokenizerService.asText.mockReturnValue('');

      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockLangResult,
        mockDomainResult,
      ]);
      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockHeadersResult,
        mockContentResult,
      ]);
      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockLabelsResult,
        mockTopicsResult,
        mockQasResult,
      ]);

      const indexSrtDto: IndexSrtDto = {
        srt: emptySrtContent,
      };

      const result = await controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        emptySrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(mockTokenizerService.asText).toHaveBeenCalledWith(mockTokens, 2);
      expect(mockPromptsService.asManyJson).toHaveBeenCalledTimes(3);
      expect(result).toEqual({
        lang: mockLangResult,
        headers: mockHeadersResult,
        content: mockContentResult.text,
        labels: mockLabelsResult.items,
        topics: mockTopicsResult.items,
        qas: mockQasResult,
        domainSrt: mockDomainResult,
        compactedSrt: mockCompactedSrt,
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

      const mockLangResult = { lang: 'en', name: 'English' };
      const mockDomainResult = { srt: mockCompactedSrt };
      const mockHeadersResult = {
        title: 'Programming Course',
        abstract: 'A complete programming course for beginners.',
      };
      const mockContentResult = {
        text: '<i>Welcome to the programming course!</i> In this episode we will see: - Variables - Functions - Classes Let\'s start with an example: "Hello World"',
      };
      const mockLabelsResult = {
        items: [
          { value: 'tutorial', reason: 'Educational content' },
          { value: 'programming', reason: 'Technical subject' },
        ],
      };
      const mockTopicsResult = {
        items: [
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
      const mockQasResult = [
        {
          items: [
            'What is this course about?',
            'What programming concepts will be covered?',
          ],
        },
      ];

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);
      mockTokenizerService.asText.mockReturnValue(
        '<i>Welcome to the programming course!</i>\nIn this episode we will see:\n- Variables\n- Functions\n- Classes',
      );

      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockLangResult,
        mockDomainResult,
      ]);
      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockHeadersResult,
        mockContentResult,
      ]);
      mockPromptsService.asManyJson.mockResolvedValueOnce([
        mockLabelsResult,
        mockTopicsResult,
        mockQasResult,
      ]);

      const indexSrtDto: IndexSrtDto = {
        srt: complexSrtContent,
        vocabulary: 'Programming vocabulary',
        labels: 'Educational labels',
      };

      const result = await controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        complexSrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(mockTokenizerService.asText).toHaveBeenCalledWith(mockTokens, 2);
      expect(mockPromptsService.asManyJson).toHaveBeenCalledTimes(3);
      expect(result).toEqual({
        lang: mockLangResult,
        headers: mockHeadersResult,
        content: mockContentResult.text,
        labels: mockLabelsResult.items,
        topics: mockTopicsResult.items,
        qas: mockQasResult,
        domainSrt: mockDomainResult,
        compactedSrt: mockCompactedSrt,
      });
      expect(result.domainSrt.srt).toContain('<i>');
      expect(result.domainSrt.srt).toContain('Hello World');
      expect(result.compactedSrt).toContain('<i>');
      expect(result.compactedSrt).toContain('Hello World');
    });

    it('should handle errors from PromptsService', async () => {
      const mockSrtContent = 'Simple SRT content';
      const mockTokens = [['1', '00:00:00,000 --> 00:00:05,000', 'Test']];
      const mockCompactedSrt = 'Compacted SRT';

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);
      mockTokenizerService.asText.mockReturnValue('Test');
      mockPromptsService.asManyJson.mockRejectedValue(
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
      expect(mockTokenizerService.asText).toHaveBeenCalledWith(mockTokens, 2);
      expect(mockPromptsService.asManyJson).toHaveBeenCalledWith(
        ['@detect-lang', '@srt-index-apply-vocabulary'],
        {
          text: 'Test',
          srt: mockCompactedSrt,
          vocabulary: 'No vocabulary provided!',
        },
      );
    });
  });
});
