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
    toText: jest.fn(),
    toTextList: jest.fn(),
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
});
