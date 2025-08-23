import { mergeIndexParts, Token, Input } from './merge-index-parts';

describe('mergeIndexParts', () => {
  const mockTokens: Token[] = [
    {
      id: 1,
      start: 0,
      end: 1000,
      text: 'Hello world',
    },
    {
      id: 2,
      start: 1500,
      end: 2500,
      text: 'this is',
    },
    {
      id: 3,
      start: 3000,
      end: 4000,
      text: 'a test',
    },
    {
      id: 4,
      start: 4500,
      end: 5500,
      text: 'message',
    },
    {
      id: 5,
      start: 6000,
      end: 7000,
      text: 'for testing',
    },
  ];

  it('should merge tokens into index parts correctly', () => {
    const input: Input = {
      items: [
        {
          start_at: 1,
          end_at: 2,
        },
        {
          start_at: 3,
          end_at: 4,
        },
      ],
    };

    const result = mergeIndexParts(mockTokens, input);

    expect(result).toHaveLength(2);

    // First part
    expect(result[0]).toEqual({
      start_at: 0,
      end_at: 2500,
      tokens: [mockTokens[0], mockTokens[1]],
      raw_content: 'Hello world this is',
    });

    // Second part
    expect(result[1]).toEqual({
      start_at: 3000,
      end_at: 5500,
      tokens: [mockTokens[2], mockTokens[3]],
      raw_content: 'a test message',
    });
  });

  it('should handle single token ranges', () => {
    const input: Input = {
      items: [
        {
          start_at: 3,
          end_at: 3,
        },
      ],
    };

    const result = mergeIndexParts(mockTokens, input);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      start_at: 3000,
      end_at: 4000,
      tokens: [mockTokens[2]],
      raw_content: 'a test',
    });
  });

  it('should handle ranges that span all tokens', () => {
    const input: Input = {
      items: [
        {
          start_at: 1,
          end_at: 5,
        },
      ],
    };

    const result = mergeIndexParts(mockTokens, input);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      start_at: 0,
      end_at: 7000,
      tokens: mockTokens,
      raw_content: 'Hello world this is a test message for testing',
    });
  });

  it('should handle ranges with no matching tokens', () => {
    const input: Input = {
      items: [
        {
          start_at: 10,
          end_at: 15,
        },
      ],
    };

    const result = mergeIndexParts(mockTokens, input);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      start_at: 0,
      end_at: 0,
      tokens: [],
      raw_content: '',
    });
  });

  it('should handle empty input items', () => {
    const input: Input = {
      items: [],
    };

    const result = mergeIndexParts(mockTokens, input);

    expect(result).toHaveLength(0);
  });

  it('should handle empty tokens array', () => {
    const input: Input = {
      items: [
        {
          start_at: 1,
          end_at: 3,
        },
      ],
    };

    const result = mergeIndexParts([], input);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      start_at: 0,
      end_at: 0,
      tokens: [],
      raw_content: '',
    });
  });

  it('should handle overlapping ranges', () => {
    const input: Input = {
      items: [
        {
          start_at: 1,
          end_at: 3,
        },
        {
          start_at: 2,
          end_at: 4,
        },
      ],
    };

    const result = mergeIndexParts(mockTokens, input);

    expect(result).toHaveLength(2);

    // First part (tokens 1-3)
    expect(result[0]).toEqual({
      start_at: 0,
      end_at: 4000,
      tokens: [mockTokens[0], mockTokens[1], mockTokens[2]],
      raw_content: 'Hello world this is a test',
    });

    // Second part (tokens 2-4)
    expect(result[1]).toEqual({
      start_at: 1500,
      end_at: 5500,
      tokens: [mockTokens[1], mockTokens[2], mockTokens[3]],
      raw_content: 'this is a test message',
    });
  });

  it('should preserve original properties from input items', () => {
    const inputWithExtraProps = {
      items: [
        {
          start_at: 1,
          end_at: 2,
          customProperty: 'test',
          anotherProperty: 123,
        } as any,
      ],
    };

    const result = mergeIndexParts(mockTokens, inputWithExtraProps);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      start_at: 0,
      end_at: 2500,
      customProperty: 'test',
      anotherProperty: 123,
      tokens: [mockTokens[0], mockTokens[1]],
      raw_content: 'Hello world this is',
    });
  });

  it('should handle boundary conditions correctly', () => {
    const input: Input = {
      items: [
        {
          start_at: 5,
          end_at: 5,
        },
      ],
    };

    const result = mergeIndexParts(mockTokens, input);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      start_at: 6000,
      end_at: 7000,
      tokens: [mockTokens[4]],
      raw_content: 'for testing',
    });
  });
});
