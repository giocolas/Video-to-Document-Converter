import { Test, TestingModule } from '@nestjs/testing';
import { SrtController } from './srt.controller';
import { SRTService } from '../services/srt.service';
import { ProcessSrtDto } from '../dto/process-srt.dto';
import { ProcessFileDto } from '../dto/process-file.dto';
import { SrtOutputDto } from '../dto/srt-output.dto';

describe('SrtController', () => {
  let controller: SrtController;
  let service: SRTService;

  const mockSrtContent = '1\n00:00:00,000 --> 00:00:05,000\nHello world';

  const mockFileName = 'test-video.srt';

  const mockResult: SrtOutputDto = {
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
        questions: [
          {
            q: 'Is this the test?',
            a: 'Yes, it is a test.',
          },
        ],
      },
    ],
  };

  const mockSRTService = {
    processSrt: jest.fn(),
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
      mockSRTService.processSrt.mockResolvedValue(mockResult);

      const input: ProcessSrtDto = {
        srt: mockSrtContent,
      };

      const result = await controller.index(input);
      const processIndexSpy = jest.spyOn(service, 'processSrt');

      expect(processIndexSpy).toHaveBeenCalledWith(input);
      expect(result).toEqual(mockResult);
    });

    it('should handle errors from SRTService', async () => {
      mockSRTService.processSrt.mockRejectedValue(new Error('Service error'));

      const input: ProcessSrtDto = {
        srt: mockSrtContent,
      };

      const processIndexSpy = jest.spyOn(service, 'processSrt');

      await expect(controller.index(input)).rejects.toThrow('Service error');
      expect(processIndexSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('file', () => {
    it('should process SRT file and return structured output', async () => {
      mockSRTService.processFile.mockResolvedValue(mockResult);

      const input: ProcessFileDto = {
        fileName: mockFileName,
      };

      const result = await controller.indexFile(input);

      const processFileSpy = jest.spyOn(service, 'processFile');

      expect(result).toEqual(mockResult);
      expect(processFileSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle errors from SRTService', async () => {
      const mockFileName = 'nonexistent.srt';

      mockSRTService.processFile.mockRejectedValue(new Error('Service error'));

      const input: ProcessFileDto = {
        fileName: mockFileName,
      };

      const processFileSpy = jest.spyOn(service, 'processFile');

      await expect(controller.indexFile(input)).rejects.toThrow(
        'Service error',
      );
      expect(processFileSpy).toHaveBeenCalledTimes(1);
    });
  });
});
