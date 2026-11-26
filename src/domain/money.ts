import type { JobTotals, Locale, ServiceLine } from '../types/jobCard';

export const VAT_RATE_PERCENT = 15;
export const HALALAS_PER_SAR = 100;

/**
 * Ensures a monetary or integer value is a safe non-negative integer before arithmetic.
 */
function assertSafeNonNegativeInteger(value: number, label: string): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative safe integer, received: ${value}`);
  }
  return value;
}

/**
 * Calculates an individual service line total in integer halalas.
 */
export function calculateLineTotalHalalas(line: Pick<ServiceLine, 'quantity' | 'unitPriceHalalas'>): number {
  const quantity = assertSafeNonNegativeInteger(line.quantity, 'quantity');
  const unitPrice = assertSafeNonNegativeInteger(line.unitPriceHalalas, 'unitPriceHalalas');
  const total = quantity * unitPrice;
  if (!Number.isSafeInteger(total)) {
    throw new RangeError('Line total exceeds safe integer bounds');
  }
  return total;
}

/**
 * Calculates subtotal, 15% VAT (rounded to nearest halala using integer half-up arithmetic),
 * and grand total in integer halalas.
 *
 * Uses pure integer division `(subtotal * 15 + 50) / 100` (via Math.trunc) to avoid IEEE-754
 * floating-point rounding drift.
 */
export function calculateJobTotals(
  serviceLines: ReadonlyArray<Pick<ServiceLine, 'quantity' | 'unitPriceHalalas'>>,
): JobTotals {
  let subtotalHalalas = 0;

  for (const line of serviceLines) {
    subtotalHalalas += calculateLineTotalHalalas(line);
  }

  if (!Number.isSafeInteger(subtotalHalalas)) {
    throw new RangeError('Subtotal exceeds safe integer bounds');
  }

  // Integer half-up rounding for 15%: floor((subtotal * 15 + 50) / 100)
  const vatNumerator = subtotalHalalas * VAT_RATE_PERCENT + 50;
  const vatHalalas = Math.floor(vatNumerator / 100);
  const totalHalalas = subtotalHalalas + vatHalalas;

  return {
    subtotalHalalas,
    vatHalalas,
    totalHalalas,
  };
}

/**
 * Formats integer halalas into a SAR currency string without floating-point division.
 * Uses consistent Western digits (`u-nu-latn`) with locale-appropriate currency placement.
 */
export function formatSarFromHalalas(halalas: number, locale: Locale): string {
  const safeHalalas = assertSafeNonNegativeInteger(halalas, 'halalas');
  const sarWhole = Math.floor(safeHalalas / HALALAS_PER_SAR);
  const fractionalHalalas = safeHalalas % HALALAS_PER_SAR;

  const formattedWhole = new Intl.NumberFormat(locale === 'ar' ? 'ar-SA-u-nu-latn' : 'en-SA', {
    useGrouping: true,
    maximumFractionDigits: 0,
  }).format(sarWhole);

  const paddedFraction = String(fractionalHalalas).padStart(2, '0');
  const amount = `${formattedWhole}.${paddedFraction}`;

  return locale === 'ar' ? `${amount} ر.س` : `SAR ${amount}`;
}
