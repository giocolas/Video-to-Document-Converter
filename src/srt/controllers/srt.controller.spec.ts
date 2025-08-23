import { Test, TestingModule } from '@nestjs/testing';
import { SrtController } from './srt.controller';
import { IndexSrtDto } from '../dto/index-srt.dto';
import { IndexFileDto } from '../dto/index-file.dto';
import { TokenizerService } from '../services/tokenizer.service';
import { PromptsService } from '../services/prompts.service';
import { SRTService } from '../services/srt.service';
import { OutService } from '../services/out.service';
import * as mergeIndexPartsModule from '../utils/merge-index-parts';
import * as timeModule from '../utils/time';

describe('SrtController', () => {
  let controller: SrtController;

  const mockTokenizerService = {
    tokenize: jest.fn(),
    toString: jest.fn(),
    toText: jest.fn(),
    toTextList: jest.fn(),
  };

  const mockPromptsService = {
    asJson: jest.fn(),
    asManyJson: jest.fn(),
  };

  const mockSRTService = {
    get: jest.fn(),
  };

  const mockOutService = {
    write: jest.fn(),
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
        {
          provide: SRTService,
          useValue: mockSRTService,
        },
        {
          provide: OutService,
          useValue: mockOutService,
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

      const mockResult = { title: 'Introduction to Testing' };

      mockPromptsService.asJson.mockResolvedValue(mockResult);

      const indexSrtDto: IndexSrtDto = {
        srt: mockSrtContent,
        vocabulary: 'Test vocabulary',
        labels: 'Test labels',
      };

      const result = await controller.index(indexSrtDto);

      expect(mockPromptsService.asJson).toHaveBeenCalledWith(
        '@srt-index-one-shot',
        indexSrtDto,
      );

      expect(result).toEqual(mockResult);
    });

    it('should handle simple SRT content', async () => {
      const simpleSrtContent = '1\n00:00:00,000 --> 00:00:05,000\nHello world';
      const mockResult = { title: 'Simple Hello' };

      mockPromptsService.asJson.mockResolvedValue(mockResult);

      const indexSrtDto: IndexSrtDto = {
        srt: simpleSrtContent,
      };

      const result = await controller.index(indexSrtDto);

      expect(mockPromptsService.asJson).toHaveBeenCalledWith(
        '@srt-index-one-shot',
        indexSrtDto,
      );
      expect(result).toEqual(mockResult);
    });

    it('should handle empty SRT content', async () => {
      const emptySrtContent = '';
      const mockResult = { title: 'Empty Content' };

      mockPromptsService.asJson.mockResolvedValue(mockResult);

      const indexSrtDto: IndexSrtDto = {
        srt: emptySrtContent,
      };

      const result = await controller.index(indexSrtDto);

      expect(mockPromptsService.asJson).toHaveBeenCalledWith(
        '@srt-index-one-shot',
        indexSrtDto,
      );
      expect(result).toEqual(mockResult);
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

      const mockResult = { title: 'Programming Course' };

      mockPromptsService.asJson.mockResolvedValue(mockResult);

      const indexSrtDto: IndexSrtDto = {
        srt: complexSrtContent,
        vocabulary: 'Programming vocabulary',
        labels: 'Educational labels',
      };

      const result = await controller.index(indexSrtDto);

      expect(mockPromptsService.asJson).toHaveBeenCalledWith(
        '@srt-index-one-shot',
        indexSrtDto,
      );
      expect(result).toEqual(mockResult);
    });

    it('should handle errors from PromptsService', async () => {
      const mockSrtContent = 'Simple SRT content';

      mockPromptsService.asJson.mockRejectedValue(
        new Error('AI service error'),
      );

      const indexSrtDto: IndexSrtDto = {
        srt: mockSrtContent,
      };

      await expect(controller.index(indexSrtDto)).rejects.toThrow(
        'AI service error',
      );
      expect(mockPromptsService.asJson).toHaveBeenCalledWith(
        '@srt-index-one-shot',
        indexSrtDto,
      );
    });
  });

  describe('indexFile', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should process SRT file and return structured output', async () => {
      const mockFileName = 'test-video.srt';
      const mockRawSrt = `1
00:00:00,000 --> 00:00:05,000
Hello world

2
00:00:05,000 --> 00:00:10,000
This is a test subtitle`;

      const mockLang = { id: 'en', name: 'English' };
      const mockIndexParts = {
        items: [
          {
            start_at: 0,
            end_at: 10000,
            title: 'Introduction',
            content: 'Hello world This is a test subtitle',
            keywords: ['hello', 'test'],
          },
        ],
      };

      const mockRefinedPart = {
        title: 'Introduction Section',
        content: 'A refined introduction content',
        keywords: ['introduction', 'hello', 'test'],
      };

      const mockHead = {
        title: 'Test Video Meeting',
        subtitle: 'Introduction Session',
        abstract: 'A test video about introductions',
        keywords: ['meeting', 'introduction'],
      };

      // Setup mocks
      mockSRTService.get.mockResolvedValue(mockRawSrt);
      mockTokenizerService.tokenize.mockReturnValue([
        { start: 0, end: 5000, text: 'Hello world' },
        { start: 5000, end: 10000, text: 'This is a test subtitle' },
      ]);
      mockTokenizerService.toString.mockReturnValue(mockRawSrt);
      mockTokenizerService.toText.mockReturnValue(
        'Hello world This is a test subtitle',
      );

      // Mock the prompts service calls
      mockPromptsService.asJson
        .mockResolvedValueOnce(mockLang) // @detect-lang
        .mockResolvedValueOnce(mockIndexParts) // @file-index-parts
        .mockResolvedValueOnce(mockRefinedPart) // @file-index-part-refine
        .mockResolvedValueOnce(mockHead); // @file-index-meeting-title

      mockOutService.write.mockResolvedValue(undefined);

      // Mock mergeIndexParts function result
      const mockMergedParts = [
        {
          start_at: 0,
          end_at: 10000,
          title: undefined,
          content: undefined,
          keywords: undefined,
        },
      ];

      // Mock utility functions
      jest
        .spyOn(mergeIndexPartsModule, 'mergeIndexParts')
        .mockReturnValue(mockMergedParts);

      jest.spyOn(timeModule, 'ms2pit').mockReturnValue('00:00:00 - 00:00:10');

      const indexFileDto: IndexFileDto = {
        fileName: mockFileName,
      };

      const result = await controller.indexFile(indexFileDto);

      // Verify service calls
      expect(mockSRTService.get).toHaveBeenCalledWith(mockFileName);
      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(mockRawSrt);
      expect(mockPromptsService.asJson).toHaveBeenCalledTimes(4);
      expect(mockOutService.write).toHaveBeenCalledWith(mockFileName, result);

      expect(result.lang).toEqual(mockLang);
      expect(result.title).toBe(mockHead.title);
      expect(result.contents).toHaveLength(1);
    });

    it('should handle errors from SRTService', async () => {
      const mockFileName = 'nonexistent.srt';

      mockSRTService.get.mockRejectedValue(new Error('File not found'));

      const indexFileDto: IndexFileDto = {
        fileName: mockFileName,
      };

      await expect(controller.indexFile(indexFileDto)).rejects.toThrow(
        'File not found',
      );
      expect(mockSRTService.get).toHaveBeenCalledWith(mockFileName);
    });

    it('should handle errors from PromptsService during language detection', async () => {
      const mockFileName = 'test.srt';
      const mockRawSrt = 'Simple SRT content';

      mockSRTService.get.mockResolvedValue(mockRawSrt);
      mockTokenizerService.tokenize.mockReturnValue([]);
      mockTokenizerService.toString.mockReturnValue(mockRawSrt);
      mockTokenizerService.toText.mockReturnValue('Simple content');

      mockPromptsService.asJson.mockRejectedValue(
        new Error('Language detection failed'),
      );

      const indexFileDto: IndexFileDto = {
        fileName: mockFileName,
      };

      await expect(controller.indexFile(indexFileDto)).rejects.toThrow(
        'Language detection failed',
      );
    });

    it('should handle empty SRT file', async () => {
      const mockFileName = 'empty.srt';
      const mockRawSrt = '';
      const mockTokens: any[] = [];

      const mockLang = { id: 'unknown', name: 'Unknown' };
      const mockIndexParts = { items: [] };
      const mockHead = {
        title: 'Empty Meeting',
        subtitle: '',
        abstract: 'No content available',
        keywords: [],
      };

      mockSRTService.get.mockResolvedValue(mockRawSrt);
      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockRawSrt);
      mockTokenizerService.toText.mockReturnValue('');

      mockPromptsService.asJson
        .mockResolvedValueOnce(mockLang) // @detect-lang
        .mockResolvedValueOnce(mockIndexParts) // @file-index-parts
        .mockResolvedValueOnce(mockHead); // @file-index-meeting-title

      mockOutService.write.mockResolvedValue(undefined);

      // Mock empty merged parts
      jest.spyOn(mergeIndexPartsModule, 'mergeIndexParts').mockReturnValue([]);

      const indexFileDto: IndexFileDto = {
        fileName: mockFileName,
      };

      const result = await controller.indexFile(indexFileDto);

      expect(result.contents).toEqual([]);
      expect(result.title).toBe(mockHead.title);
      expect(mockOutService.write).toHaveBeenCalledWith(mockFileName, result);
    });

    it('should handle multiple parts refinement', async () => {
      const mockFileName = 'multi-part.srt';
      const mockRawSrt = 'Multi-part SRT content';

      const mockLang = { id: 'en', name: 'English' };
      const mockIndexParts = { items: [] };
      const mockMergedParts = [
        {
          start_at: 0,
          end_at: 5000,
          title: undefined,
          content: undefined,
          keywords: undefined,
        },
        {
          start_at: 5000,
          end_at: 10000,
          title: undefined,
          content: undefined,
          keywords: undefined,
        },
      ];

      const mockRefinedPart1 = {
        title: 'Part 1',
        content: 'Content 1',
        keywords: ['keyword1'],
      };

      const mockRefinedPart2 = {
        title: 'Part 2',
        content: 'Content 2',
        keywords: ['keyword2'],
      };

      const mockHead = {
        title: 'Multi-part Meeting',
        subtitle: 'Multiple sections',
        abstract: 'Meeting with multiple parts',
        keywords: ['multi', 'parts'],
      };

      mockSRTService.get.mockResolvedValue(mockRawSrt);
      mockTokenizerService.tokenize.mockReturnValue([]);
      mockTokenizerService.toString.mockReturnValue(mockRawSrt);
      mockTokenizerService.toText.mockReturnValue('Multi-part content');

      mockPromptsService.asJson
        .mockResolvedValueOnce(mockLang) // @detect-lang
        .mockResolvedValueOnce(mockIndexParts) // @file-index-parts
        .mockResolvedValueOnce(mockRefinedPart1) // @file-index-part-refine for part 1
        .mockResolvedValueOnce(mockRefinedPart2) // @file-index-part-refine for part 2
        .mockResolvedValueOnce(mockHead); // @file-index-meeting-title

      mockOutService.write.mockResolvedValue(undefined);

      jest
        .spyOn(mergeIndexPartsModule, 'mergeIndexParts')
        .mockReturnValue(mockMergedParts);
      jest.spyOn(timeModule, 'ms2pit').mockReturnValue('00:00:00 - 00:00:05');

      const indexFileDto: IndexFileDto = {
        fileName: mockFileName,
      };

      const result = await controller.indexFile(indexFileDto);

      expect(mockPromptsService.asJson).toHaveBeenCalledTimes(5); // 1 + 1 + 2 + 1
      expect(result.contents).toHaveLength(2);
      expect(result.contents[0].title).toBe(mockRefinedPart1.title);
      expect(result.contents[1].title).toBe(mockRefinedPart2.title);
    });
  });
});
