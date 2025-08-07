import { Test, TestingModule } from '@nestjs/testing';
import { SrtController } from './srt.controller';
import { IndexSrtDto } from './dto/index-srt.dto';

describe('SrtController', () => {
  let controller: SrtController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SrtController],
    }).compile();

    controller = module.get<SrtController>(SrtController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('index', () => {
    it('should return the SRT content from the request body', () => {
      const mockSrtContent = `1
00:00:00,000 --> 00:00:05,000
Hello world

2
00:00:05,000 --> 00:00:10,000
This is a test subtitle`;

      const indexSrtDto: IndexSrtDto = {
        srt: mockSrtContent,
      };

      const result = controller.index(indexSrtDto);

      expect(result).toBe(mockSrtContent);
      expect(result).toEqual(indexSrtDto.srt);
    });

    it('should handle simple SRT content', () => {
      const simpleSrtContent = '1\n00:00:00,000 --> 00:00:05,000\nHello world';
      const indexSrtDto: IndexSrtDto = {
        srt: simpleSrtContent,
      };

      const result = controller.index(indexSrtDto);

      expect(result).toBe(simpleSrtContent);
    });

    it('should handle empty SRT content', () => {
      const emptySrtContent = '';
      const indexSrtDto: IndexSrtDto = {
        srt: emptySrtContent,
      };

      const result = controller.index(indexSrtDto);

      expect(result).toBe(emptySrtContent);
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

      const indexSrtDto: IndexSrtDto = {
        srt: complexSrtContent,
      };

      const result = controller.index(indexSrtDto);

      expect(result).toBe(complexSrtContent);
      expect(result).toContain('<i>');
      expect(result).toContain('Hello World');
    });
  });
});
