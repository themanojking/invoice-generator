/**
 * Clamps invalid or negative numeric values to 0.
 */
export function sanitizeNonNegativeNumber(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return parsed;
}

/**
 * Computes line item amount = quantity * unitPrice, rounded to 2 decimal places.
 */
export function calculateItemAmount(qty, unitPrice) {
  const safeQty = sanitizeNonNegativeNumber(qty);
  const safePrice = sanitizeNonNegativeNumber(unitPrice);
  return Math.round(safeQty * safePrice * 100) / 100;
}

/**
 * Computes subtotal, GST amount, and grand total for the estimate.
 */
export function calculateEstimateTotals(items, gstPercent) {
  const safeItems = Array.isArray(items) ? items : [];
  const subtotal =
    Math.round(
      safeItems.reduce(
        (sum, item) => sum + calculateItemAmount(item.qty, item.unitPrice),
        0
      ) * 100
    ) / 100;

  const gstRate = sanitizeNonNegativeNumber(gstPercent);
  const gstAmount = Math.round(((subtotal * gstRate) / 100) * 100) / 100;
  const total = Math.round((subtotal + gstAmount) * 100) / 100;

  return {
    subtotal,
    gstRate,
    gstAmount,
    total,
  };
}
