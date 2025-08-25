import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class PromptsService {
  private readonly isDev: boolean;
  private cache: Map<string, string> = new Map(); // Added cache

  constructor(@Inject(ConfigService) private configService: ConfigService) {
    this.isDev = this.configService.get('NODE_ENV') === 'development';
  }

  async listPrompts(): Promise<string[]> {
    const basePath = this.configService.get<string>('OPENAI_PROMPTS_BASE_PATH');
    if (!basePath) {
      throw new Error('OPENAI_PROMPTS_BASE_PATH is not configured');
    }

    try {
      const files = await fs.readdir(basePath);
      const promptNames = files
        .filter((file) => path.extname(file) === '.md')
        .map((file) => file.replace(/\.md$/, ''));
      return promptNames;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`Prompts directory not found at path: ${basePath}`);
      }
      console.error(`Error listing prompts from ${basePath}:`, error);
      throw new Error(`Failed to list prompts from ${basePath}`);
    }
  }

  async getPrompt(promptName: string): Promise<string> {
    const normalizedName = this.normalizePromptName(promptName);

    if (!this.isDev && this.cache.has(normalizedName)) {
      return this.cache.get(normalizedName)!;
    }

    const basePath = this.configService.get<string>('OPENAI_PROMPTS_BASE_PATH');
    if (!basePath) {
      throw new Error('OPENAI_PROMPTS_BASE_PATH is not configured');
    }

    const fullPath = path.join(basePath, normalizedName);

    try {
      const content = await fs.readFile(fullPath, 'utf-8');
      if (!this.isDev) {
        this.cache.set(normalizedName, content);
      }
      return content;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`Prompt file not found: ${fullPath}`);
      }
      throw error;
    }
  }

  private normalizePromptName(promptName: string): string {
    promptName = promptName.replace(/^\/+|\/+$/g, '');
    if (!path.extname(promptName)) {
      promptName += '.md';
    }
    return promptName;
  }
}
