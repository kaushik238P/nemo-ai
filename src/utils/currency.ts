/**
 * Indian Rupee (₹) formatting helper using en-IN grouping.
 */
export function formatINR(
  amount: number,
  options?: { decimals?: number; showSign?: boolean }
): string {
  const decimals = options?.decimals ?? 0;
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(abs);

  if (amount < 0) return `-${formatted}`;
  if (options?.showSign && amount > 0) return `+${formatted}`;
  return formatted;
}
