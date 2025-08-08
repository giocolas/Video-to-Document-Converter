import { Test, TestingModule } from '@nestjs/testing';
import { SrtController } from './srt.controller';
import { IndexSrtDto } from './dto/index-srt.dto';
import { TokenizerService } from './services/tokenizer.service';

describe('SrtController', () => {
  let controller: SrtController;

  const mockTokenizerService = {
    tokenize: jest.fn(),
    toString: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SrtController],
      providers: [
        {
          provide: TokenizerService,
          useValue: mockTokenizerService,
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

    it('should return the SRT content and tokens from the request body', () => {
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

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);

      const indexSrtDto: IndexSrtDto = {
        srt: mockSrtContent,
      };

      const result = controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        mockSrtContent,
      );
      expect(mockTokenizerService.tokenize).toHaveBeenCalledTimes(1);
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(mockTokenizerService.toString).toHaveBeenCalledTimes(1);
      expect(result).toEqual({
        tokens: mockTokens,
        compactedSrt: mockCompactedSrt,
        srt: mockSrtContent,
      });
    });

    it('should handle simple SRT content', () => {
      const simpleSrtContent = '1\n00:00:00,000 --> 00:00:05,000\nHello world';
      const mockTokens = [
        ['1', '00:00:00,000 --> 00:00:05,000', 'Hello world'],
      ];
      const mockCompactedSrt = '1\n00:00:00,000 --> 00:00:05,000\nHello world';

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);

      const indexSrtDto: IndexSrtDto = {
        srt: simpleSrtContent,
      };

      const result = controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        simpleSrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(result).toEqual({
        tokens: mockTokens,
        compactedSrt: mockCompactedSrt,
        srt: simpleSrtContent,
      });
    });

    it('should handle empty SRT content', () => {
      const emptySrtContent = '';
      const mockTokens: string[][] = [];
      const mockCompactedSrt = '';

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);

      const indexSrtDto: IndexSrtDto = {
        srt: emptySrtContent,
      };

      const result = controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        emptySrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(result).toEqual({
        tokens: mockTokens,
        compactedSrt: mockCompactedSrt,
        srt: emptySrtContent,
      });
    });

    it('should handle multi-line SRT content with special characters', () => {
      const complexSrtContent = `1
00:00:00,000 --> 00:00:05,000
<i>Benvenuto al corso di programmazione!</i>

2
00:00:05,000 --> 00:00:10,000
In questo episodio vedremo:
- Variabili
- Funzioni
- Classi

3
00:00:10,000 --> 00:00:15,000
Iniziamo con un esempio: "Hello World"`;

      const mockTokens = [
        [
          '1',
          '00:00:00,000 --> 00:00:05,000',
          '<i>Benvenuto al corso di programmazione!</i>',
        ],
        [
          '2',
          '00:00:05,000 --> 00:00:10,000',
          'In questo episodio vedremo:\n- Variabili\n- Funzioni\n- Classi',
        ],
        [
          '3',
          '00:00:10,000 --> 00:00:15,000',
          'Iniziamo con un esempio: "Hello World"',
        ],
      ];

      const mockCompactedSrt = `1
00:00:00,000 --> 00:00:05,000
<i>Benvenuto al corso di programmazione!</i>

2
00:00:05,000 --> 00:00:10,000
In questo episodio vedremo:
- Variabili
- Funzioni
- Classi

3
00:00:10,000 --> 00:00:15,000
Iniziamo con un esempio: "Hello World"`;

      mockTokenizerService.tokenize.mockReturnValue(mockTokens);
      mockTokenizerService.toString.mockReturnValue(mockCompactedSrt);

      const indexSrtDto: IndexSrtDto = {
        srt: complexSrtContent,
      };

      const result = controller.index(indexSrtDto);

      expect(mockTokenizerService.tokenize).toHaveBeenCalledWith(
        complexSrtContent,
      );
      expect(mockTokenizerService.toString).toHaveBeenCalledWith(mockTokens);
      expect(result).toEqual({
        tokens: mockTokens,
        compactedSrt: mockCompactedSrt,
        srt: complexSrtContent,
      });
      expect(result.srt).toContain('<i>');
      expect(result.srt).toContain('Hello World');
      expect(result.compactedSrt).toContain('<i>');
      expect(result.compactedSrt).toContain('Hello World');
    });
  });
});
