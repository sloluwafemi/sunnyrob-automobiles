export function formatCurrencyNGN(amount: number): string {
  return `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
}

export function parseCurrencyNGN(value: string): number {
  const cleaned = value.replace(/[₦,\s]/g, "")
  return Number.parseFloat(cleaned) || 0
}
