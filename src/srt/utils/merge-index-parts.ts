export type Token = {
  id: number;
  start: number;
  end: number;
  text: string;
};

export type IndexPart = {
  start_at: number;
  end_at: number;
  tokens?: Token[];
  raw_content?: string;
  title?: string;
  content?: string;
  keywords?: string[];
  questions?: { q: string; a: string }[];
};

export type Input = {
  items: {
    start_at: number;
    end_at: number;
  }[];
};

export const mergeIndexParts = (tokens: Token[], input: Input): IndexPart[] =>
  input.items.map((item) => {
    const matchedTokens = tokens.filter(
      (token) => token.id >= item.start_at && token.id <= item.end_at,
    );

    const raw_content = matchedTokens.map((t) => t.text).join(' ');

    const start_at = matchedTokens.length > 0 ? matchedTokens[0].start : 0;
    const end_at =
      matchedTokens.length > 0
        ? matchedTokens[matchedTokens.length - 1].end
        : 0;

    return {
      ...item,
      start_at,
      end_at,
      tokens: matchedTokens,
      raw_content,
    };
  });
