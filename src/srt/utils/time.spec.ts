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
