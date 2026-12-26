import {
  calculateDiscountAmount,
  calculateTax,
  convertToBaseQty,
  formatDualStock,
} from './calculation.util';

describe('calculation.util', () => {
  describe('calculateTax', () => {
    it('calculates Exclude PPN (default raw price)', () => {
      expect(
        calculateTax({ amountAfterDiscount: 100000, taxRatePercent: 11, isTaxIncluded: false }),
      ).toEqual({
        dppAmount: 100000,
        taxAmount: 11000,
        totalBeforeCc: 111000,
      });
    });

    it('calculates Include PPN', () => {
      expect(
        calculateTax({ amountAfterDiscount: 111000, taxRatePercent: 11, isTaxIncluded: true }),
      ).toEqual({
        dppAmount: 100000,
        taxAmount: 11000,
        totalBeforeCc: 111000,
      });
    });

    it('calculates Non-Tax (Non-PKP / taxRate 0)', () => {
      expect(
        calculateTax({ amountAfterDiscount: 100000, taxRatePercent: 0, isTaxIncluded: false }),
      ).toEqual({
        dppAmount: 100000,
        taxAmount: 0,
        totalBeforeCc: 100000,
      });
    });
  });

  describe('unit conversion', () => {
    it('converts BOX/STRIP to base KAPLET', () => {
      expect(convertToBaseQty(2, 30)).toBe(60);
      expect(convertToBaseQty(1, 6)).toBe(6);
    });

    it('formats dual stock display correctly including negative stock', () => {
      expect(formatDualStock(54, 30)).toEqual({ largestQty: 1, remainderBase: 24 });
      expect(formatDualStock(-35, 30)).toEqual({ largestQty: -1, remainderBase: -5 });
    });
  });

  describe('calculateDiscountAmount', () => {
    it('calculates RP and PERCENT discounts capped at baseAmount', () => {
      expect(calculateDiscountAmount(100000, 'PERCENT', 10)).toBe(10000);
      expect(calculateDiscountAmount(100000, 'RP', 15000)).toBe(15000);
      expect(calculateDiscountAmount(10000, 'RP', 20000)).toBe(10000);
    });
  });
});
