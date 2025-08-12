import { Test, TestingModule } from '@nestjs/testing';
import { PromptsService } from './prompts.service';
import { CompletionsService } from '../../openai';

describe('PromptsService', () => {
  let service: PromptsService;
  let mockCompletionsService: jest.Mocked<CompletionsService>;

  beforeEach(async () => {
    const mockCompletionsServiceValue = {
      jsonPrompt: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromptsService,
        {
          provide: CompletionsService,
          useValue: mockCompletionsServiceValue,
        },
      ],
    }).compile();

    service = module.get<PromptsService>(PromptsService);
    mockCompletionsService = module.get(CompletionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('asJson', () => {
    it('should analyze simple content', async () => {
      const mockSrtContent = `1
00:00:00,000 --> 00:00:05,000
Welcome to the programming course

2
00:00:05,000 --> 00:00:10,000
Today we will learn about variables

3
00:00:10,000 --> 00:00:15,000
Let's start with an example`;

      mockCompletionsService.jsonPrompt.mockResolvedValue([
        mockSrtContent,
        {} as any,
      ]);

      const result = await service.asJson(mockSrtContent, []);

      const jsonPromptSpy = jest.spyOn(mockCompletionsService, 'jsonPrompt');
      expect(jsonPromptSpy).toHaveBeenCalledWith(mockSrtContent, {
        variables: [],
      });

      expect(result).toEqual(mockSrtContent);
    });

    it('should handle empty SRT content', async () => {
      const emptySrtContent = '';

      mockCompletionsService.jsonPrompt.mockResolvedValue([
        emptySrtContent,
        {} as any,
      ]);

      const result = await service.asJson(emptySrtContent, []);

      const jsonPromptSpy = jest.spyOn(mockCompletionsService, 'jsonPrompt');
      expect(jsonPromptSpy).toHaveBeenCalledWith(emptySrtContent, {
        variables: [],
      });

      expect(result).toEqual(emptySrtContent);
    });

    it('should handle errors from CompletionsService', async () => {
      const srtContent = 'Sample SRT content';
      const errorMessage = 'OpenAI API error';

      mockCompletionsService.jsonPrompt.mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(service.asJson(srtContent, [])).rejects.toThrow(
        errorMessage,
      );

      const jsonPromptSpy = jest.spyOn(mockCompletionsService, 'jsonPrompt');
      expect(jsonPromptSpy).toHaveBeenCalledWith(srtContent, {
        variables: [],
      });
    });
  });

  describe('asManyJson', () => {
    it('should execute multiple prompts and return their results as JSON objects', async () => {
      const prompts = ['@prompt1', '@prompt2'];
      const variables = { key: 'value' };
      const mockResponses = [{ data: 'response1' }, { data: 'response2' }];

      mockCompletionsService.jsonPrompt.mockResolvedValueOnce([
        mockResponses[0],
        {} as any,
      ]);
      mockCompletionsService.jsonPrompt.mockResolvedValueOnce([
        mockResponses[1],
        {} as any,
      ]);

      const result = await service.asManyJson(prompts, variables);

      const jsonPromptSpy = jest.spyOn(mockCompletionsService, 'jsonPrompt');
      expect(jsonPromptSpy).toHaveBeenCalledTimes(2);
      expect(jsonPromptSpy).toHaveBeenNthCalledWith(1, '@prompt1', {
        variables,
      });
      expect(jsonPromptSpy).toHaveBeenNthCalledWith(2, '@prompt2', {
        variables,
      });
      expect(result).toEqual(mockResponses);
    });

    it('should handle empty prompts array', async () => {
      const result = await service.asManyJson([], {});

      expect(result).toEqual([]);
    });

    it('should handle errors in one of the prompts', async () => {
      const prompts = ['@prompt1', '@prompt2'];
      const variables = { key: 'value' };

      mockCompletionsService.jsonPrompt.mockResolvedValueOnce([
        { data: 'response1' },
        {} as any,
      ]);
      mockCompletionsService.jsonPrompt.mockRejectedValueOnce(
        new Error('Error in prompt2'),
      );

      await expect(service.asManyJson(prompts, variables)).rejects.toThrow(
        'Error in prompt2',
      );

      const jsonPromptSpy = jest.spyOn(mockCompletionsService, 'jsonPrompt');
      expect(jsonPromptSpy).toHaveBeenCalledTimes(2);
    });
  });
});
