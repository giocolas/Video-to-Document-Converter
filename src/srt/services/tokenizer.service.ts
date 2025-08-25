import { Injectable } from '@nestjs/common';
import { tokenize, stringify, SRTToken } from '../utils/tokenizer';
import { clusterByTime } from '../utils/clustering';
import { ms2date } from '../utils/time';

@Injectable()
export class TokenizerService {
  tokenize(srt: string): SRTToken[] {
    const parts = tokenize(srt.replace(/\r\n/g, '\n'));
    return clusterByTime(parts, 1000);
  }

  toString(entries: SRTToken[]): string {
    return stringify(entries);
  }

  toTextList(entries: SRTToken[], limit: number = 100000): string[] {
    return entries.slice(0, limit).map((entry) => {
      return entry.text;
    });
  }

  toText(entries: SRTToken[], limit: number = 100000): string {
    return this.toTextList(entries, limit).join('\n');
  }

  splitToChunks(
    tokens: SRTToken[],
    chunkLength: number,
    overlap: number,
  ): SRTToken[][] {
    const chunks: SRTToken[][] = [];
    const chunkLengthMs = chunkLength * 60 * 1000;

    let i = 0;
    while (i < tokens.length) {
      const chunkStartIndex = i;
      const chunkStartTime = tokens[i].start;
      let chunkEndIndex = i;

      // Extend chunk until duration exceeds chunkLength
      while (
        chunkEndIndex + 1 < tokens.length &&
        tokens[chunkEndIndex + 1].end - chunkStartTime <= chunkLengthMs
      ) {
        chunkEndIndex++;
      }

      // Get the base chunk
      const chunk = tokens.slice(chunkStartIndex, chunkEndIndex + 1);

      // Add overlap from previous chunk (if this is not the first chunk)
      if (chunks.length > 0 && overlap > 0) {
        const prevChunk = chunks[chunks.length - 1];
        const overlapTokens = prevChunk.slice(-overlap);
        chunks.push([...overlapTokens, ...chunk]);
      } else {
        chunks.push(chunk);
      }

      // Move forward to next chunk start (skip overlap count back to avoid skipping entries)
      i = chunkEndIndex + 1;
    }

    return chunks;
  }

  private formatTime(milliseconds: number): string {
    return ms2date(milliseconds);
  }
}
