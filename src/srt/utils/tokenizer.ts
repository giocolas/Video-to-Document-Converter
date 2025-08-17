import { pit2ms, ms2pit } from './time';

export interface SRTToken {
  id: number;
  start: number;
  end: number;
  text: string;
}

export const tokenize = (srt: string): SRTToken[] => {
  if (!srt || srt.trim() === '') {
    return [];
  }

  const tokens = srt.split('\n\n');
  return tokens
    .map((token) => {
      const lines = token.trim().split('\n');

      // Skip if token is empty or doesn't have at least 3 lines (id, time, text)
      if (lines.length < 3 || !lines[0] || !lines[1] || !lines[2]) {
        return null;
      }

      const [id, pit, ...textLines] = lines;
      const text = textLines.join('\n');

      // Validate that we have valid time format
      if (!pit.includes(' --> ')) {
        return null;
      }

      const [start, end] = pit2ms(pit);

      // Skip if we couldn't parse the time
      if (start === 0 && end === 0 && pit !== '00:00:00,000 --> 00:00:00,000') {
        return null;
      }

      const parsedId = parseInt(id);
      if (isNaN(parsedId)) {
        return null;
      }

      return {
        id: parsedId,
        start,
        end,
        text,
      };
    })
    .filter((token): token is SRTToken => token !== null);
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
