import { Test, TestingModule } from '@nestjs/testing';
import { TokenizerService } from './tokenizer.service';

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

  describe('parseTime', () => {
    it('should parse valid SRT time format correctly', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const parseTime = (service as any)['parseTime'].bind(service) as (
        time: string,
      ) => [number, number];

      const result = parseTime('00:00:01,500 --> 00:00:05,000');

      expect(result).toEqual([1500, 5000]);
    });

    it('should parse complex time with hours, minutes, seconds and milliseconds', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const parseTime = (service as any)['parseTime'].bind(service) as (
        time: string,
      ) => [number, number];

      const result = parseTime('01:30:45,250 --> 02:15:30,750');

      // 1 hour + 30 minutes + 45 seconds + 250 ms = 5445250 ms
      // 2 hours + 15 minutes + 30 seconds + 750 ms = 8130750 ms
      expect(result).toEqual([5445250, 8130750]);
    });

    it('should parse zero times correctly', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const parseTime = (service as any)['parseTime'].bind(service) as (
        time: string,
      ) => [number, number];

      const result = parseTime('00:00:00,000 --> 00:00:00,100');

      expect(result).toEqual([0, 100]);
    });

    it('should parse single digit milliseconds correctly', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const parseTime = (service as any)['parseTime'].bind(service) as (
        time: string,
      ) => [number, number];

      const result = parseTime('00:00:01,5 --> 00:00:02,7');

      expect(result).toEqual([1005, 2007]);
    });

    it('should return [0, 0] for invalid time format', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const parseTime = (service as any)['parseTime'].bind(service) as (
        time: string,
      ) => [number, number];

      const result = parseTime('invalid time format');

      expect(result).toEqual([0, 0]);
    });

    it('should return [0, 0] for empty time string', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const parseTime = (service as any)['parseTime'].bind(service) as (
        time: string,
      ) => [number, number];

      const result = parseTime('');

      expect(result).toEqual([0, 0]);
    });

    it('should return [0, 0] for malformed time parts', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const parseTime = (service as any)['parseTime'].bind(service) as (
        time: string,
      ) => [number, number];

      const result = parseTime('00:00 --> 00:00');

      expect(result).toEqual([0, 0]);
    });

    it('should return [0, 0] for missing arrow separator', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
      const parseTime = (service as any)['parseTime'].bind(service) as (
        time: string,
      ) => [number, number];

      const result = parseTime('00:00:01,500 00:00:05,000');

      expect(result).toEqual([0, 0]);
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
      expect(result[0]).toEqual([
        '1',
        '00:00:01,000 --> 00:00:03,000',
        'Hello world',
      ]);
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
      expect(result[0]).toEqual([
        '1',
        '00:00:01,000 --> 00:00:04,000',
        'First subtitle Second subtitle',
      ]);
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
      expect(result[0]).toEqual([
        '1',
        '00:00:01,000 --> 00:00:02,000',
        'First subtitle',
      ]);
      expect(result[1]).toEqual([
        '2',
        '00:00:03,000 --> 00:00:04,000',
        'Second subtitle',
      ]);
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
Third

4
00:00:06,500 --> 00:00:07,500
Fourth`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(2);
      // First two should be merged
      expect(result[0]).toEqual([
        '1',
        '00:00:01,000 --> 00:00:03,500',
        'First Second',
      ]);
      // Last two should be merged
      expect(result[1]).toEqual([
        '3',
        '00:00:05,000 --> 00:00:07,500',
        'Third Fourth',
      ]);
    });

    it('should handle Windows line endings (CRLF)', () => {
      const srt = `1\r\n00:00:01,000 --> 00:00:02,000\r\nHello\r\n\r\n2\r\n00:00:03,000 --> 00:00:04,000\r\nWorld`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual([
        '1',
        '00:00:01,000 --> 00:00:02,000',
        'Hello',
      ]);
      expect(result[1]).toEqual([
        '2',
        '00:00:03,000 --> 00:00:04,000',
        'World',
      ]);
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
      expect(result[0]).toEqual([
        '1',
        '00:00:01,000 --> 00:00:02,000',
        'First',
      ]);
      expect(result[1]).toEqual([
        '2',
        '00:00:03,000 --> 00:00:04,000',
        'Second',
      ]);
    });

    it('should handle consecutive merges', () => {
      const srt = `1
00:00:01,000 --> 00:00:02,000
First

2
00:00:02,200 --> 00:00:03,000
Second

3
00:00:03,500 --> 00:00:04,000
Third`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual([
        '1',
        '00:00:01,000 --> 00:00:04,000',
        'First Second Third',
      ]);
    });

    it('should handle malformed SRT entry without time', () => {
      const srt = `1

Hello world without time

2
00:00:01,000 --> 00:00:02,000
Valid entry`;

      const result = service.tokenize(srt);

      // The parser splits this into 3 parts due to the empty lines
      expect(result).toHaveLength(3);
      expect(result[0]).toEqual(['1']);
      expect(result[1]).toEqual(['Hello world without time']);
      expect(result[2]).toEqual([
        '2',
        '00:00:01,000 --> 00:00:02,000',
        'Valid entry',
      ]);
    });

    it('should handle SRT entry with missing time line', () => {
      const srt = `1
Text without timing

2
00:00:01,000 --> 00:00:02,000
Valid entry`;

      const result = service.tokenize(srt);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(['1', 'Text without timing']);
      expect(result[1]).toEqual([
        '2',
        '00:00:01,000 --> 00:00:02,000',
        'Valid entry',
      ]);
    });

    it('should handle SRT with only empty or whitespace entries (covers else branch)', () => {
      // This will pass the initial empty check but get filtered out
      const srt = `


`;

      const result = service.tokenize(srt);

      expect(result).toEqual([]);
    });

    it('should handle SRT with only newlines and spaces', () => {
      // This creates parts that get completely filtered out
      const srt = `   


         


   `;

      const result = service.tokenize(srt);

      expect(result).toEqual([]);
    });

    it('should handle SRT that gets completely filtered out (covers else branch)', () => {
      // This should create parts that get filtered out by: part.length > 0 && part[0].trim() !== ''
      // Using tabs and spaces only for the first line
      const srt = `	
   
text`;

      const result = service.tokenize(srt);

      expect(result).toEqual([]);
    });
  });

  describe('asText', () => {
    it('should convert entries array to plain text', () => {
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', 'First subtitle'],
        ['2', '00:00:05,000 --> 00:00:08,000', 'Second subtitle'],
      ];

      const result = service.asText(entries);

      const expected = `First subtitle
Second subtitle`;

      expect(result).toBe(expected);
    });

    it('should handle single entry', () => {
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', 'Single subtitle'],
      ];

      const result = service.asText(entries);

      expect(result).toBe('Single subtitle');
    });

    it('should handle empty entries array', () => {
      const entries: Array<[string, string, string]> = [];

      const result = service.asText(entries);

      expect(result).toBe('');
    });

    it('should handle entries with empty text', () => {
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', ''],
        ['2', '00:00:05,000 --> 00:00:08,000', 'Normal text'],
      ];

      const result = service.asText(entries);

      const expected = `
Normal text`;

      expect(result).toBe(expected);
    });

    it('should handle entries with multiline text', () => {
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', 'Line one\nLine two'],
        ['2', '00:00:05,000 --> 00:00:08,000', 'Single line'],
      ];

      const result = service.asText(entries);

      const expected = `Line one
Line two
Single line`;

      expect(result).toBe(expected);
    });

    it('should respect limit parameter', () => {
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', 'First'],
        ['2', '00:00:05,000 --> 00:00:08,000', 'Second'],
        ['3', '00:00:10,000 --> 00:00:12,000', 'Third'],
      ];

      const result = service.asText(entries, 2);

      const expected = `First
Second`;

      expect(result).toBe(expected);
    });

    it('should use default limit when not provided', () => {
      const manyEntries: Array<[string, string, string]> = [];
      for (let i = 1; i <= 100005; i++) {
        manyEntries.push([
          i.toString(),
          '00:00:00,000 --> 00:00:01,000',
          `Entry ${i}`,
        ]);
      }

      const result = service.asText(manyEntries);

      // Should only include first 100000 entries due to default limit
      expect(result.split('\n')).toHaveLength(100000);
      expect(result).toContain('Entry 1');
      expect(result).toContain('Entry 100000');
      expect(result).not.toContain('Entry 100001');
    });

    it('should handle limit larger than entries length', () => {
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', 'First'],
        ['2', '00:00:05,000 --> 00:00:08,000', 'Second'],
      ];

      const result = service.asText(entries, 10);

      const expected = `First
Second`;

      expect(result).toBe(expected);
    });

    it('should handle zero limit', () => {
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', 'First'],
        ['2', '00:00:05,000 --> 00:00:08,000', 'Second'],
      ];

      const result = service.asText(entries, 0);

      expect(result).toBe('');
    });
  });

  describe('toString', () => {
    it('should convert entries array to SRT string format', () => {
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', 'First subtitle'],
        ['2', '00:00:05,000 --> 00:00:08,000', 'Second subtitle'],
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
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', 'Single subtitle'],
      ];

      const result = service.toString(entries);

      const expected = `1
00:00:01,000 --> 00:00:03,000
Single subtitle`;

      expect(result).toBe(expected);
    });

    it('should handle empty entries array', () => {
      const entries: Array<[string, string, string]> = [];

      const result = service.toString(entries);

      expect(result).toBe('');
    });

    it('should handle entries with empty text', () => {
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', ''],
        ['2', '00:00:05,000 --> 00:00:08,000', 'Normal text'],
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
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', 'Line one\nLine two'],
        ['2', '00:00:05,000 --> 00:00:08,000', 'Single line'],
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
      const entries: Array<[string, string, string]> = [
        ['1', '00:00:01,000 --> 00:00:03,000', 'Text with àèìòù and émojis 🎬'],
        ['2', '00:00:05,000 --> 00:00:08,000', 'More special chars: @#$%^&*()'],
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
});
