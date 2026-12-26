export interface TaxCalculationInput {
  amountAfterDiscount: number;
  taxRatePercent: number;
  isTaxIncluded: boolean;
}

export interface TaxCalculationResult {
  dppAmount: number;
  taxAmount: number;
  totalBeforeCc: number;
}

/**
 * Menghitung DPP & PPN untuk 3 mode:
 * 1. Exclude PPN (default harga raw): isTaxIncluded = false, taxRatePercent > 0
 * 2. Include PPN: isTaxIncluded = true, taxRatePercent > 0
 * 3. Tanpa PPN (Non-PKP / bebas pajak): taxRatePercent = 0
 */
export function calculateTax(input: TaxCalculationInput): TaxCalculationResult {
  const net = Math.max(0, Math.round(input.amountAfterDiscount));
  const rate = Math.max(0, input.taxRatePercent) / 100;

  if (rate === 0) {
    return { dppAmount: net, taxAmount: 0, totalBeforeCc: net };
  }

  if (input.isTaxIncluded) {
    const dppAmount = Math.round(net / (1 + rate));
    const taxAmount = net - dppAmount;
    return { dppAmount, taxAmount, totalBeforeCc: net };
  }

  const taxAmount = Math.round(net * rate);
  return { dppAmount: net, taxAmount, totalBeforeCc: net + taxAmount };
}

export function convertToBaseQty(qty: number, conversionToBase: number): number {
  if (conversionToBase <= 0) {
    throw new Error('conversionToBase must be greater than 0');
  }
  return qty * conversionToBase;
}

export function formatDualStock(qtyBase: number, largestConversion: number) {
  if (largestConversion <= 0) {
    throw new Error('largestConversion must be greater than 0');
  }
  const sign = qtyBase < 0 ? -1 : 1;
  const absQty = Math.abs(qtyBase);
  const largestQty = Math.floor(absQty / largestConversion) * sign;
  const remainderBase = (absQty % largestConversion) * sign;
  return { largestQty, remainderBase };
}

export function calculateDiscountAmount(
  baseAmount: number,
  discountType: 'RP' | 'PERCENT',
  discountValue: number,
): number {
  if (discountValue <= 0) return 0;
  if (discountType === 'PERCENT') {
    return Math.min(baseAmount, Math.round((baseAmount * discountValue) / 100));
  }
  return Math.min(baseAmount, Math.round(discountValue));
}
