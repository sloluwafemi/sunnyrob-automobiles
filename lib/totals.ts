export interface LineItem {
  id: string
  description: string
  qty: number
  unitPrice: number
  discountType: "percent" | "amount"
  discountValue: number
  amount: number
}

export interface PaymentSplit {
  method: string
  amount: number
}

export function computeLineAmount(
  qty: number,
  unitPrice: number,
  discountValue: number,
  discountType: "percent" | "amount",
): number {
  const subtotal = qty * unitPrice
  const discount = discountType === "percent" ? (subtotal * discountValue) / 100 : discountValue
  return Math.max(0, subtotal - discount)
}

export function computeTotals(
  lines: LineItem[],
  receiptDiscountValue: number,
  receiptDiscountType: "percent" | "amount",
  vatPercent: number,
) {
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0)

  const receiptDiscount =
    receiptDiscountType === "percent" ? (subtotal * receiptDiscountValue) / 100 : receiptDiscountValue

  const afterDiscount = Math.max(0, subtotal - receiptDiscount)
  const vat = (afterDiscount * vatPercent) / 100
  const total = afterDiscount + vat

  return {
    subtotal,
    discount: receiptDiscount,
    vat,
    total,
  }
}
