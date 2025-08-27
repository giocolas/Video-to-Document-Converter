import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SRTVariables } from '../srt.validation';
import { IndexFileOutputDto } from '../dto/index-file.dto';
import * as fs from 'fs/promises';
import * as path from 'path';

const srtTimeToUrlTime = (srtTime: string): string => {
  const match = srtTime.match(/^(\d{2}):(\d{2}):(\d{2}),/);
  if (!match) return '00:00:00';
  const [, h, m, s] = match;
  return `${h}:${m}:${s}`;
};

const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

@Injectable()
export class OutService {
  constructor(private readonly configService: ConfigService<SRTVariables>) {}

  async write(filePath: string, content: IndexFileOutputDto) {
    const normalizedFilePath = this.normalizeFilePath(filePath);
    const basePath = path.join(
      this.configService.get<string>('SRT_BASE_PATH')!,
      normalizedFilePath,
    );

    // Ensure the directory exists by deleting it if it exists and creating it again
    try {
      const dirExists = await fs.stat(basePath).catch(() => false);
      if (dirExists) {
        await fs.rm(basePath, { recursive: true, force: true });
      }

      // Create the directory (and any parent directories)
      await fs.mkdir(basePath, { recursive: true });

      // Write the content to the file
      await fs.writeFile(
        `${basePath}/output.json`,
        JSON.stringify(content, null, 2),
        'utf-8',
      );

      await fs.writeFile(
        `${basePath}/output.md`,
        this.toMarkdown(content),
        'utf-8',
      );

      //   return { success: true, path: `${basePath}.json` };
    } catch (error) {
      // console.error('Error writing output file:', error);
      throw new Error(`Failed to write output file: ${error}`);
    }
  }

  private normalizeFilePath(filePath: string): string {
    // Remove any leading/trailing slashes
    filePath = filePath.replace(/^\/+|\/+$/g, '');
    // Remove .srt extension if present
    filePath = filePath.replace(/\.srt$/i, '');
    return filePath;
  }

  private toMarkdown(data: IndexFileOutputDto): string {
    let md = '';

    // Title and subtitle
    md += `# ${data.title}\n\n`;
    md += `### ${data.subtitle}\n\n`;

    // Abstract
    md += `${data.abstract}\n\n`;

    if (data.keywords) {
      md += `**Keywords:** ${data.keywords.join(', ')}\n\n`;
    }

    // Table of contents
    md += '---\n\n';
    md += `## Table of Contents\n\n`;
    data.contents.forEach((item) => {
      const slug = slugify(item.title);
      md += `- [${item.title}](#${slug})\n`;
    });
    md += '\n';

    // Chapters
    md += `---\n\n`;
    data.contents.forEach((item) => {
      //   const slug = slugify(item.title);
      const videoTime = srtTimeToUrlTime(item.time);
      const videoUrl = `https://example.com/video?t=${videoTime}`;

      md += `## ${item.title}\n\n`;
      md += `[▶ Guarda a partire da ${videoTime}](${videoUrl})\n\n`;
      if (item.keywords) {
        md += `<small>**Keywords:** ${item.keywords.join(', ')}</small>\n\n`;
      }
      md += `${item.content}\n\n`;
      if (item.questions) {
        md += `**Questions:**\n`;
        item.questions.forEach((q) => {
          md += `> ${q.q}\n> ${q.a}\n\n`;
        });
      }
      md += `---\n\n`;
    });

    return md;
  }
}
