const indianNumberFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats a numeric value using Indian number grouping with 2 decimal places.
 * Example: 2000 -> "2,000.00", 125000 -> "1,25,000.00"
 */
export function formatIndianNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return indianNumberFormatter.format(0);
  }
  return indianNumberFormatter.format(num);
}

/**
 * Formats a numeric value as INR currency with the ₹ symbol.
 * Example: 2000 -> "₹2,000.00"
 */
export function formatINR(value) {
  return `₹${formatIndianNumber(value)}`;
}
