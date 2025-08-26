import {
  ChatCompletionCreateParamsNonStreaming,
  ChatCompletion,
} from 'openai/resources/chat/completions';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsNotEmpty } from 'class-validator';

export enum MessageRole {
  SYSTEM = 'system',
  USER = 'user',
  ASSISTANT = 'assistant',
}

export enum MessagePartialType {
  TEXT = 'text',
  IMAGE_URL = 'image_url',
}

export interface MessagePartText {
  type: MessagePartialType.TEXT;
  text: string;
}

export interface MessagePartImageURL {
  type: MessagePartialType.IMAGE_URL;
  image_url: {
    url: string;
    // OpenAI allows an optional "detail" field, but we'll keep it simple for now
    detail?: 'auto' | 'low' | 'high';
  };
}

export type MessagePart = MessagePartText | MessagePartImageURL;

export interface Message {
  role: MessageRole | string;
  content: string | MessagePart[];
}

export class MessageDto {
  @ApiProperty({
    description: 'Role of the message in the conversation',
    enum: MessageRole,
    example: MessageRole.USER,
  })
  @IsEnum(MessageRole)
  role: MessageRole;

  @ApiProperty({
    description: 'Text content of the message',
    example: 'Write a summary of artificial intelligence in English',
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}

// Define supported response format types
export enum ResponseFormatType {
  JSON_OBJECT = 'json_object',
  JSON_SCHEMA = 'json_schema',
  TEXT = 'text',
}

export type CompletionOptions = Omit<
  ChatCompletionCreateParamsNonStreaming,
  'model' | 'messages'
>;

export type CompletionResult = ChatCompletion;
