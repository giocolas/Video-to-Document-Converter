import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SRTVariables } from '../srt.validation';
import * as fs from 'fs/promises';
import * as path from 'path';
import { TokenizerService } from '../services/tokenizer.service';
import { PromptsService } from '../services/prompts.service';
import { OutService } from '../services/out.service';
import { mergeIndexParts, IndexPart } from '../utils/merge-index-parts';
import { ProcessSrtDto } from '../dto/process-srt.dto';
import { ProcessFileDto } from '../dto/process-file.dto';
import { SrtOutputDto } from '../dto/srt-output.dto';
import { ms2pit } from '../utils/time';

@Injectable()
export class SRTService {
  constructor(
    private readonly configService: ConfigService<SRTVariables>,
    private readonly tokenizerService: TokenizerService,
    private readonly promptsService: PromptsService,
    private readonly outService: OutService,
  ) {}

  get = async (filePath: string) => {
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
  };

  normalizeFilePath = (filePath: string): string => {
    // Remove any leading/trailing slashes
    filePath = filePath.replace(/^\/+|\/+$/g, '');

    // If the name doesn't have an extension, add .srt
    if (!path.extname(filePath)) {
      filePath += '.srt';
    }

    return filePath;
  };

  processFile = async (input: ProcessFileDto): Promise<SrtOutputDto> => {
    const content = await this.get(input.fileName);
    const result = await this.processSrt({
      srt: content,
      vocabulary: input.vocabulary,
    });

    await this.outService.write(input.fileName, result);
    return result;
  };

  processSrt = async (input: ProcessSrtDto): Promise<SrtOutputDto> => {
    const { srt, vocabulary } = input;

    const tokens = this.tokenizerService
      .tokenize(srt)
      .map((token, id) => ({ ...token, id: id + 1 }));
    const tokenizedSrt = this.tokenizerService.toString(tokens);

    const lang = await this.promptsService.asJson<{ id: string; name: string }>(
      '@detect-lang',
      {
        text: this.tokenizerService.toText(tokens, 2),
      },
    );

    // Extract index parts from the SRT content
    let rawIndexParts: {
      items: IndexPart[];
    } = { items: [] };

    // Split the main file in chunks if it's too long or
    // one shot execution if file is small enough
    if (tokens.length > 150) {
      const chunks = this.tokenizerService.splitToChunks(tokens, 25, 10);
      const indexParts: IndexPart[][] = [];
      for (const chunk of chunks) {
        const chunkSrt = this.tokenizerService.toString(chunk);
        const rawIndexParts = await this.promptsService.asJson<{
          items: IndexPart[];
        }>('@parts-chunked', { srt: chunkSrt });
        indexParts.push(rawIndexParts.items);
      }

      // Merge the parts documents to a single document and avoid duplicates
      rawIndexParts = await this.promptsService.asJson<{
        items: IndexPart[];
      }>('@parts-chunked-merge', {
        data: JSON.stringify(indexParts),
      });
    } else {
      rawIndexParts = await this.promptsService.asJson<{
        items: IndexPart[];
      }>('@parts-oneshot', { srt: tokenizedSrt });
    }

    const mergedIndexParts = mergeIndexParts(tokens, rawIndexParts);

    // Refine parts
    // Can this go in parallel or is it overwhelming the LLM?
    for (const part of mergedIndexParts) {
      const refined = await this.promptsService.asJson<{
        title: string;
        content: string;
        keywords: string[];
        questions: { q: string; a: string }[];
      }>('@part-refine', {
        part,
        lang,
        vocabulary: vocabulary,
      });

      // Apply back to the current part:
      part.title = refined.title;
      part.content = refined.content;
      part.keywords = refined.keywords;
      part.questions = refined.questions;
    }

    // Produce meeting title & abstract
    const head = await this.promptsService.asJson<{
      title: string;
      subtitle: string;
      abstract: string;
      keywords: string[];
    }>('@meeting-title', {
      lang,
      content: mergedIndexParts.map((part) => part.content).join('\n\n'),
      vocabulary: vocabulary,
    });

    // Build the final document structure
    const out: SrtOutputDto = {
      lang,
      ...head,
      contents: mergedIndexParts.map((part) => ({
        time: ms2pit([part.start_at, part.end_at]),
        title: part.title!,
        content: part.content!,
        keywords: part.keywords!,
        questions: part.questions!,
      })),
    };

    return out;
  };
}
