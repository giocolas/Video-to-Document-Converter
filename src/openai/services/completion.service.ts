import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import {
  ChatCompletion,
  ChatCompletionMessageParam,
} from 'openai/resources/chat/completions';
import * as Mustache from 'mustache';
import { OpenAIVariables } from '../openai.validation';
import { PromptsService } from './prompts.service';
import {
  Message,
  MessageRole,
  CompletionOptions,
  CompletionResult,
  MessagePart,
  MessagePartialType,
} from '../dto/message.dto';
import { ImageDto } from '../dto/image.dto';

@Injectable()
export class CompletionsService {
  private readonly logger = new Logger(CompletionsService.name);
  private readonly client: InstanceType<typeof OpenAI>;

  private readonly model: string;

  constructor(
    private readonly configService: ConfigService<OpenAIVariables>,
    private readonly promptsService: PromptsService,
  ) {
    this.logger.log('Initializing OpenAI Completions Service');

    const host = this.configService.get<string>('OPENAI_HOST');
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    const path = this.configService.get<string>('OPENAI_COMPLETION_PATH');
    const apiVersion = this.configService.get<string>(
      'OPENAI_COMPLETION_API_VERSION',
    );
    const model = this.configService.get<string>('OPENAI_COMPLETION_MODEL');

    if (!host || !apiKey || !path || !apiVersion || !model) {
      const missingVars: string[] = [];
      if (!host) missingVars.push('OPENAI_HOST');
      if (!apiKey) missingVars.push('OPENAI_API_KEY');
      if (!path) missingVars.push('OPENAI_COMPLETION_PATH');
      if (!apiVersion) missingVars.push('OPENAI_COMPLETION_API_VERSION');
      if (!model) missingVars.push('OPENAI_COMPLETION_MODEL');

      throw new Error(
        `OpenAI configuration is missing required variables: ${missingVars.join(', ')}`,
      );
    }

    this.client = new OpenAI({
      apiKey: apiKey,
      baseURL: `${host}${path}`,
      defaultQuery: {
        'api-version': `${apiVersion}`,
      },
    });
    this.model = model;

    this.logger.log(
      `OpenAI Completions Service initialized successfully with model: ${model}`,
    );
  }

  /**
   * Creates a message object with the specified role and content
   * @param role The message role
   * @param content The message content
   * @returns Message object
   */
  msg(role: MessageRole, content: string | MessagePart[]): Message {
    return { role, content };
  }

  /**
   * Creates a system message
   * @param content The message content
   * @returns Message object with system role
   */
  sysMsg(content: string): Message {
    return this.msg(MessageRole.SYSTEM, content);
  }

  /**
   * Creates a user message
   * @param content The message content
   * @returns Message object with user role
   */
  usrMsg(content: string | MessagePart[]): Message {
    return this.msg(MessageRole.USER, content);
  }

  /**
   * Creates an assistant message
   * @param content The message content
   * @returns Message object with assistant role
   */
  assistantMsg(content: string): Message {
    return this.msg(MessageRole.ASSISTANT, content);
  }

  /**
   * Executes chat completion of a list of messages
   * @param messages The list of messages
   * @param options The chat completion execution options
   * @returns The AI response
   */
  async exec(
    messages: Message[],
    options?: CompletionOptions,
  ): Promise<CompletionResult> {
    const payload = {
      ...options,
      model: `${this.model}`,
      messages: messages as ChatCompletionMessageParam[],
    };

    this.logger.debug(
      `Starting completion request: ${JSON.stringify(payload)}`,
    );

    try {
      const response = await this.client.chat.completions.create(payload);

      this.logger.debug(
        `Response received with ${response.choices.length} choices`,
      );

      return response as ChatCompletion;
    } catch (error) {
      throw new Error(`Error during completion request: ${error}`);
    }
  }

  /**
   * Executes a list of messages with a template
   * @param messages The list of messages
   * @param values The values to be used in the template
   * @param options The prompt execution options
   * @returns The AI response
   */
  template(
    messages: Message[],
    values: Record<string, any>,
    options?: CompletionOptions,
  ): Promise<CompletionResult> {
    // Render all message templates with the provided values
    const renderedMessages = messages.map((message) => {
      if (typeof message.content === 'string') {
        const content: string = Mustache.render(message.content, values);
        return {
          role: message.role,
          content,
        };
      } else {
        // Handle MessagePart[]
        const content = message.content.map((part) => {
          if (part.type === MessagePartialType.TEXT) {
            return {
              ...part,
              text: Mustache.render(part.text, values),
            };
          }
          return part; // Pass through image_url parts as is
        });
        return {
          role: message.role,
          content,
        };
      }
    });

    return this.exec(renderedMessages as Message[], options);
  }

  /**
   * Executes a prompt with a system message and variables
   * @param prompt The prompt to be executed
   * @param options The prompt execution options
   * @returns The AI response
   */
  async prompt(
    prompt: string,
    options?: Omit<CompletionOptions, 'model' | 'messages'> & {
      system?: string;
      variables?: Record<string, any>;
      images?: ImageDto[];
    },
  ): Promise<CompletionResult> {
    const { system, variables = {}, images, ...rest } = options || {};

    // Handle system message if it starts with @
    let systemContent = system;
    if (system?.startsWith('@')) {
      systemContent = await this.promptsService.get(system.slice(1));
    }

    // Handle prompt if it starts with @
    let promptContent = prompt;
    if (prompt.startsWith('@')) {
      promptContent = await this.promptsService.get(prompt.slice(1));
    }

    const messages: Message[] = systemContent
      ? [this.sysMsg(systemContent)]
      : [];

    // Handle images
    if (images && images.length > 0) {
      const parts: MessagePart[] = [];

      for (const image of images) {
        if (image.name) {
          parts.push({
            type: MessagePartialType.TEXT,
            text: `Image: ${image.name}`,
          });
        }
        parts.push({
          type: MessagePartialType.IMAGE_URL,
          image_url: { url: image.data },
        });
      }
      parts.push({
        type: MessagePartialType.TEXT,
        text: promptContent,
      });
      messages.push(this.usrMsg(parts));
    } else {
      messages.push(this.usrMsg(promptContent));
    }

    return this.template(messages, variables, rest);
  }

  async jsonPrompt<T>(
    prompt: string,
    options?: Omit<CompletionOptions, 'model' | 'messages'> & {
      system?: string;
      variables?: Record<string, any>;
    },
  ): Promise<[T, CompletionResult]> {
    try {
      const response = await this.prompt(prompt, {
        ...options,
        response_format: { type: 'json_object' },
      });

      return [
        JSON.parse(response.choices[0].message.content as string) as T,
        response,
      ];
    } catch (error) {
      throw new Error(`Failed to process prompt: ${error}`);
    }
  }
}
