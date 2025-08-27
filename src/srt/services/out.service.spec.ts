import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { OutService } from './out.service';
import { SRTVariables } from '../srt.validation';
import { IndexFileOutputDto } from '../dto/index-file.dto';
import * as fs from 'fs/promises';
import { Stats } from 'fs';
import * as path from 'path';

// Mock the fs module
jest.mock('fs/promises');

describe('OutService', () => {
  let service: OutService;
  let mockConfigService: jest.Mocked<ConfigService<SRTVariables>>;
  let mockFs: jest.Mocked<typeof fs>;

  beforeEach(async () => {
    mockFs = fs as jest.Mocked<typeof fs>;

    const mockConfigServiceValue = {
      get: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OutService,
        {
          provide: ConfigService,
          useValue: mockConfigServiceValue,
        },
      ],
    }).compile();

    service = module.get<OutService>(OutService);
    mockConfigService = module.get(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('write', () => {
    const mockContent: IndexFileOutputDto = {
      lang: {
        id: 'en',
        name: 'English',
      },
      title: 'Test Video Title',
      subtitle: 'A comprehensive guide to testing',
      abstract:
        'This video covers the fundamentals of software testing and best practices.',
      keywords: ['testing', 'software', 'quality'],
      contents: [
        {
          time: '00:00:05,000',
          title: 'Introduction to Testing',
          content:
            'Testing is a crucial part of software development that ensures quality and reliability.',
          keywords: ['introduction', 'basics'],
        },
        {
          time: '00:05:30,500',
          title: 'Unit Testing Fundamentals',
          content:
            'Unit tests verify individual components of your application work as expected.',
          keywords: ['unit', 'components'],
        },
      ],
    };

    beforeEach(() => {
      // Configure the mock ConfigService to return the expected base path
      mockConfigService.get.mockImplementation((key: string) => {
        if (key === 'SRT_BASE_PATH') {
          return '/base/path';
        }
        return undefined;
      });

      mockFs.stat.mockResolvedValue({ isDirectory: () => true } as Stats); // Directory exists
      mockFs.rm.mockResolvedValue(undefined);
      mockFs.mkdir.mockResolvedValue(undefined);
      mockFs.writeFile.mockResolvedValue(undefined);

      // Suppress console.error for expected error tests
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should write both JSON and Markdown files', async () => {
      await service.write('output-folder', mockContent);

      const expectedPath = path.join('/base/path', 'output-folder');

      const mockConfigServiceSpy = jest.spyOn(mockConfigService, 'get');
      expect(mockConfigServiceSpy).toHaveBeenCalledWith('SRT_BASE_PATH');
      expect(mockFs.mkdir).toHaveBeenCalledWith(expectedPath, {
        recursive: true,
      });

      // Check JSON file write
      expect(mockFs.writeFile).toHaveBeenCalledWith(
        `${expectedPath}/output.json`,
        JSON.stringify(mockContent, null, 2),
        'utf-8',
      );

      // Check Markdown file write
      expect(mockFs.writeFile).toHaveBeenCalledWith(
        `${expectedPath}/output.md`,
        expect.stringContaining('# Test Video Title'),
        'utf-8',
      );
    });

    it('should normalize file path by removing leading and trailing slashes', async () => {
      await service.write('/output-folder/', mockContent);

      const expectedPath = path.join('/base/path', 'output-folder');
      expect(mockFs.mkdir).toHaveBeenCalledWith(expectedPath, {
        recursive: true,
      });
    });

    it('should remove existing directory before creating new one', async () => {
      await service.write('output-folder', mockContent);

      expect(mockFs.stat).toHaveBeenCalled();
      expect(mockFs.rm).toHaveBeenCalledWith(
        path.join('/base/path', 'output-folder'),
        { recursive: true, force: true },
      );
    });

    it('should handle non-existing directory without error', async () => {
      // Reset mocks for this specific test
      mockFs.writeFile.mockClear();
      mockFs.stat.mockRejectedValue(new Error('ENOENT'));

      await service.write('output-folder', mockContent);

      expect(mockFs.mkdir).toHaveBeenCalled();
      expect(mockFs.writeFile).toHaveBeenCalledTimes(2);
    });

    it('should generate correct Markdown content', async () => {
      // Reset mock to have clean state
      mockFs.writeFile.mockClear();

      await service.write('output-folder', mockContent);

      // Get the markdown file write call (should be the second call)
      const markdownCall = mockFs.writeFile.mock.calls[1];
      expect(markdownCall).toBeTruthy();
      expect(markdownCall[0]).toContain('/output.md');

      const markdownContent = markdownCall[1] as string;

      // Check title and subtitle
      expect(markdownContent).toContain('# Test Video Title');
      expect(markdownContent).toContain('### A comprehensive guide to testing');

      // Check abstract
      expect(markdownContent).toContain('This video covers the fundamentals');

      // Check keywords
      expect(markdownContent).toContain(
        '**Keywords:** testing, software, quality',
      );

      // Check table of contents
      expect(markdownContent).toContain('## Table of Contents');
      expect(markdownContent).toContain(
        '- [Introduction to Testing](#introduction-to-testing)',
      );
      expect(markdownContent).toContain(
        '- [Unit Testing Fundamentals](#unit-testing-fundamentals)',
      );

      // Check chapters
      expect(markdownContent).toContain('## Introduction to Testing');
      expect(markdownContent).toContain('## Unit Testing Fundamentals');

      // Check video links with converted time
      expect(markdownContent).toContain(
        '[▶ Guarda a partire da 00:00:05](https://example.com/video?t=00:00:05)',
      );
      expect(markdownContent).toContain(
        '[▶ Guarda a partire da 00:05:30](https://example.com/video?t=00:05:30)',
      );

      // Check chapter keywords
      expect(markdownContent).toContain(
        '<small>**Keywords:** introduction, basics</small>',
      );
      expect(markdownContent).toContain(
        '<small>**Keywords:** unit, components</small>',
      );
    });

    it('should handle SRT time conversion correctly', async () => {
      // Reset mock to have clean state
      mockFs.writeFile.mockClear();

      const contentWithDifferentTimes: IndexFileOutputDto = {
        ...mockContent,
        contents: [
          {
            time: '01:23:45,678',
            title: 'Advanced Topic',
            content: 'Advanced content here.',
            keywords: ['advanced'],
          },
        ],
      };

      await service.write('output-folder', contentWithDifferentTimes);

      // Get the markdown file write call (should be the second call)
      const markdownCall = mockFs.writeFile.mock.calls[1];
      expect(markdownCall).toBeTruthy();
      expect(markdownCall[0]).toContain('/output.md');

      const markdownContent = markdownCall[1] as string;
      expect(markdownContent).toContain(
        '[▶ Guarda a partire da 01:23:45](https://example.com/video?t=01:23:45)',
      );
    });

    it('should handle malformed SRT time gracefully', async () => {
      // Reset mock to have clean state
      mockFs.writeFile.mockClear();

      const contentWithBadTime: IndexFileOutputDto = {
        ...mockContent,
        contents: [
          {
            time: 'invalid-time',
            title: 'Bad Time',
            content: 'Content with bad time.',
            keywords: ['bad'],
          },
        ],
      };

      await service.write('output-folder', contentWithBadTime);

      // Get the markdown file write call (should be the second call)
      const markdownCall = mockFs.writeFile.mock.calls[1];
      expect(markdownCall).toBeTruthy();
      expect(markdownCall[0]).toContain('/output.md');

      const markdownContent = markdownCall[1] as string;
      expect(markdownContent).toContain(
        '[▶ Guarda a partire da 00:00:00](https://example.com/video?t=00:00:00)',
      );
    });

    it('should handle file write errors gracefully', async () => {
      const error = new Error('Write permission denied');
      mockFs.writeFile.mockRejectedValue(error);

      // Should throw an error with the correct message
      await expect(service.write('output-folder', mockContent)).rejects.toThrow(
        'Failed to write output file: Error: Write permission denied',
      );
    });

    it('should slugify titles correctly for anchors', async () => {
      // Reset mock to have clean state
      mockFs.writeFile.mockClear();

      const contentWithSpecialChars: IndexFileOutputDto = {
        ...mockContent,
        contents: [
          {
            time: '00:00:05,000',
            title: 'Introduction to Testing & Best Practices!',
            content: 'Content here.',
            keywords: ['test'],
          },
          {
            time: '00:05:30,500',
            title: 'Advanced Topics: Part 1 (Overview)',
            content: 'More content.',
            keywords: ['advanced'],
          },
        ],
      };

      await service.write('output-folder', contentWithSpecialChars);

      // Get the markdown file write call (should be the second call)
      const markdownCall = mockFs.writeFile.mock.calls[1];
      expect(markdownCall).toBeTruthy();
      expect(markdownCall[0]).toContain('/output.md');

      const markdownContent = markdownCall[1] as string;

      expect(markdownContent).toContain(
        '- [Introduction to Testing & Best Practices!](#introduction-to-testing-best-practices)',
      );
      expect(markdownContent).toContain(
        '- [Advanced Topics: Part 1 (Overview)](#advanced-topics-part-1-overview)',
      );
    });

    it('should handle empty contents array', async () => {
      // Reset mock to have clean state
      mockFs.writeFile.mockClear();

      const emptyContent: IndexFileOutputDto = {
        ...mockContent,
        contents: [],
      };

      await service.write('output-folder', emptyContent);

      // Get the markdown file write call (should be the second call)
      const markdownCall = mockFs.writeFile.mock.calls[1];
      expect(markdownCall).toBeTruthy();
      expect(markdownCall[0]).toContain('/output.md');

      const markdownContent = markdownCall[1] as string;

      expect(markdownContent).toContain('# Test Video Title');
      expect(markdownContent).toContain('## Table of Contents');
      expect(markdownContent).not.toContain('## Introduction to Testing');
    });

    it('should handle missing global keywords', async () => {
      // Reset mock to have clean state
      mockFs.writeFile.mockClear();

      const contentWithoutKeywords: IndexFileOutputDto = {
        ...mockContent,
        keywords: undefined, // No global keywords
      };

      await service.write('output-folder', contentWithoutKeywords);

      // Get the markdown file write call (should be the second call)
      const markdownCall = mockFs.writeFile.mock.calls[1];
      expect(markdownCall).toBeTruthy();
      expect(markdownCall[0]).toContain('/output.md');

      const markdownContent = markdownCall[1] as string;

      expect(markdownContent).toContain('# Test Video Title');
      expect(markdownContent).toContain('### A comprehensive guide to testing');
      expect(markdownContent).toContain('This video covers the fundamentals');
      // Should not contain the global keywords line
      expect(markdownContent).not.toContain(
        '**Keywords:** testing, software, quality',
      );
      // But should still contain chapter keywords
      expect(markdownContent).toContain(
        '<small>**Keywords:** introduction, basics</small>',
      );
    });

    it('should handle missing chapter keywords', async () => {
      // Reset mock to have clean state
      mockFs.writeFile.mockClear();

      const contentWithoutChapterKeywords: IndexFileOutputDto = {
        ...mockContent,
        contents: [
          {
            time: '00:00:05,000',
            title: 'Introduction to Testing',
            content: 'Testing is a crucial part of software development.',
            keywords: undefined, // No chapter keywords
          },
          {
            time: '00:05:30,500',
            title: 'Unit Testing Fundamentals',
            content: 'Unit tests verify individual components.',
            // keywords property completely missing
          },
        ],
      };

      await service.write('output-folder', contentWithoutChapterKeywords);

      // Get the markdown file write call (should be the second call)
      const markdownCall = mockFs.writeFile.mock.calls[1];
      expect(markdownCall).toBeTruthy();
      expect(markdownCall[0]).toContain('/output.md');

      const markdownContent = markdownCall[1] as string;

      expect(markdownContent).toContain('# Test Video Title');
      // Should contain global keywords
      expect(markdownContent).toContain(
        '**Keywords:** testing, software, quality',
      );
      // Should contain chapters but without chapter keywords
      expect(markdownContent).toContain('## Introduction to Testing');
      expect(markdownContent).toContain('## Unit Testing Fundamentals');
      // Should not contain any chapter keywords
      expect(markdownContent).not.toContain('<small>**Keywords:**');
    });

    it('should handle content with questions and answers', async () => {
      // Reset mock to have clean state
      mockFs.writeFile.mockClear();

      const contentWithQuestions: IndexFileOutputDto = {
        ...mockContent,
        contents: [
          {
            time: '00:00:05,000',
            title: 'Introduction to Testing',
            content: 'Testing is a crucial part of software development.',
            keywords: ['testing', 'basics'],
            questions: [
              {
                q: 'What is software testing?',
                a: 'Software testing is the process of evaluating software to ensure it meets requirements.',
              },
              {
                q: 'Why is testing important?',
                a: 'Testing helps identify bugs and ensures software quality and reliability.',
              },
            ],
          },
          {
            time: '00:05:30,500',
            title: 'Unit Testing Fundamentals',
            content: 'Unit tests verify individual components.',
            keywords: ['unit', 'components'],
            // No questions for this section
          },
        ],
      };

      await service.write('output-folder', contentWithQuestions);

      // Get the markdown file write call (should be the second call)
      const markdownCall = mockFs.writeFile.mock.calls[1];
      expect(markdownCall).toBeTruthy();
      expect(markdownCall[0]).toContain('/output.md');

      const markdownContent = markdownCall[1] as string;

      // Check that questions section is included
      expect(markdownContent).toContain('**Questions:**');
      expect(markdownContent).toContain('> What is software testing?');
      expect(markdownContent).toContain(
        '> Software testing is the process of evaluating software to ensure it meets requirements.',
      );
      expect(markdownContent).toContain('> Why is testing important?');
      expect(markdownContent).toContain(
        '> Testing helps identify bugs and ensures software quality and reliability.',
      );

      // Verify structure for section without questions
      expect(markdownContent).toContain('## Unit Testing Fundamentals');
      // Make sure questions section appears only once (only for the first chapter)
      const questionsMatches = markdownContent.match(/\*\*Questions:\*\*/g);
      expect(questionsMatches).toHaveLength(1);
    });
  });
});
