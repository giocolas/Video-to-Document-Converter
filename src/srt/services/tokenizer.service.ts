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

  private formatTime(milliseconds: number): string {
    return ms2date(milliseconds);
  }
}
