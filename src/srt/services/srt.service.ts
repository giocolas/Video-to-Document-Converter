import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SRTVariables } from '../srt.validation';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class SRTService {
  constructor(private readonly configService: ConfigService<SRTVariables>) {}

  async get(filePath: string) {
    const normalizedFilePath = this.normalizeFilePath(filePath);

    // Get the base path from config
    const basePath = this.configService.get<string>('SRT_BASE_PATH')!;

    // Construct the full path
    const fullPath = path.join(basePath, normalizedFilePath);

    try {
      // Read the file
      const content = await fs.readFile(fullPath, 'utf-8');

      return content.trim();
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error(`SRT file not found: ${normalizedFilePath}`);
      }
      throw error;
    }
  }

  private normalizeFilePath(filePath: string): string {
    // Remove any leading/trailing slashes
    filePath = filePath.replace(/^\/+|\/+$/g, '');

    // If the name doesn't have an extension, add .srt
    if (!path.extname(filePath)) {
      filePath += '.srt';
    }

    return filePath;
  }
}
