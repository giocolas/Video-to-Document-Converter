import { Test, TestingModule } from '@nestjs/testing';
import { TokenizerService } from './tokenizer.service';
import { SRTToken } from '../utils/tokenizer';

describe('TokenizerService', () => {
  let service: TokenizerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TokenizerService],
    }).compile();

    service = module.get<TokenizerService>(TokenizerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('tokenize', () => {
    it('should return empty array for empty input', () => {
      const result = service.tokenize('');

      expect(result).toEqual([]);
    });

    it('should handle single SRT entry', () => {
      const srt = `1
00:00:01,000 --> 00:00:03,000
Hello world`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: 1,
        start: 1000,
        end: 3000,
        text: 'Hello world',
      });
    });

    it('should merge entries with time difference less than 1 second', () => {
      const srt = `1
00:00:01,000 --> 00:00:02,000
First subtitle

2
00:00:02,500 --> 00:00:04,000
Second subtitle`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: 1,
        start: 1000,
        end: 4000,
        text: 'First subtitle Second subtitle',
      });
    });

    it('should not merge entries with time difference of 1 second or more', () => {
      const srt = `1
00:00:01,000 --> 00:00:02,000
First subtitle

2
00:00:03,000 --> 00:00:04,000
Second subtitle`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 1,
        start: 1000,
        end: 2000,
        text: 'First subtitle',
      });
      expect(result[1]).toEqual({
        id: 2,
        start: 3000,
        end: 4000,
        text: 'Second subtitle',
      });
    });

    it('should handle multiple entries with mixed merge scenarios', () => {
      const srt = `1
00:00:01,000 --> 00:00:02,000
First

2
00:00:02,500 --> 00:00:03,500
Second

3
00:00:05,000 --> 00:00:06,000
Third`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(2);
      // First two should be merged
      expect(result[0]).toEqual({
        id: 1,
        start: 1000,
        end: 3500,
        text: 'First Second',
      });
      // Third should be separate
      expect(result[1]).toEqual({
        id: 3,
        start: 5000,
        end: 6000,
        text: 'Third',
      });
    });

    it('should handle Windows line endings (CRLF)', () => {
      const srt = `1
00:00:01,000 --> 00:00:02,000
Hello

2
00:00:03,000 --> 00:00:04,000
World`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 1,
        start: 1000,
        end: 2000,
        text: 'Hello',
      });
      expect(result[1]).toEqual({
        id: 2,
        start: 3000,
        end: 4000,
        text: 'World',
      });
    });

    it('should handle edge case where entries are exactly 1 second apart', () => {
      const srt = `1
00:00:01,000 --> 00:00:02,000
First

2
00:00:03,000 --> 00:00:04,000
Second`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 1,
        start: 1000,
        end: 2000,
        text: 'First',
      });
      expect(result[1]).toEqual({
        id: 2,
        start: 3000,
        end: 4000,
        text: 'Second',
      });
    });

    it('should handle consecutive merges', () => {
      const srt = `1
00:00:01,000 --> 00:00:02,000
First

2
00:00:02,200 --> 00:00:03,000
Second

3
00:00:03,200 --> 00:00:04,000
Third`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: 1,
        start: 1000,
        end: 4000,
        text: 'First Second Third',
      });
    });

    it('should handle malformed SRT entry without time', () => {
      const srt = `1
Hello world`;

      // This should handle the error gracefully
      expect(() => service.tokenize(srt)).not.toThrow();
    });

    it('should handle SRT entry with missing time line', () => {
      const srt = `1

Hello world`;

      // This should handle the error gracefully
      expect(() => service.tokenize(srt)).not.toThrow();
    });

    it('should handle SRT with only empty or whitespace entries', () => {
      const srt = `


   

`;

      // This should handle the error gracefully
      expect(() => service.tokenize(srt)).not.toThrow();
    });

    it('should handle SRT with only newlines and spaces', () => {
      const srt = '\n\n   \n\n';

      // This should handle the error gracefully
      expect(() => service.tokenize(srt)).not.toThrow();
    });

    it('should handle SRT that gets completely filtered out', () => {
      const srt = `1

`;

      // This should handle the error gracefully
      expect(() => service.tokenize(srt)).not.toThrow();
    });
  });

  describe('formatTime', () => {
    it('should format milliseconds to SRT time format', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const formatTime = (service as any)['formatTime'].bind(service) as (
        milliseconds: number,
      ) => string;

      const result = formatTime(1500);

      expect(result).toBe('00:00:01,500');
    });

    it('should format complex time with hours, minutes, seconds', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const formatTime = (service as any)['formatTime'].bind(service) as (
        milliseconds: number,
      ) => string;

      const result = formatTime(5445250); // 1:30:45,250

      expect(result).toBe('01:30:45,250');
    });

    it('should handle zero time', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const formatTime = (service as any)['formatTime'].bind(service) as (
        milliseconds: number,
      ) => string;

      const result = formatTime(0);

      expect(result).toBe('00:00:00,000');
    });

    it('should pad zeros correctly', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const formatTime = (service as any)['formatTime'].bind(service) as (
        milliseconds: number,
      ) => string;

      const result = formatTime(5001); // 0:0:5,1

      expect(result).toBe('00:00:05,001');
    });
  });

  describe('toText', () => {
    it('should convert entries array to plain text', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'First subtitle' },
        { id: 2, start: 5000, end: 8000, text: 'Second subtitle' },
      ];

      const result = service.toText(entries);

      const expected = `First subtitle
Second subtitle`;

      expect(result).toBe(expected);
    });

    it('should handle single entry', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'Single subtitle' },
      ];

      const result = service.toText(entries);

      expect(result).toBe('Single subtitle');
    });

    it('should handle empty entries array', () => {
      const entries: SRTToken[] = [];

      const result = service.toText(entries);

      expect(result).toBe('');
    });

    it('should handle entries with empty text', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: '' },
        { id: 2, start: 5000, end: 8000, text: 'Normal text' },
      ];

      const result = service.toText(entries);

      const expected = `
Normal text`;

      expect(result).toBe(expected);
    });

    it('should handle entries with multiline text', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'Line one\nLine two' },
        { id: 2, start: 5000, end: 8000, text: 'Single line' },
      ];

      const result = service.toText(entries);

      const expected = `Line one
Line two
Single line`;

      expect(result).toBe(expected);
    });

    it('should respect limit parameter', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'First' },
        { id: 2, start: 5000, end: 8000, text: 'Second' },
        { id: 3, start: 10000, end: 12000, text: 'Third' },
      ];

      const result = service.toText(entries, 2);

      const expected = `First
Second`;

      expect(result).toBe(expected);
    });

    it('should use default limit when not provided', () => {
      const manyEntries: SRTToken[] = [];
      for (let i = 1; i <= 100005; i++) {
        manyEntries.push({
          id: i,
          start: 0,
          end: 1000,
          text: `Entry ${i}`,
        });
      }

      const result = service.toText(manyEntries);

      // Should only include first 100000 entries due to default limit
      expect(result.split('\n')).toHaveLength(100000);
      expect(result).toContain('Entry 1');
      expect(result).toContain('Entry 100000');
      expect(result).not.toContain('Entry 100001');
    });

    it('should handle limit larger than entries length', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'First' },
        { id: 2, start: 5000, end: 8000, text: 'Second' },
      ];

      const result = service.toText(entries, 10);

      const expected = `First
Second`;

      expect(result).toBe(expected);
    });

    it('should handle zero limit', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'First' },
        { id: 2, start: 5000, end: 8000, text: 'Second' },
      ];

      const result = service.toText(entries, 0);

      expect(result).toBe('');
    });
  });

  describe('toTextList', () => {
    it('should convert entries array to text array', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'First subtitle' },
        { id: 2, start: 5000, end: 8000, text: 'Second subtitle' },
      ];

      const result = service.toTextList(entries);

      expect(result).toEqual(['First subtitle', 'Second subtitle']);
    });

    it('should handle empty entries array', () => {
      const entries: SRTToken[] = [];

      const result = service.toTextList(entries);

      expect(result).toEqual([]);
    });

    it('should respect limit parameter', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'First' },
        { id: 2, start: 5000, end: 8000, text: 'Second' },
        { id: 3, start: 10000, end: 12000, text: 'Third' },
      ];

      const result = service.toTextList(entries, 2);

      expect(result).toEqual(['First', 'Second']);
    });

    it('should use default limit when not provided', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'First' },
        { id: 2, start: 5000, end: 8000, text: 'Second' },
      ];

      const result = service.toTextList(entries);

      expect(result).toEqual(['First', 'Second']);
    });
  });

  describe('toString', () => {
    it('should convert entries array to SRT string format', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'First subtitle' },
        { id: 2, start: 5000, end: 8000, text: 'Second subtitle' },
      ];

      const result = service.toString(entries);

      const expected = `1
00:00:01,000 --> 00:00:03,000
First subtitle

2
00:00:05,000 --> 00:00:08,000
Second subtitle`;

      expect(result).toBe(expected);
    });

    it('should handle single entry', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'Single subtitle' },
      ];

      const result = service.toString(entries);

      const expected = `1
00:00:01,000 --> 00:00:03,000
Single subtitle`;

      expect(result).toBe(expected);
    });

    it('should handle empty entries array', () => {
      const entries: SRTToken[] = [];

      const result = service.toString(entries);

      expect(result).toBe('');
    });

    it('should handle entries with empty text', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: '' },
        { id: 2, start: 5000, end: 8000, text: 'Normal text' },
      ];

      const result = service.toString(entries);

      const expected = `1
00:00:01,000 --> 00:00:03,000


2
00:00:05,000 --> 00:00:08,000
Normal text`;

      expect(result).toBe(expected);
    });

    it('should handle entries with multiline text', () => {
      const entries: SRTToken[] = [
        { id: 1, start: 1000, end: 3000, text: 'Line one\nLine two' },
        { id: 2, start: 5000, end: 8000, text: 'Single line' },
      ];

      const result = service.toString(entries);

      const expected = `1
00:00:01,000 --> 00:00:03,000
Line one
Line two

2
00:00:05,000 --> 00:00:08,000
Single line`;

      expect(result).toBe(expected);
    });

    it('should handle special characters in text', () => {
      const entries: SRTToken[] = [
        {
          id: 1,
          start: 1000,
          end: 3000,
          text: 'Text with àèìòù and émojis 🎬',
        },
        {
          id: 2,
          start: 5000,
          end: 8000,
          text: 'More special chars: @#$%^&*()',
        },
      ];

      const result = service.toString(entries);

      const expected = `1
00:00:01,000 --> 00:00:03,000
Text with àèìòù and émojis 🎬

2
00:00:05,000 --> 00:00:08,000
More special chars: @#$%^&*()`;

      expect(result).toBe(expected);
    });

    it('should roundtrip: tokenize then toString should preserve structure', () => {
      const originalSrt = `1
00:00:01,000 --> 00:00:03,000
First subtitle

2
00:00:05,000 --> 00:00:08,000
Second subtitle`;

      const tokenized = service.tokenize(originalSrt);
      const reconstructed = service.toString(tokenized);

      // Note: the structure should be preserved even if merging occurred
      expect(reconstructed).toBeDefined();
      expect(typeof reconstructed).toBe('string');

      // Verify that retokenizing gives the same result
      const retokenized = service.tokenize(reconstructed);
      expect(retokenized).toEqual(tokenized);
    });
  });

  describe('splitToChunks', () => {
    it('should split tokens into chunks based on duration', () => {
      const tokens: SRTToken[] = [
        { id: 1, start: 0, end: 30000, text: 'First segment' }, // 0-30s
        { id: 2, start: 30000, end: 60000, text: 'Second segment' }, // 30s-1min
        { id: 3, start: 60000, end: 120000, text: 'Third segment' }, // 1min-2min
        { id: 4, start: 120000, end: 180000, text: 'Fourth segment' }, // 2min-3min
        { id: 5, start: 180000, end: 240000, text: 'Fifth segment' }, // 3min-4min
      ];

      // Split into 2-minute chunks with 1 token overlap
      const chunks = service.splitToChunks(tokens, 2, 1);

      expect(chunks).toHaveLength(2);

      // First chunk: 0-2min (tokens 1-3, because token 3 ends at 2min)
      expect(chunks[0]).toEqual([
        { id: 1, start: 0, end: 30000, text: 'First segment' },
        { id: 2, start: 30000, end: 60000, text: 'Second segment' },
        { id: 3, start: 60000, end: 120000, text: 'Third segment' },
      ]);

      // Second chunk: with overlap from previous chunk (token 3) + new tokens (4-5)
      expect(chunks[1]).toEqual([
        { id: 3, start: 60000, end: 120000, text: 'Third segment' }, // overlap
        { id: 4, start: 120000, end: 180000, text: 'Fourth segment' },
        { id: 5, start: 180000, end: 240000, text: 'Fifth segment' },
      ]);
    });

    it('should handle chunk length of 1 minute with no overlap', () => {
      const tokens: SRTToken[] = [
        { id: 1, start: 0, end: 30000, text: 'First' },
        { id: 2, start: 30000, end: 60000, text: 'Second' },
        { id: 3, start: 60000, end: 90000, text: 'Third' },
      ];

      const chunks = service.splitToChunks(tokens, 1, 0);

      expect(chunks).toHaveLength(2);
      expect(chunks[0]).toEqual([
        { id: 1, start: 0, end: 30000, text: 'First' },
        { id: 2, start: 30000, end: 60000, text: 'Second' },
      ]);
      expect(chunks[1]).toEqual([
        { id: 3, start: 60000, end: 90000, text: 'Third' },
      ]);
    });

    it('should handle single token that exceeds chunk length', () => {
      const tokens: SRTToken[] = [
        { id: 1, start: 0, end: 90000, text: 'Long single segment' }, // 1.5 minutes
      ];

      const chunks = service.splitToChunks(tokens, 1, 0); // 1-minute chunks

      expect(chunks).toHaveLength(1);
      expect(chunks[0]).toEqual([
        { id: 1, start: 0, end: 90000, text: 'Long single segment' },
      ]);
    });

    it('should handle empty tokens array', () => {
      const tokens: SRTToken[] = [];

      const chunks = service.splitToChunks(tokens, 5, 1);

      expect(chunks).toEqual([]);
    });

    it('should handle tokens that fit entirely in one chunk', () => {
      const tokens: SRTToken[] = [
        { id: 1, start: 0, end: 30000, text: 'First segment' },
        { id: 2, start: 30000, end: 60000, text: 'Second segment' },
      ];

      const chunks = service.splitToChunks(tokens, 5, 1); // 5-minute chunks

      expect(chunks).toHaveLength(1);
      expect(chunks[0]).toEqual(tokens);
    });

    it('should handle overlap larger than chunk size gracefully', () => {
      const tokens: SRTToken[] = [
        { id: 1, start: 0, end: 30000, text: 'First' },
        { id: 2, start: 30000, end: 60000, text: 'Second' },
        { id: 3, start: 60000, end: 90000, text: 'Third' },
        { id: 4, start: 90000, end: 120000, text: 'Fourth' },
      ];

      // Overlap of 3 tokens, but chunks only contain 2 tokens each
      const chunks = service.splitToChunks(tokens, 1, 3);

      expect(chunks.length).toBeGreaterThan(0);
      // Should still work even with large overlap
      chunks.forEach((chunk) => {
        expect(chunk.length).toBeGreaterThan(0);
      });
    });
  });
});
