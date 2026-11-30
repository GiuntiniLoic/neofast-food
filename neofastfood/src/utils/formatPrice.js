/**
 * Format an amount in cents as a French price string (e.g. 990 -> "9,90 €").
 */
export function formatPrice(cents) {
  return `${(cents / 100).toFixed(2).replace('.', ',')} €`;
}