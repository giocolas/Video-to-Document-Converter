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
});
