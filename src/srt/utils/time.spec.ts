import { date2ms, ms2date, pit2ms, ms2pit } from './time';

describe('SRT Time Utils', () => {
  describe('date2ms', () => {
    it('converts SRT pit "00:00:00,000" to ms', () => {
      expect(date2ms('00:00:00,000')).toBe(0);
    });

    it('converts SRT pit "00:00:00,010" to ms', () => {
      expect(date2ms('00:00:00,010')).toBe(10);
    });

    it('converts SRT pit "00:00:01,234" to ms', () => {
      expect(date2ms('00:00:01,234')).toBe(1234);
    });
    it('converts SRT pit "00:00:20,411" to ms', () => {
      expect(date2ms('00:00:20,411')).toBe(20411);
    });

    it('converts SRT pit "00:01:00,000" to ms', () => {
      expect(date2ms('00:01:00,000')).toBe(60000);
    });
    it('converts SRT pit "01:00:00,000" to ms', () => {
      expect(date2ms('01:00:00,000')).toBe(3600000);
    });

    it('should return 0 for empty string', () => {
      expect(date2ms('')).toBe(0);
    });

    it('should return 0 for null input', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      expect(date2ms(null as any)).toBe(0);
    });

    it('should return 0 for undefined input', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      expect(date2ms(undefined as any)).toBe(0);
    });

    it('should return 0 for non-string input', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      expect(date2ms(123 as any)).toBe(0);
    });

    it('should return 0 for malformed time (wrong number of colons)', () => {
      expect(date2ms('00:00')).toBe(0);
    });

    it('should return 0 for time without comma', () => {
      expect(date2ms('00:00:00')).toBe(0);
    });

    it('should return 0 for time with wrong comma format', () => {
      expect(date2ms('00:00:00,123,456')).toBe(0);
    });
  });

  describe('ms2date', () => {
    it('converts ms to SRT pit "00:00:00,000"', () => {
      expect(ms2date(0)).toBe('00:00:00,000');
    });

    it('converts ms to SRT pit "00:00:00,010"', () => {
      expect(ms2date(10)).toBe('00:00:00,010');
    });

    it('converts ms to SRT pit "00:00:01,234"', () => {
      expect(ms2date(1234)).toBe('00:00:01,234');
    });
    it('converts ms to SRT pit "00:00:20,411"', () => {
      expect(ms2date(20411)).toBe('00:00:20,411');
    });

    it('converts ms to SRT pit "00:01:00,000"', () => {
      expect(ms2date(60000)).toBe('00:01:00,000');
    });
  });

  describe('pit2ms', () => {
    it('converts SRT pit "00:00:00,010 --> 00:00:00,020" to ms tuple', () => {
      expect(pit2ms('00:00:00,010 --> 00:00:00,020')).toEqual([10, 20]);
    });

    it('converts SRT pit "00:00:09,407 --> 00:00:14,525" to ms tuple', () => {
      expect(pit2ms('00:00:09,407 --> 00:00:14,525')).toEqual([9407, 14525]);
    });

    it('should return [0, 0] for empty string', () => {
      expect(pit2ms('')).toEqual([0, 0]);
    });

    it('should return [0, 0] for null input', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      expect(pit2ms(null as any)).toEqual([0, 0]);
    });

    it('should return [0, 0] for undefined input', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      expect(pit2ms(undefined as any)).toEqual([0, 0]);
    });

    it('should return [0, 0] for non-string input', () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      expect(pit2ms(123 as any)).toEqual([0, 0]);
    });

    it('should return [0, 0] for malformed pit (missing arrow)', () => {
      expect(pit2ms('00:00:00,010 00:00:00,020')).toEqual([0, 0]);
    });

    it('should return [0, 0] for pit with wrong separator', () => {
      expect(pit2ms('00:00:00,010 -> 00:00:00,020')).toEqual([0, 0]);
    });

    it('should return [0, 0] for pit with multiple arrows', () => {
      expect(pit2ms('00:00:00,010 --> 00:00:00,020 --> 00:00:00,030')).toEqual([
        0, 0,
      ]);
    });
  });

  describe('ms2pit', () => {
    it('converts ms tuple to SRT pit "00:00:00,010 --> 00:00:00,020"', () => {
      expect(ms2pit([10, 20])).toBe('00:00:00,010 --> 00:00:00,020');
    });

    it('converts ms tuple to SRT pit "00:00:09,407 --> 00:00:14,525"', () => {
      expect(ms2pit([9407, 14525])).toBe('00:00:09,407 --> 00:00:14,525');
    });
  });
});
