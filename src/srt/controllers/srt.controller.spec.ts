import { Test, TestingModule } from '@nestjs/testing';
import { SrtController } from './srt.controller';
import { SRTService } from '../services/srt.service';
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
    it('should handle JSON content (application/json)', async () => {
      mockSRTService.processSrt.mockResolvedValue(mockResult);

      const input = {
        srt: mockSrtContent,
        vocabulary: 'Test vocabulary',
      };

      const result = await controller.index(input, 'application/json');

      expect(service.processSrt).toHaveBeenCalledWith({
        srt: mockSrtContent,
        vocabulary: 'Test vocabulary',
      });
      expect(result).toEqual(mockResult);
    });

    it('should handle JSON without vocabulary in body', async () => {
      mockSRTService.processSrt.mockResolvedValue(mockResult);

      const input = {
        srt: mockSrtContent,
      };

      const result = await controller.index(input, 'application/json');

      expect(service.processSrt).toHaveBeenCalledWith({
        srt: mockSrtContent,
        vocabulary: undefined,
      });
      expect(result).toEqual(mockResult);
    });

    it('should handle plain text content (text/plain)', async () => {
      mockSRTService.processSrt.mockResolvedValue(mockResult);

      const result = await controller.index(mockSrtContent, 'text/plain');

      expect(service.processSrt).toHaveBeenCalledWith({
        srt: mockSrtContent,
      });
      expect(result).toEqual(mockResult);
    });

    it('should throw error for text/plain with non-string body', async () => {
      await expect(
        controller.index({ notAString: true }, 'text/plain'),
      ).rejects.toThrow(
        'Expected plain text content for text/plain content-type',
      );
    });

    it('should throw error for JSON without srt field', async () => {
      await expect(
        controller.index({ notSrt: 'content' }, 'application/json'),
      ).rejects.toThrow('SRT content is required');
    });

    it('should handle errors from SRTService', async () => {
      mockSRTService.processSrt.mockRejectedValue(new Error('Service error'));

      const input = {
        srt: mockSrtContent,
      };

      await expect(controller.index(input, 'application/json')).rejects.toThrow(
        'Service error',
      );
      expect(service.processSrt).toHaveBeenCalledTimes(1);
    });

    it('should throw error for invalid JSON body (null)', async () => {
      await expect(controller.index(null, 'application/json')).rejects.toThrow(
        'Invalid JSON body',
      );
    });

    it('should throw error for invalid JSON body (string instead of object)', async () => {
      await expect(
        controller.index('invalid', 'application/json'),
      ).rejects.toThrow('Invalid JSON body');
    });

    it('should throw error for non-string body with text/plain content type', async () => {
      await expect(
        controller.index({ notString: true }, 'text/plain'),
      ).rejects.toThrow(
        'Expected plain text content for text/plain content-type',
      );
    });

    it('should handle undefined content-type header', async () => {
      mockSRTService.processSrt.mockResolvedValue(mockResult);

      const input = {
        srt: mockSrtContent,
      };

      const result = await controller.index(
        input,
        undefined, // undefined content-type
      );

      expect(service.processSrt).toHaveBeenCalledWith({
        srt: mockSrtContent,
        vocabulary: undefined,
      });
      expect(result).toEqual(mockResult);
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
