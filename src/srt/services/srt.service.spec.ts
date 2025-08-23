import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { SRTService } from './srt.service';
import { SRTVariables } from '../srt.validation';
import * as fs from 'fs/promises';
import * as path from 'path';

// Mock the fs module
jest.mock('fs/promises');

describe('SRTService', () => {
  let service: SRTService;
  let mockConfigService: jest.Mocked<ConfigService<SRTVariables>>;
  let mockFs: jest.Mocked<typeof fs>;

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

    it('should normalize file path by removing leading and trailing slashes', async () => {
      const mockContent = 'test content';
      mockFs.readFile.mockResolvedValue(mockContent);

      await service.get('/test-file/');

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join('/base/path', 'test-file.srt'),
        'utf-8',
      );
    });

    it('should add .srt extension if not present', async () => {
      const mockContent = 'test content';
      mockFs.readFile.mockResolvedValue(mockContent);

      await service.get('test-file');

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join('/base/path', 'test-file.srt'),
        'utf-8',
      );
    });

    it('should not add .srt extension if already present', async () => {
      const mockContent = 'test content';
      mockFs.readFile.mockResolvedValue(mockContent);

      await service.get('test-file.srt');

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join('/base/path', 'test-file.srt'),
        'utf-8',
      );
    });

    it('should handle files with other extensions', async () => {
      const mockContent = 'test content';
      mockFs.readFile.mockResolvedValue(mockContent);

      await service.get('test-file.txt');

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join('/base/path', 'test-file.txt'),
        'utf-8',
      );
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

    it('should handle complex file paths', async () => {
      const mockContent = 'test content';
      mockFs.readFile.mockResolvedValue(mockContent);

      await service.get('///subfolder/test-file///');

      expect(mockFs.readFile).toHaveBeenCalledWith(
        path.join('/base/path', 'subfolder/test-file.srt'),
        'utf-8',
      );
    });
  });
});
