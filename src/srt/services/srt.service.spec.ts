import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { SRTService } from './srt.service';
import { TokenizerService } from './tokenizer.service';
import { PromptsService } from './prompts.service';
import { OutService } from './out.service';
import { SRTVariables } from '../srt.validation';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ProcessSrtDto } from '../dto/process-srt.dto';
import { ProcessFileDto } from '../dto/process-file.dto';
import * as mergeIndexPartsModule from '../utils/merge-index-parts';
import * as timeModule from '../utils/time';
import { SrtOutputDto } from '../dto/srt-output.dto';
import { validate } from 'class-validator';

// Mock the fs module
jest.mock('fs/promises');

describe('SRTService', () => {
  let service: SRTService;
  let mockConfigService: jest.Mocked<ConfigService<SRTVariables>>;
  let mockFs: jest.Mocked<typeof fs>;

  const mockTokenizerService = {
    tokenize: jest.fn(),
    toString: jest.fn(),
    toText: jest.fn(),
    toTextList: jest.fn(),
    splitToChunks: jest.fn(),
  };

  const mockPromptsService = {
    asJson: jest.fn(),
    asManyJson: jest.fn(),
  };

  const mockOutService = {
    write: jest.fn(),
  };

  beforeEach(async () => {
    mockFs = fs as jest.Mocked<typeof fs>;

    const mockConfigServiceValue = {
      get: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SRTService,
        {
          provide: ConfigService,
          useValue: mockConfigServiceValue,
        },
        {
          provide: TokenizerService,
          useValue: mockTokenizerService,
        },
        {
          provide: PromptsService,
          useValue: mockPromptsService,
        },

        {
          provide: OutService,
          useValue: mockOutService,
        },
      ],
    }).compile();

    service = module.get<SRTService>(SRTService);
    mockConfigService = module.get(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('get', () => {
    beforeEach(() => {
      mockConfigService.get.mockReturnValue('/base/path');
    });

    it('should read and return file content', async () => {
      const mockContent = `1
00:00:00,000 --> 00:00:05,000
Hello world

2
00:00:05,000 --> 00:00:10,000
This is a test`;

      mockFs.readFile.mockResolvedValue(mockContent + '   '); // Add whitespace to test trim

      const result = await service.get('test-file');

      const mockConfigServiceSpy = jest.spyOn(mockConfigService, 'get');
      expect(mockConfigServiceSpy).toHaveBeenCalledWith('SRT_BASE_PATH');
      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join('/base/path', 'test-file.srt'),
        'utf-8',
      );
      expect(result).toBe(mockContent);
    });

    it('should throw error when file not found', async () => {
      const error = new Error('File not found') as NodeJS.ErrnoException;
      error.code = 'ENOENT';
      mockFs.readFile.mockRejectedValue(error);

      await expect(service.get('non-existent-file')).rejects.toThrow(
        'SRT file not found: non-existent-file.srt',
      );
    });

    it('should rethrow other errors', async () => {
      const error = new Error('Permission denied');
      mockFs.readFile.mockRejectedValue(error);

      await expect(service.get('test-file')).rejects.toThrow(
        'Permission denied',
      );
    });
  });

  describe('normalizeFilePath', () => {
    it('should normalize file path by removing leading and trailing slashes', () => {
      const expectedResponse = 'test-file.srt';
      const result = service.normalizeFilePath('/test-file/');

      expect(result).toBe(expectedResponse);
    });

    it('should add .srt extension if not present', () => {
      const expectedResponse = 'test-file.srt';
      const result = service.normalizeFilePath('test-file');

      expect(result).toBe(expectedResponse);
    });

    it('should not add .srt extension if already present', () => {
      const expectedResponse = 'test-file.srt';
      const result = service.normalizeFilePath('test-file.srt');

      expect(result).toBe(expectedResponse);
    });

    it('should handle files with other extensions', () => {
      const expectedResponse = 'test-file.txt';
      const result = service.normalizeFilePath('test-file.txt');

      expect(result).toBe(expectedResponse);
    });

    it('should handle complex file paths', () => {
      const expectedResponse = 'subfolder/test-file.srt';
      const result = service.normalizeFilePath('///subfolder/test-file///');

      expect(result).toBe(expectedResponse);
    });
  });

  describe('ProcessSrtDto validation', () => {
    it('should create and validate ProcessSrtDto instance', async () => {
      const processSrtDto = new ProcessSrtDto();
      processSrtDto.srt = `1
00:00:00,000 --> 00:00:05,000
Welcome to our video tutorial

2
00:00:06,500 --> 00:00:12,000
Today we will learn about
advanced web development techniques`;

      processSrtDto.vocabulary = `## Technical Vocabulary

### Web Development Terms
- **TypeScript**: A strongly typed programming language that builds on JavaScript
- **Clean Code Architecture**: Design principles focusing on readable, maintainable, and scalable code`;

      const errors = await validate(processSrtDto);
      expect(errors.length).toBe(0);
      expect(processSrtDto.srt).toContain('Welcome to our video tutorial');
      expect(processSrtDto.vocabulary).toContain('TypeScript');
    });

    it('should create ProcessSrtDto instance without vocabulary', async () => {
      const processSrtDto = new ProcessSrtDto();
      processSrtDto.srt = `1
00:00:00,000 --> 00:00:05,000
Simple test content`;

      const errors = await validate(processSrtDto);
      expect(errors.length).toBe(0);
      expect(processSrtDto.srt).toBe(
        '1\n00:00:00,000 --> 00:00:05,000\nSimple test content',
      );
      expect(processSrtDto.vocabulary).toBeUndefined();
    });

    it('should fail validation for ProcessSrtDto with empty srt', async () => {
      const processSrtDto = new ProcessSrtDto();
      processSrtDto.srt = '';

      const errors = await validate(processSrtDto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });
  });

  describe('ProcessFileDto validation', () => {
    it('should create and validate ProcessFileDto instance', async () => {
      const processFileDto = new ProcessFileDto();
      processFileDto.fileName = 'test-video-file';
      processFileDto.vocabulary = `## Technical Vocabulary

### Development Concepts
- **Advanced Techniques**: Sophisticated programming patterns and methodologies
- **Real-world Example**: Practical implementation scenarios`;

      const errors = await validate(processFileDto);
      expect(errors.length).toBe(0);
      expect(processFileDto.fileName).toBe('test-video-file');
      expect(processFileDto.vocabulary).toContain('Advanced Techniques');
    });

    it('should create ProcessFileDto instance without vocabulary', async () => {
      const processFileDto = new ProcessFileDto();
      processFileDto.fileName = 'simple-test-file.srt';

      const errors = await validate(processFileDto);
      expect(errors.length).toBe(0);
      expect(processFileDto.fileName).toBe('simple-test-file.srt');
      expect(processFileDto.vocabulary).toBeUndefined();
    });

    it('should fail validation for ProcessFileDto with empty fileName', async () => {
      const processFileDto = new ProcessFileDto();
      processFileDto.fileName = '';

      const errors = await validate(processFileDto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation for ProcessFileDto with null fileName', async () => {
      const processFileDto = new ProcessFileDto();
      // @ts-expect-error - Intentionally setting to null for testing
      processFileDto.fileName = null;

      const errors = await validate(processFileDto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });
  });

  describe('SrtOutputDto validation', () => {
    it('should create and validate SrtOutputDto instance', async () => {
      const srtOutputDto = new SrtOutputDto();
      srtOutputDto.lang = { id: 'en', name: 'English' };
      srtOutputDto.title = 'Test Title';
      srtOutputDto.subtitle = 'Test Subtitle';
      srtOutputDto.abstract = 'Test Abstract';
      srtOutputDto.keywords = ['test', 'keyword'];
      srtOutputDto.contents = [
        {
          time: '00:00:00,000 --> 00:00:05,000',
          title: 'Test Section',
          content: 'Test content',
          keywords: ['section'],
          questions: [
            {
              q: 'Test question?',
              a: 'Test answer',
            },
          ],
        },
      ];

      const errors = await validate(srtOutputDto);
      expect(errors.length).toBe(0);
      expect(srtOutputDto.lang.id).toBe('en');
      expect(srtOutputDto.title).toBe('Test Title');
      expect(srtOutputDto.contents[0].questions?.[0]?.q).toBe('Test question?');
    });
  });

  describe('processSrt', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should process SRT content and return structured output', async () => {
      const mockRawSrt = `1\n00:00:00,000 --> 00:00:05,000\nHello world\n\n2\n00:00:05,000 --> 00:00:10,000\nThis is a test subtitle`;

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
        questions: [
          {
            q: 'This is the question',
            a: 'This is the answer',
          },
        ],
      };

      const mockHead = {
        title: 'Test Video Meeting',
        subtitle: 'Introduction Session',
        abstract: 'A test video about introductions',
        keywords: ['meeting', 'introduction'],
      };

      const mockResult: SrtOutputDto = {
        lang: mockLang,
        title: mockHead.title,
        subtitle: mockHead.subtitle,
        abstract: mockHead.abstract,
        keywords: mockHead.keywords,
        contents: [
          {
            title: mockRefinedPart.title,
            time: '00:00:00 - 00:00:10',
            content: mockRefinedPart.content,
            keywords: mockRefinedPart.keywords,
            questions: mockRefinedPart.questions,
          },
        ],
      };

      // Setup mocks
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

      const processSrtDto: ProcessSrtDto = {
        srt: mockRawSrt,
      };

      const result = await service.processSrt(processSrtDto);

      // Verify service calls
      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(mockRawSrt);
      expect(mockPromptsService.asJson).toHaveBeenCalledTimes(4);

      expect(result).toEqual(mockResult);
    });

    it('should handle empty SRT content', async () => {
      const emptySrtContent = '';
      const mockTokens: any[] = [];

      const mockLang = { id: 'unknown', name: 'Unknown' };
      const mockIndexParts = { items: [] };
      const mockHead = {
        title: 'Empty Content',
        subtitle: '',
        abstract: 'No content available',
        keywords: [],
      };

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(emptySrtContent);
      mockTokenizerService.toText.mockReturnValue('');

      mockPromptsService.asJson
        .mockResolvedValueOnce(mockLang) // @detect-lang
        .mockResolvedValueOnce(mockIndexParts) // @parts-oneshot (since tokens.length <= 150)
        .mockResolvedValueOnce(mockHead); // @meeting-title

      // Mock empty merged parts
      jest.spyOn(mergeIndexPartsModule, 'mergeIndexParts').mockReturnValue([]);

      const processSrtDto: ProcessSrtDto = {
        srt: emptySrtContent,
      };

      const result = await service.processSrt(processSrtDto);

      expect(mockPromptsService.asJson).toHaveBeenCalledTimes(3); // lang detection + oneshot + meeting title (no refinement for empty parts)
      expect(result).toEqual({
        lang: mockLang,
        title: mockHead.title,
        subtitle: mockHead.subtitle,
        abstract: mockHead.abstract,
        keywords: mockHead.keywords,
        contents: [],
      });
    });

    it('should handle multiple parts refinement', async () => {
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

      jest.spyOn(service, 'get').mockResolvedValue(mockRawSrt);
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

      const processSrtDto: ProcessSrtDto = {
        srt: mockRawSrt,
      };

      const result = await service.processSrt(processSrtDto);

      expect(mockPromptsService.asJson).toHaveBeenCalledTimes(5); // 1 + 1 + 2 + 1
      expect(result.contents).toHaveLength(2);
      expect(result.contents[0].title).toBe(mockRefinedPart1.title);
      expect(result.contents[1].title).toBe(mockRefinedPart2.title);
    });

    it('should handle large SRT content with chunking (more than 150 tokens)', async () => {
      // Generate a long SRT content that would result in more than 150 tokens
      let mockRawSrt = '';
      const mockTokens: any[] = [];
      for (let i = 1; i <= 160; i++) {
        mockRawSrt += `${i}
00:${String(Math.floor((i - 1) / 2)).padStart(2, '0')}:${String(((i - 1) % 2) * 30).padStart(2, '0')},000 --> 00:${String(Math.floor((i - 1) / 2)).padStart(2, '0')}:${String(((i - 1) % 2) * 30 + 30).padStart(2, '0')},000
This is subtitle number ${i} containing some meaningful content for the video transcript

`;
        mockTokens.push({
          id: i,
          start: (i - 1) * 30000,
          end: i * 30000,
          text: `This is subtitle number ${i} containing some meaningful content for the video transcript`,
        });
      }

      const mockLang = { id: 'en', name: 'English' };

      // Mock chunks (splitToChunks would return 2 chunks for 160 tokens with 25-minute chunks)
      const mockChunk1 = mockTokens.slice(0, 50);
      const mockChunk2 = mockTokens.slice(40, 100); // with overlap
      const mockChunk3 = mockTokens.slice(90, 160); // with overlap
      const mockChunks = [mockChunk1, mockChunk2, mockChunk3];

      // Mock individual chunk processing results
      const mockChunkIndexParts1 = {
        items: [
          {
            start_at: 0,
            end_at: 1500000,
            title: 'First section',
            content: 'Content from first chunk',
          },
        ],
      };
      const mockChunkIndexParts2 = {
        items: [
          {
            start_at: 1200000,
            end_at: 3000000,
            title: 'Second section',
            content: 'Content from second chunk',
          },
        ],
      };
      const mockChunkIndexParts3 = {
        items: [
          {
            start_at: 2700000,
            end_at: 4800000,
            title: 'Third section',
            content: 'Content from third chunk',
          },
        ],
      };

      // Mock merged chunked results
      const mockMergedChunkParts = {
        items: [
          {
            start_at: 0,
            end_at: 1500000,
            title: 'Introduction',
            content: 'Merged introduction content',
          },
          {
            start_at: 1500000,
            end_at: 3000000,
            title: 'Main discussion',
            content: 'Merged main content',
          },
          {
            start_at: 3000000,
            end_at: 4800000,
            title: 'Conclusion',
            content: 'Merged conclusion content',
          },
        ],
      };

      const mockRefinedPart1 = {
        title: 'Introduction Section',
        content: 'Refined introduction content',
        keywords: ['introduction', 'start'],
      };
      const mockRefinedPart2 = {
        title: 'Main Discussion',
        content: 'Refined main discussion content',
        keywords: ['discussion', 'main'],
      };
      const mockRefinedPart3 = {
        title: 'Conclusion Section',
        content: 'Refined conclusion content',
        keywords: ['conclusion', 'end'],
      };

      const mockHead = {
        title: 'Large Video Conference',
        subtitle: 'Extended Meeting Session',
        abstract:
          'A comprehensive video conference with multiple sections and detailed discussions',
        keywords: ['conference', 'meeting', 'extended'],
      };

      // Setup mocks
      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString
        .mockReturnValueOnce(mockRawSrt) // initial call
        .mockReturnValueOnce('chunk1-srt') // for chunk 1
        .mockReturnValueOnce('chunk2-srt') // for chunk 2
        .mockReturnValueOnce('chunk3-srt'); // for chunk 3

      mockTokenizerService.toText.mockReturnValue('Large video content sample');

      // Mock splitToChunks to return our mock chunks
      mockTokenizerService.splitToChunks.mockReturnValue(mockChunks);

      // Mock the prompts service calls in order
      mockPromptsService.asJson
        .mockResolvedValueOnce(mockLang) // @detect-lang
        .mockResolvedValueOnce(mockChunkIndexParts1) // @file-index-parts-chunked for chunk 1
        .mockResolvedValueOnce(mockChunkIndexParts2) // @file-index-parts-chunked for chunk 2
        .mockResolvedValueOnce(mockChunkIndexParts3) // @file-index-parts-chunked for chunk 3
        .mockResolvedValueOnce(mockMergedChunkParts) // @file-index-parts-chunked-merge
        .mockResolvedValueOnce(mockRefinedPart1) // @file-index-part-refine for part 1
        .mockResolvedValueOnce(mockRefinedPart2) // @file-index-part-refine for part 2
        .mockResolvedValueOnce(mockRefinedPart3) // @file-index-part-refine for part 3
        .mockResolvedValueOnce(mockHead); // @file-index-meeting-title

      mockOutService.write.mockResolvedValue(undefined);

      // Mock mergeIndexParts function result
      const mockMergedParts = [
        {
          start_at: 0,
          end_at: 1500000,
          title: undefined,
          content: undefined,
          keywords: undefined,
        },
        {
          start_at: 1500000,
          end_at: 3000000,
          title: undefined,
          content: undefined,
          keywords: undefined,
        },
        {
          start_at: 3000000,
          end_at: 4800000,
          title: undefined,
          content: undefined,
          keywords: undefined,
        },
      ];

      jest
        .spyOn(mergeIndexPartsModule, 'mergeIndexParts')
        .mockReturnValue(mockMergedParts);

      jest.spyOn(timeModule, 'ms2pit').mockReturnValue('00:00:00 - 00:25:00');

      const processSrtDto: ProcessSrtDto = {
        srt: mockRawSrt,
        vocabulary: 'technical, conference, meeting',
      };

      const result = await service.processSrt(processSrtDto);

      // Verify that chunking path was taken
      expect(mockTokenizerService.splitToChunks).toHaveBeenCalledWith(
        mockTokens,
        25,
        10,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledTimes(4); // 1 initial + 3 chunks

      // Verify correct number of prompt service calls for chunking scenario
      // 1 (detect-lang) + 3 (chunk processing) + 1 (merge) + 3 (refinement) + 1 (meeting title) = 9
      expect(mockPromptsService.asJson).toHaveBeenCalledTimes(9);

      // Verify calls to chunked processing
      expect(mockPromptsService.asJson).toHaveBeenCalledWith('@parts-chunked', {
        srt: 'chunk1-srt',
      });
      expect(mockPromptsService.asJson).toHaveBeenCalledWith('@parts-chunked', {
        srt: 'chunk2-srt',
      });
      expect(mockPromptsService.asJson).toHaveBeenCalledWith('@parts-chunked', {
        srt: 'chunk3-srt',
      });

      // Verify call to merge chunks
      expect(mockPromptsService.asJson).toHaveBeenCalledWith(
        '@parts-chunked-merge',
        {
          data: JSON.stringify([
            mockChunkIndexParts1.items,
            mockChunkIndexParts2.items,
            mockChunkIndexParts3.items,
          ]),
        },
      );

      // Verify final result structure
      expect(result.lang).toEqual(mockLang);
      expect(result.title).toBe(mockHead.title);
      expect(result.contents).toHaveLength(3);
      expect(result.contents[0].title).toBe(mockRefinedPart1.title);
      expect(result.contents[1].title).toBe(mockRefinedPart2.title);
      expect(result.contents[2].title).toBe(mockRefinedPart3.title);
    });

    it('should handle errors during language detection', async () => {
      const mockRawSrt = 'Simple SRT content';

      mockTokenizerService.tokenize.mockReturnValue([]);
      mockTokenizerService.toString.mockReturnValue(mockRawSrt);
      mockTokenizerService.toText.mockReturnValue('Simple content');

      mockPromptsService.asJson.mockRejectedValue(
        new Error('Language detection failed'),
      );

      const processSrtDto: ProcessSrtDto = {
        srt: mockRawSrt,
      };

      await expect(service.processSrt(processSrtDto)).rejects.toThrow(
        'Language detection failed',
      );
    });
  });

  describe('processFile', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should process SRT content and return structured output', async () => {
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
      const getSpy = jest.spyOn(service, 'get').mockResolvedValue(mockRawSrt);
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

      const processFileDto: ProcessFileDto = {
        fileName: mockFileName,
      };

      const result = await service.processFile(processFileDto);

      // Verify service calls
      expect(getSpy).toHaveBeenCalledWith(mockFileName);
      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(mockRawSrt);
      expect(mockPromptsService.asJson).toHaveBeenCalledTimes(4);
      expect(mockOutService.write).toHaveBeenCalledWith(mockFileName, result);

      expect(result.lang).toEqual(mockLang);
      expect(result.title).toBe(mockHead.title);
      expect(result.contents).toHaveLength(1);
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

      jest.spyOn(service, 'get').mockResolvedValue(mockRawSrt);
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

      const ProcessFileDto: ProcessFileDto = {
        fileName: mockFileName,
      };

      const result = await service.processFile(ProcessFileDto);

      expect(result.contents).toEqual([]);
      expect(result.title).toBe(mockHead.title);
      expect(mockOutService.write).toHaveBeenCalledWith(mockFileName, result);
    });

    it('should handle errors for non existent file', async () => {
      const mockFileName = 'nonexistent.srt';

      const getSpy = jest
        .spyOn(service, 'get')
        .mockRejectedValue(new Error('File not found'));

      const processFileDto: ProcessFileDto = {
        fileName: mockFileName,
      };

      await expect(service.processFile(processFileDto)).rejects.toThrow(
        'File not found',
      );
      expect(getSpy).toHaveBeenCalledWith(mockFileName);
    });
  });
});
