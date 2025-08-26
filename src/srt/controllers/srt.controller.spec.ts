import { Test, TestingModule } from '@nestjs/testing';
import { SrtController } from './srt.controller';
import { SRTService } from '../services/srt.service';
import { IndexSrtDto } from '../dto/index-srt.dto';
import { IndexFileDto, IndexFileOutputDto } from '../dto/index-file.dto';

describe('SrtController', () => {
  let controller: SrtController;
  let service: SRTService;

  const mockSRTService = {
    processIndex: jest.fn(),
    processFile: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SrtController],
      providers: [
        {
          provide: SRTService,
          useValue: mockSRTService,
        },
      ],
    }).compile();

    controller = module.get<SrtController>(SrtController);
    service = module.get<SRTService>(SRTService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('index', () => {
    it('should handle SRT content', async () => {
      const mockSrtContent = '1\n00:00:00,000 --> 00:00:05,000\nHello world';
      const mockResult = { title: 'Simple Hello' };

      mockSRTService.processIndex.mockResolvedValue(mockResult);

      const indexSrtDto: IndexSrtDto = {
        srt: mockSrtContent,
      };

      const result = await controller.index(indexSrtDto);
      const processIndexSpy = jest.spyOn(service, 'processIndex');

      expect(processIndexSpy).toHaveBeenCalledWith(indexSrtDto);
      expect(result).toEqual(mockResult);
    });

    it('should handle errors from SRTService', async () => {
      const mockSrtContent = 'Simple SRT content';

      mockSRTService.processIndex.mockRejectedValue(new Error('Service error'));

      const indexSrtDto: IndexSrtDto = {
        srt: mockSrtContent,
      };

      const processIndexSpy = jest.spyOn(service, 'processIndex');

      await expect(controller.index(indexSrtDto)).rejects.toThrow(
        'Service error',
      );
      expect(processIndexSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('indexFile', () => {
    it('should process SRT file and return structured output', async () => {
      const mockFileName = 'test-video.srt';
      const mockResult: IndexFileOutputDto = {
        lang: {
          id: 'en',
          name: 'English',
        },
        title: 'Simple Hello',
        subtitle: 'Introduction Session',
        abstract: 'A simple introduction to the video',
        keywords: ['hello', 'introduction'],
        contents: [
          {
            time: '00:00:00,000 --> 00:00:05,000',
            title: 'Introduction',
            content: 'Hello world This is a test content',
            keywords: ['hello', 'test'],
          },
        ],
      };

      mockSRTService.processFile.mockResolvedValue(mockResult);

      const indexFileDto: IndexFileDto = {
        fileName: mockFileName,
      };

      const result = await controller.indexFile(indexFileDto);

      const processFileSpy = jest.spyOn(service, 'processFile');

      expect(result).toEqual(mockResult);
      expect(processFileSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle errors from SRTService', async () => {
      const mockFileName = 'nonexistent.srt';

      mockSRTService.processFile.mockRejectedValue(new Error('Service error'));

      const indexFileDto: IndexFileDto = {
        fileName: mockFileName,
      };

      const processFileSpy = jest.spyOn(service, 'processFile');

      await expect(controller.indexFile(indexFileDto)).rejects.toThrow(
        'Service error',
      );
      expect(processFileSpy).toHaveBeenCalledTimes(1);
    });
  });
});
