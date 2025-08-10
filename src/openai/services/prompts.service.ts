import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class PromptsService {
  private cache: Map<string, string> = new Map();
  private readonly isDev: boolean;

  constructor(@Inject(ConfigService) private configService: ConfigService) {
    this.isDev = this.configService.get('NODE_ENV') === 'development';
  }

  async get(promptName: string): Promise<string> {
    // Normalize the prompt name
    const normalizedName = this.normalizePromptName(promptName);

    // Check cache first if not in dev mode
    if (!this.isDev && this.cache.has(normalizedName)) {
      return this.cache.get(normalizedName)!;
    }

    // Get the base path from config
    const basePath = this.configService.get<string>('OPENAI_PROMPTS_BASE_PATH');
    if (!basePath) {
      throw new Error('OPENAI_PROMPTS_BASE_PATH is not configured');
    }

    // Construct the full path
    const fullPath = path.join(basePath, normalizedName);

    try {
      // Read the file
      const content = await fs.readFile(fullPath, 'utf-8');

      // Cache the result if not in dev mode
      if (!this.isDev) {
        this.cache.set(normalizedName, content);
      }

      return content;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`Prompt file not found: ${normalizedName}`);
      }
      throw error;
    }
  }

  private normalizePromptName(promptName: string): string {
    // Remove any leading/trailing slashes
    promptName = promptName.replace(/^\/+|\/+$/g, '');

    // If the name doesn't have an extension, add .md
    if (!path.extname(promptName)) {
      promptName += '.md';
    }

    return promptName;
  }
}
