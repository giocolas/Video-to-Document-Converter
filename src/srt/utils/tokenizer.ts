import { pit2ms, ms2pit } from './time';

export interface SRTToken {
  id: number;
  start: number;
  end: number;
  text: string;
}

export const tokenize = (srt: string): SRTToken[] => {
  const tokens = srt.split('\n\n');
  return tokens.map((token) => {
    const [id, pit, text] = token.split('\n');
    const [start, end] = pit2ms(pit);
    return {
      id: parseInt(id),
      start,
      end,
      text,
    };
  });
};

export const stringify = (tokens: SRTToken[]): string => {
  return tokens
    .map((token) => {
      return `${token.id}\n${ms2pit([token.start, token.end])}\n${token.text}`;
    })
    .join('\n\n');
};

export const getContent = (tokens: SRTToken[]): string => {
  return tokens
    .map((token) => token.text)
    .join(' ')
    .replace(/\.\s*/g, '. ')
    .trim();
};
