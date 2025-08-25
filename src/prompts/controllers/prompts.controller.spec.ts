import { Test, TestingModule } from '@nestjs/testing';
import { PromptsController } from './prompts.controller';
import { PromptsService } from '../services/prompts.service';

describe('PromptsController', () => {
  let controller: PromptsController;
  let service: PromptsService;

  const mockPromptsService = {
    listPrompts: jest.fn(),
    getPrompt: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PromptsController],
      providers: [
        {
          provide: PromptsService,
          useValue: mockPromptsService,
        },
      ],
    }).compile();

    controller = module.get<PromptsController>(PromptsController);
    service = module.get<PromptsService>(PromptsService);

    // Reset mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('listPrompts', () => {
    it('should return list of prompts', async () => {
      const mockPrompts = ['prompt1', 'prompt2', 'prompt3'];
      mockPromptsService.listPrompts.mockResolvedValue(mockPrompts);

      const result = await controller.listPrompts();

      const listPromptsSpy = jest.spyOn(service, 'listPrompts');

      expect(result).toEqual({ items: mockPrompts });
      expect(listPromptsSpy).toHaveBeenCalledTimes(1);
    });

    it('should return empty list when no prompts are available', async () => {
      mockPromptsService.listPrompts.mockResolvedValue([]);

      const result = await controller.listPrompts();

      const listPromptsSpy = jest.spyOn(service, 'listPrompts');

      expect(result).toEqual({ items: [] });
      expect(listPromptsSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle service errors', async () => {
      const error = new Error('Service error');
      mockPromptsService.listPrompts.mockRejectedValue(error);

      const listPromptsSpy = jest.spyOn(service, 'listPrompts');

      await expect(controller.listPrompts()).rejects.toThrow('Service error');
      expect(listPromptsSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('getPrompt', () => {
    it('should return prompt content for valid name', async () => {
      const promptName = 'test-prompt';
      const promptContent = 'This is test prompt content';
      mockPromptsService.getPrompt.mockResolvedValue(promptContent);

      const result = await controller.getPrompt(promptName);

      const getPromptSpy = jest.spyOn(service, 'getPrompt');

      expect(result).toEqual({ source: promptContent });
      expect(getPromptSpy).toHaveBeenCalledWith(promptName);
      expect(getPromptSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle different prompt names', async () => {
      const promptName = 'another-prompt';
      const promptContent = 'Different prompt content';
      mockPromptsService.getPrompt.mockResolvedValue(promptContent);

      const result = await controller.getPrompt(promptName);

      const getPromptSpy = jest.spyOn(service, 'getPrompt');

      expect(result).toEqual({ source: promptContent });
      expect(getPromptSpy).toHaveBeenCalledWith(promptName);
    });

    it('should handle service errors for non-existent prompts', async () => {
      const promptName = 'non-existent-prompt';
      const error = new Error('Prompt file not found');
      mockPromptsService.getPrompt.mockRejectedValue(error);

      await expect(controller.getPrompt(promptName)).rejects.toThrow(
        'Prompt file not found',
      );

      const getPromptSpy = jest.spyOn(service, 'getPrompt');
      expect(getPromptSpy).toHaveBeenCalledWith(promptName);
      expect(getPromptSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle empty prompt content', async () => {
      const promptName = 'empty-prompt';
      const promptContent = '';
      mockPromptsService.getPrompt.mockResolvedValue(promptContent);

      const result = await controller.getPrompt(promptName);

      const getPromptSpy = jest.spyOn(service, 'getPrompt');

      expect(result).toEqual({ source: promptContent });
      expect(getPromptSpy).toHaveBeenCalledWith(promptName);
    });

    it('should pass through prompt names with special characters', async () => {
      const promptName = 'test-prompt.with-special_chars';
      const promptContent = 'Content for special prompt';
      mockPromptsService.getPrompt.mockResolvedValue(promptContent);

      const result = await controller.getPrompt(promptName);

      const getPromptSpy = jest.spyOn(service, 'getPrompt');

      expect(result).toEqual({ source: promptContent });
      expect(getPromptSpy).toHaveBeenCalledWith(promptName);
    });
  });
});
