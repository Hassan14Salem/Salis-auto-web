import { describe, expect, it } from 'vitest';
import { calculateJobTotals, calculateLineTotalHalalas, formatSarFromHalalas } from '../money';

describe('money calculations (integer halalas)', () => {
  it('calculates line total using quantity and unitPriceHalalas', () => {
    expect(calculateLineTotalHalalas({ quantity: 3, unitPriceHalalas: 8500 })).toBe(25500);
    expect(calculateLineTotalHalalas({ quantity: 1, unitPriceHalalas: 0 })).toBe(0);
  });

  it('calculates exact subtotal, 15% VAT, and total without floating-point drift', () => {
    // 450.00 SAR + 185.00 SAR = 635.00 SAR (63,500 halalas)
    // 15% VAT of 63,500 = 9,525 halalas (95.25 SAR)
    // Total = 73,025 halalas (730.25 SAR)
    const totals = calculateJobTotals([
      { quantity: 1, unitPriceHalalas: 45000 },
      { quantity: 1, unitPriceHalalas: 18500 },
    ]);

    expect(totals).toEqual({
      subtotalHalalas: 63500,
      vatHalalas: 9525,
      totalHalalas: 73025,
    });
  });

  it('rounds 15% VAT half-up to the nearest halala', () => {
    // 1005 halalas * 15 / 100 = 150.75 -> rounds up to 151 halalas
    expect(calculateJobTotals([{ quantity: 1, unitPriceHalalas: 1005 }])).toEqual({
      subtotalHalalas: 1005,
      vatHalalas: 151,
      totalHalalas: 1156,
    });

    // 1003 halalas * 15 / 100 = 150.45 -> rounds down to 150 halalas
    expect(calculateJobTotals([{ quantity: 1, unitPriceHalalas: 1003 }])).toEqual({
      subtotalHalalas: 1003,
      vatHalalas: 150,
      totalHalalas: 1153,
    });

    // 1010 halalas * 15 / 100 = 151.50 -> exact half rounds up to 152 halalas
    expect(calculateJobTotals([{ quantity: 1, unitPriceHalalas: 1010 }])).toEqual({
      subtotalHalalas: 1010,
      vatHalalas: 152,
      totalHalalas: 1162,
    });
  });

  it('handles an empty list of service lines', () => {
    expect(calculateJobTotals([])).toEqual({
      subtotalHalalas: 0,
      vatHalalas: 0,
      totalHalalas: 0,
    });
  });

  it('throws on negative or non-integer halalas', () => {
    expect(() => calculateJobTotals([{ quantity: 1, unitPriceHalalas: 10.5 }])).toThrow(RangeError);
    expect(() => calculateJobTotals([{ quantity: -1, unitPriceHalalas: 100 }])).toThrow(RangeError);
  });

  it('formats SAR correctly in Arabic and English', () => {
    expect(formatSarFromHalalas(149505, 'ar')).toBe('1,495.05 ر.س');
    expect(formatSarFromHalalas(149505, 'en')).toBe('SAR 1,495.05');
    expect(formatSarFromHalalas(0, 'ar')).toBe('0.00 ر.س');
    expect(formatSarFromHalalas(0, 'en')).toBe('SAR 0.00');
  });
});
