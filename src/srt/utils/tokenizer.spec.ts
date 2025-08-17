import { tokenize, stringify, getContent, SRTToken } from './tokenizer';

const MOCK_SRT_1 = `1
00:00:00,280 --> 00:00:04,374
Allora lo scopo del meeting e lo scopo di questo

2
00:00:04,459 --> 00:00:09,321
video è vedere il processo di creazione di un'azienda nel

3
00:00:09,407 --> 00:00:14,525
portale digitale e di validazione e tutto inizia nel portale

4
00:00:14,610 --> 00:00:20,411
nell'appteamsystemdigital.com a cui vado a fare l'accesso con le mie`;

const TOKENIZED_SRT_1: SRTToken[] = [
  {
    id: 1,
    start: 280,
    end: 4374,
    text: 'Allora lo scopo del meeting e lo scopo di questo',
  },
  {
    id: 2,
    start: 4459,
    end: 9321,
    text: "video è vedere il processo di creazione di un'azienda nel",
  },
  {
    id: 3,
    start: 9407,
    end: 14525,
    text: 'portale digitale e di validazione e tutto inizia nel portale',
  },
  {
    id: 4,
    start: 14610,
    end: 20411,
    text: "nell'appteamsystemdigital.com a cui vado a fare l'accesso con le mie",
  },
];

const MOCK_SRT_2 = `1
00:00:00,000 --> 00:00:00,010
foo

2
00:00:00,010 --> 00:00:00,020
bar.

2
00:00:00,010 --> 00:00:00,020
it gets the content.And some.
`;

const CONTENT_SRT_2 = 'foo bar. it gets the content. And some.';

describe('SRT Tokenizer', () => {
  it('should tokenize the SRT', () => {
    expect(tokenize(MOCK_SRT_1)).toEqual(TOKENIZED_SRT_1);
  });

  it('should strigify a tokenized SRT', () => {
    expect(stringify(TOKENIZED_SRT_1)).toEqual(MOCK_SRT_1);
  });

  it('should get the content of a tokenized SRT', () => {
    expect(getContent(tokenize(MOCK_SRT_2))).toEqual(CONTENT_SRT_2);
  });

  it('should handle SRT with entries that have invalid time format', () => {
    const srt = `1
00:00:01,000 -> 00:00:02,000
Valid entry

2
00:00:02,000 --> 00:00:03,000
Another entry`;

    const result = tokenize(srt);
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('Another entry');
  });

  it('should handle SRT with zero time entry that is not 00:00:00,000 --> 00:00:00,000', () => {
    const srt = `1
00:00:00,000 --> 00:00:00,000
Zero time entry

2
00:00:01,000 --> 00:00:02,000
Normal entry`;

    const result = tokenize(srt);
    expect(result).toHaveLength(2);
    expect(result[0].text).toBe('Zero time entry');
    expect(result[1].text).toBe('Normal entry');
  });

  it('should handle SRT with malformed ID (NaN)', () => {
    const srt = `abc
00:00:01,000 --> 00:00:02,000
Invalid ID entry

2
00:00:02,000 --> 00:00:03,000
Valid entry`;

    const result = tokenize(srt);
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('Valid entry');
  });

  it('should handle empty SRT content', () => {
    expect(tokenize('')).toEqual([]);
    expect(tokenize('   ')).toEqual([]);
  });

  it('should handle SRT with entries that have missing lines', () => {
    const srt = `1
00:00:01,000 --> 00:00:02,000

2
00:00:02,000 --> 00:00:03,000
Valid entry`;

    const result = tokenize(srt);
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('Valid entry');
  });

  it('should handle multiline text correctly', () => {
    const srt = `1
00:00:01,000 --> 00:00:02,000
Line one
Line two
Line three`;

    const result = tokenize(srt);
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('Line one\nLine two\nLine three');
  });

  it('should handle SRT with malformed time that results in [0,0] but is not 00:00:00,000 --> 00:00:00,000', () => {
    const srt = `1
malformed:time --> invalid:format
Should be filtered out

2
00:00:01,000 --> 00:00:02,000
Valid entry`;

    const result = tokenize(srt);
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('Valid entry');
  });
});
