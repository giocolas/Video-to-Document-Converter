import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ChatCompletion } from 'openai/resources/chat/completions';
import {
  MessageRole,
  MessagePart,
  MessagePartialType,
} from '../dto/message.dto';

// Mock OpenAI client
const mockOpenAIClient = {
  chat: {
    completions: {
      create: jest.fn(),
    },
  },
};

// Mock OpenAI constructor - must be done before importing the service
jest.mock('openai', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => mockOpenAIClient),
  };
});

// Import the service AFTER mocking OpenAI
import { CompletionsService } from './completion.service';
import { PromptsService } from './prompts.service';

describe('CompletionsService', () => {
  let service: CompletionsService;

  const mockConfig = {
    OPENAI_HOST: 'https://api.openai.com',
    OPENAI_API_KEY: 'test-api-key',
    OPENAI_COMPLETION_PATH: '/v1/chat/completions',
    OPENAI_COMPLETION_API_VERSION: '2024-02-01',
    OPENAI_COMPLETION_MODEL: 'gpt-3.5-turbo',
    OPENAI_EMBEDDINGS_PATH: '/v1/embeddings',
    OPENAI_EMBEDDINGS_API_VERSION: '2024-02-01',
    OPENAI_EMBEDDINGS_MODEL: 'text-embedding-ada-002',
  };

  const mockCompletionResponse: ChatCompletion = {
    id: 'chatcmpl-test-id',
    object: 'chat.completion',
    created: Date.now(),
    model: 'gpt-3.5-turbo',
    choices: [
      {
        index: 0,
        message: {
          role: 'assistant',
          content: 'This is a test completion response',
          refusal: null,
        },
        logprobs: null,
        finish_reason: 'stop',
      },
    ],
    usage: {
      prompt_tokens: 10,
      completion_tokens: 15,
      total_tokens: 25,
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompletionsService,
        PromptsService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string) => {
              return mockConfig[key as keyof typeof mockConfig];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<CompletionsService>(CompletionsService);

    // Reset mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('constructor', () => {
    it('should initialize with correct configuration', async () => {
      // Create a spy before creating the module
      const mockConfigServiceWithSpy = {
        get: jest.fn().mockImplementation((key: string) => {
          return mockConfig[key as keyof typeof mockConfig];
        }),
      };

      const moduleWithSpy: TestingModule = await Test.createTestingModule({
        providers: [
          CompletionsService,
          PromptsService,
          {
            provide: ConfigService,
            useValue: mockConfigServiceWithSpy,
          },
        ],
      }).compile();

      const serviceWithSpy =
        moduleWithSpy.get<CompletionsService>(CompletionsService);

      expect(serviceWithSpy).toBeDefined();
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith('OPENAI_HOST');
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith(
        'OPENAI_API_KEY',
      );
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith(
        'OPENAI_COMPLETION_PATH',
      );
      expect(mockConfigServiceWithSpy.get).toHaveBeenCalledWith(
        'OPENAI_COMPLETION_MODEL',
      );
    });

    it('should throw error when OPENAI_HOST is missing', async () => {
      // Create a new module with missing OPENAI_HOST
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          CompletionsService,
          PromptsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_HOST') return undefined;
                return mockConfig[key as keyof typeof mockConfig];
              }),
            },
          },
        ],
      });

      await expect(moduleWithMissingConfig.compile()).rejects.toThrow(
        'OpenAI configuration is missing required variables: OPENAI_HOST',
      );
    });

    it('should throw error when OPENAI_API_KEY is missing', async () => {
      // Create a new module with missing OPENAI_API_KEY
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          CompletionsService,
          PromptsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_API_KEY') return undefined;
                return mockConfig[key as keyof typeof mockConfig];
              }),
            },
          },
        ],
      });

      await expect(moduleWithMissingConfig.compile()).rejects.toThrow(
        'OpenAI configuration is missing required variables: OPENAI_API_KEY',
      );
    });

    it('should throw error when OPENAI_COMPLETION_PATH is missing', async () => {
      // Create a new module with missing OPENAI_COMPLETION_PATH
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          CompletionsService,
          PromptsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_COMPLETION_PATH') return undefined;
                return mockConfig[key as keyof typeof mockConfig];
              }),
            },
          },
        ],
      });

      await expect(moduleWithMissingConfig.compile()).rejects.toThrow(
        'OpenAI configuration is missing required variables: OPENAI_COMPLETION_PATH',
      );
    });

    it('should throw error when OPENAI_COMPLETION_API_VERSION is missing', async () => {
      // Create a new module with missing OPENAI_COMPLETION_API_VERSION
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          CompletionsService,
          PromptsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_COMPLETION_API_VERSION') return undefined;
                return mockConfig[key as keyof typeof mockConfig];
              }),
            },
          },
        ],
      });

      await expect(moduleWithMissingConfig.compile()).rejects.toThrow(
        'OpenAI configuration is missing required variables: OPENAI_COMPLETION_API_VERSION',
      );
    });

    it('should throw error when OPENAI_COMPLETION_MODEL is missing', async () => {
      // Create a new module with missing OPENAI_COMPLETION_MODEL
      const moduleWithMissingConfig = Test.createTestingModule({
        providers: [
          CompletionsService,
          PromptsService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockImplementation((key: string) => {
                if (key === 'OPENAI_COMPLETION_MODEL') return undefined;
                return mockConfig[key as keyof typeof mockConfig];
              }),
            },
          },
        ],
      });

      await expect(moduleWithMissingConfig.compile()).rejects.toThrow(
        'OpenAI configuration is missing required variables: OPENAI_COMPLETION_MODEL',
      );
    });
  });

  describe('msg', () => {
    it('should return message object with specified role and content', () => {
      const role = MessageRole.USER;
      const content = 'Test message';
      const result = service.msg(role, content);
      expect(result).toEqual({ role, content });
    });
  });

  describe('sysMsg', () => {
    it('should return system message object', () => {
      const content = 'Test system message';
      const result = service.sysMsg(content);
      expect(result).toEqual({ role: 'system', content });
    });
  });

  describe('usrMsg', () => {
    it('should return user message object', () => {
      const content = 'Test user message';
      const result = service.usrMsg(content);
      expect(result).toEqual({ role: 'user', content });
    });
  });

  describe('assistantMsg', () => {
    it('should return assistant message object', () => {
      const content = 'Test assistant message';
      const result = service.assistantMsg(content);
      expect(result).toEqual({ role: 'assistant', content });
    });
  });

  describe('template', () => {
    it('should render template messages with variables and execute completion', async () => {
      const messages = [
        service.sysMsg('You are a helpful assistant'),
        service.usrMsg('Hello {{name}}! The weather is {{weather}}.'),
      ];
      const variables = { name: 'Alice', weather: 'sunny' };
      const expectedMessages = [
        { role: 'system', content: 'You are a helpful assistant' },
        { role: 'user', content: 'Hello Alice! The weather is sunny.' },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.template(messages, variables);

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle complex nested variables in templates', async () => {
      const messages = [
        service.usrMsg('Process {{data.items}} with {{config.settings.mode}}'),
      ];
      const variables = {
        data: {
          items: ['item1', 'item2', 'item3'],
        },
        config: {
          settings: {
            mode: 'advanced',
          },
        },
      };
      const expectedMessages = [
        { role: 'user', content: 'Process item1,item2,item3 with advanced' },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.template(messages, variables, {
        temperature: 0.7,
      });

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
        temperature: 0.7,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle empty variables object', async () => {
      const messages = [service.usrMsg('Simple message without variables')];
      const variables = {};
      const expectedMessages = [
        { role: 'user', content: 'Simple message without variables' },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.template(messages, variables);

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle messages with MessagePart[] content (text parts)', async () => {
      const messages = [
        {
          role: 'user' as MessageRole,
          content: [
            {
              type: MessagePartialType.TEXT,
              text: 'Hello {{name}}! Today is {{day}}.',
            },
            {
              type: MessagePartialType.TEXT,
              text: 'The weather is {{weather}}.',
            },
          ] as MessagePart[],
        },
      ];
      const variables = { name: 'Alice', day: 'Monday', weather: 'sunny' };
      const expectedMessages = [
        {
          role: 'user',
          content: [
            {
              type: MessagePartialType.TEXT,
              text: 'Hello Alice! Today is Monday.',
            },
            {
              type: MessagePartialType.TEXT,
              text: 'The weather is sunny.',
            },
          ],
        },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.template(messages, variables);

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle messages with mixed MessagePart[] content (text and image)', async () => {
      const messages = [
        {
          role: 'user' as MessageRole,
          content: [
            {
              type: MessagePartialType.TEXT,
              text: 'Analyze this image for {{analysis_type}}',
            },
            {
              type: MessagePartialType.IMAGE_URL,
              image_url: {
                url: 'https://example.com/image.jpg',
                detail: 'high' as const,
              },
            },
          ] as MessagePart[],
        },
      ];
      const variables = { analysis_type: 'objects' };
      const expectedMessages = [
        {
          role: 'user',
          content: [
            {
              type: MessagePartialType.TEXT,
              text: 'Analyze this image for objects',
            },
            {
              type: MessagePartialType.IMAGE_URL,
              image_url: {
                url: 'https://example.com/image.jpg',
                detail: 'high',
              },
            },
          ],
        },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.template(messages, variables);

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should pass through image_url parts without template rendering', async () => {
      const messages = [
        {
          role: 'user' as MessageRole,
          content: [
            {
              type: MessagePartialType.IMAGE_URL,
              image_url: {
                url: 'https://example.com/{{should_not_be_rendered}}.jpg',
              },
            },
          ] as MessagePart[],
        },
      ];
      const variables = { should_not_be_rendered: 'rendered' };
      const expectedMessages = [
        {
          role: 'user',
          content: [
            {
              type: MessagePartialType.IMAGE_URL,
              image_url: {
                url: 'https://example.com/{{should_not_be_rendered}}.jpg',
              },
            },
          ],
        },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.template(messages, variables);

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);
    });
  });

  describe('prompt', () => {
    it('should execute prompt with user message only', async () => {
      const promptText = 'What is the capital of Italy?';
      const expectedMessages = [{ role: 'user', content: promptText }];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt(promptText);

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should execute prompt with system message', async () => {
      const promptText = 'What is the capital of Italy?';
      const systemMessage = 'You are a geography expert';
      const expectedMessages = [
        { role: 'system', content: systemMessage },
        { role: 'user', content: promptText },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt(promptText, {
        system: systemMessage,
      });

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should execute prompt with variables and system message', async () => {
      const promptText = 'What is the capital of {{country}}?';
      const systemMessage = 'You are a {{expertise}} expert';
      const variables = { country: 'Italy', expertise: 'geography' };
      const expectedMessages = [
        { role: 'system', content: 'You are a geography expert' },
        { role: 'user', content: 'What is the capital of Italy?' },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt(promptText, {
        system: systemMessage,
        variables,
      });

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should execute prompt with completion options', async () => {
      const promptText = 'Tell me a story';
      const expectedMessages = [{ role: 'user', content: promptText }];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt(promptText, {
        temperature: 0.8,
        max_tokens: 500,
        top_p: 0.95,
      });

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
        temperature: 0.8,
        max_tokens: 500,
        top_p: 0.95,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle prompt service errors', async () => {
      const promptText = 'Test prompt';
      const apiError = new Error('OpenAI API Error');

      mockOpenAIClient.chat.completions.create.mockRejectedValue(apiError);

      await expect(service.prompt(promptText)).rejects.toThrow(
        'OpenAI API Error',
      );
    });

    it('should load system message from prompt service when system starts with @', async () => {
      const promptText = 'What is the capital of Italy?';
      const systemPromptName = '@geography-expert';
      const systemPromptContent =
        'You are a geography expert specializing in European capitals.';
      const expectedMessages = [
        { role: 'system', content: systemPromptContent },
        { role: 'user', content: promptText },
      ];

      // Create a spy on the promptsService.get method
      const promptsService = service['promptsService'];
      const promptsServiceSpy = jest
        .spyOn(promptsService, 'get')
        .mockResolvedValue(systemPromptContent);

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt(promptText, {
        system: systemPromptName,
      });

      expect(promptsServiceSpy).toHaveBeenCalledWith('geography-expert');
      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);

      // Restore the spy
      promptsServiceSpy.mockRestore();
    });

    it('should load prompt content from prompt service when prompt starts with @', async () => {
      const promptName = '@capital-question';
      const promptContent = 'What is the capital of {{country}}?';
      const variables = { country: 'Italy' };
      const expectedMessages = [
        { role: 'user', content: 'What is the capital of Italy?' },
      ];

      // Create a spy on the promptsService.get method
      const promptsService = service['promptsService'];
      const promptsServiceSpy = jest
        .spyOn(promptsService, 'get')
        .mockResolvedValue(promptContent);

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt(promptName, {
        variables,
      });

      expect(promptsServiceSpy).toHaveBeenCalledWith('capital-question');
      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);

      // Restore the spy
      promptsServiceSpy.mockRestore();
    });

    it('should load both system and prompt content from prompt service when both start with @', async () => {
      const systemPromptName = '@expert-system';
      const promptName = '@analysis-prompt';
      const systemPromptContent = 'You are an expert analyst.';
      const promptContent = 'Analyze the following data: {{data}}';
      const variables = { data: 'sample data' };
      const expectedMessages = [
        { role: 'system', content: systemPromptContent },
        { role: 'user', content: 'Analyze the following data: sample data' },
      ];

      // Create a spy on the promptsService.get method
      const promptsService = service['promptsService'];
      const promptsServiceSpy = jest
        .spyOn(promptsService, 'get')
        .mockResolvedValueOnce(systemPromptContent) // First call for system
        .mockResolvedValueOnce(promptContent); // Second call for prompt

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt(promptName, {
        system: systemPromptName,
        variables,
      });

      expect(promptsServiceSpy).toHaveBeenCalledWith('expert-system');
      expect(promptsServiceSpy).toHaveBeenCalledWith('analysis-prompt');
      expect(promptsServiceSpy).toHaveBeenCalledTimes(2);
      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: expectedMessages,
      });
      expect(result).toEqual(mockCompletionResponse);

      // Restore the spy
      promptsServiceSpy.mockRestore();
    });
  });

  describe('jsonPrompt', () => {
    it('should execute JSON prompt and parse response', async () => {
      const promptText = 'Generate a JSON object with name and age';
      const jsonResponse = { name: 'John', age: 30 };
      const mockJsonCompletionResponse: ChatCompletion = {
        ...mockCompletionResponse,
        choices: [
          {
            ...mockCompletionResponse.choices[0],
            message: {
              role: 'assistant',
              content: JSON.stringify(jsonResponse),
              refusal: null,
            },
          },
        ],
      };

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockJsonCompletionResponse,
      );

      const [parsedResult, rawResponse] = await service.jsonPrompt(promptText);

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: [{ role: 'user', content: promptText }],
        response_format: { type: 'json_object' },
      });
      expect(parsedResult).toEqual(jsonResponse);
      expect(rawResponse).toEqual(mockJsonCompletionResponse);
    });

    it('should execute JSON prompt with system message and variables', async () => {
      const promptText = 'Generate data for {{entity}}';
      const systemMessage = 'You are a data generator';
      const variables = { entity: 'user' };
      const jsonResponse = { id: 1, name: 'Test User' };
      const mockJsonCompletionResponse: ChatCompletion = {
        ...mockCompletionResponse,
        choices: [
          {
            ...mockCompletionResponse.choices[0],
            message: {
              role: 'assistant',
              content: JSON.stringify(jsonResponse),
              refusal: null,
            },
          },
        ],
      };

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockJsonCompletionResponse,
      );

      const [parsedResult, rawResponse] = await service.jsonPrompt(promptText, {
        system: systemMessage,
        variables,
        temperature: 0.5,
      });

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: 'Generate data for user' },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.5,
      });
      expect(parsedResult).toEqual(jsonResponse);
      expect(rawResponse).toEqual(mockJsonCompletionResponse);
    });

    it('should handle JSON parsing errors', async () => {
      const promptText = 'Generate invalid JSON';
      const invalidJsonResponse = 'This is not valid JSON';
      const mockInvalidJsonResponse: ChatCompletion = {
        ...mockCompletionResponse,
        choices: [
          {
            ...mockCompletionResponse.choices[0],
            message: {
              role: 'assistant',
              content: invalidJsonResponse,
              refusal: null,
            },
          },
        ],
      };

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockInvalidJsonResponse,
      );

      await expect(service.jsonPrompt(promptText)).rejects.toThrow(
        'Failed to process prompt:',
      );
    });

    it('should handle API errors in JSON prompt', async () => {
      const promptText = 'Test JSON prompt';
      const apiError = new Error('OpenAI API Error');

      mockOpenAIClient.chat.completions.create.mockRejectedValue(apiError);

      await expect(service.jsonPrompt(promptText)).rejects.toThrow(
        'Failed to process prompt:',
      );
    });

    it('should load prompt content from prompt service in JSON prompt when prompt starts with @', async () => {
      const promptName = '@json-generation';
      const promptContent = 'Generate JSON for {{entity}}';
      const variables = { entity: 'user' };
      const jsonResponse = { id: 1, name: 'Test User' };
      const mockJsonCompletionResponse: ChatCompletion = {
        ...mockCompletionResponse,
        choices: [
          {
            ...mockCompletionResponse.choices[0],
            message: {
              role: 'assistant',
              content: JSON.stringify(jsonResponse),
              refusal: null,
            },
          },
        ],
      };

      // Create a spy on the promptsService.get method
      const promptsService = service['promptsService'];
      const promptsServiceSpy = jest
        .spyOn(promptsService, 'get')
        .mockResolvedValue(promptContent);

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockJsonCompletionResponse,
      );

      const [parsedResult, rawResponse] = await service.jsonPrompt(promptName, {
        variables,
      });

      expect(promptsServiceSpy).toHaveBeenCalledWith('json-generation');
      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: [{ role: 'user', content: 'Generate JSON for user' }],
        response_format: { type: 'json_object' },
      });
      expect(parsedResult).toEqual(jsonResponse);
      expect(rawResponse).toEqual(mockJsonCompletionResponse);

      // Restore the spy
      promptsServiceSpy.mockRestore();
    });

    it('should handle prompt with images', async () => {
      const mockImages = [
        {
          data: 'data:image/png;base64,test-image-data...',
          name: 'test.png',
        },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt('Analyze this image', {
        images: mockImages,
      });

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: MessagePartialType.TEXT,
                text: 'Image: test.png',
              },
              {
                type: MessagePartialType.IMAGE_URL,
                image_url: { url: 'data:image/png;base64,test-image-data...' },
              },
              {
                type: MessagePartialType.TEXT,
                text: 'Analyze this image',
              },
            ],
          },
        ],
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle prompt with multiple images', async () => {
      const mockImages = [
        {
          data: 'data:image/png;base64,first-image...',
          name: 'first.png',
        },
        {
          data: 'data:image/jpg;base64,second-image...',
          name: 'second.jpg',
        },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt('Compare these images', {
        images: mockImages,
      });

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: MessagePartialType.TEXT,
                text: 'Image: first.png',
              },
              {
                type: MessagePartialType.IMAGE_URL,
                image_url: { url: 'data:image/png;base64,first-image...' },
              },
              {
                type: MessagePartialType.TEXT,
                text: 'Image: second.jpg',
              },
              {
                type: MessagePartialType.IMAGE_URL,
                image_url: { url: 'data:image/jpg;base64,second-image...' },
              },
              {
                type: MessagePartialType.TEXT,
                text: 'Compare these images',
              },
            ],
          },
        ],
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle prompt with images without names', async () => {
      const mockImages = [
        {
          data: 'data:image/png;base64,test-image-data...',
        },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt('What do you see?', {
        images: mockImages,
      });

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: MessagePartialType.IMAGE_URL,
                image_url: { url: 'data:image/png;base64,test-image-data...' },
              },
              {
                type: MessagePartialType.TEXT,
                text: 'What do you see?',
              },
            ],
          },
        ],
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle prompt with system message and images', async () => {
      const mockImages = [
        {
          data: 'data:image/png;base64,test-image-data...',
          name: 'diagram.png',
        },
      ];

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.prompt('Explain this diagram', {
        system: 'You are an expert in technical diagrams',
        images: mockImages,
      });

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are an expert in technical diagrams',
          },
          {
            role: 'user',
            content: [
              {
                type: MessagePartialType.TEXT,
                text: 'Image: diagram.png',
              },
              {
                type: MessagePartialType.IMAGE_URL,
                image_url: { url: 'data:image/png;base64,test-image-data...' },
              },
              {
                type: MessagePartialType.TEXT,
                text: 'Explain this diagram',
              },
            ],
          },
        ],
      });
      expect(result).toEqual(mockCompletionResponse);
    });
  });

  describe('exec', () => {
    it('should return completion response when successful', async () => {
      const input = [
        { role: 'user' as const, content: 'Test input text for completion' },
      ];
      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.exec(input);

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: input,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should pass options to completion request', async () => {
      const input = [
        { role: 'user' as const, content: 'Test input with options' },
      ];
      const options = {
        temperature: 0.8,
        max_tokens: 150,
        top_p: 0.9,
      };

      mockOpenAIClient.chat.completions.create.mockResolvedValue(
        mockCompletionResponse,
      );

      const result = await service.exec(input, options);

      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: input,
        ...options,
      });
      expect(result).toEqual(mockCompletionResponse);
    });

    it('should handle errors and re-throw with custom message', async () => {
      const input = [
        { role: 'user' as const, content: 'Test input text for completion' },
      ];
      const apiError = new Error('OpenAI API Error');

      mockOpenAIClient.chat.completions.create.mockRejectedValue(apiError);

      await expect(service.exec(input)).rejects.toThrow(
        'Error during completion request: Error: OpenAI API Error',
      );
      expect(mockOpenAIClient.chat.completions.create).toHaveBeenCalledWith({
        model: mockConfig.OPENAI_COMPLETION_MODEL,
        messages: input,
      });
    });
  });
});
