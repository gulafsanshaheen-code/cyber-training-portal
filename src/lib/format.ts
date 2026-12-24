/** ₹1,24,000 — Indian digit grouping. */
export const formatINR = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/** ₹2.9L / ₹48K — short form for stat cards and chart axes. */
export function formatINRShort(amount: number) {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(amount % 100000 === 0 ? 0 : 2)}L`;
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}K`;
  return `₹${amount}`;
}
