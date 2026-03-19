"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Button } from "@/components/ui/button"
import { Plus, Trash2 } from "lucide-react"
import { formatCurrencyNGN, parseCurrencyNGN } from "@/lib/currency"
import type { PaymentSplit } from "@/lib/totals"

interface TotalsPanelProps {
  totals: {
    subtotal: number
    discount: number
    vat: number
    total: number
  }
  receiptDiscountValue: number
  receiptDiscountType: "percent" | "amount"
  onReceiptDiscountValueChange: (v: number) => void
  onReceiptDiscountTypeChange: (t: "percent" | "amount") => void

  vatPercent: number
  onVatPercentChange: (v: number) => void

  amountReceived: number
  onAmountReceivedChange: (v: number) => void

  paymentMethod: string
  onPaymentMethodChange: (v: string) => void

  paymentSplits: PaymentSplit[]
  onPaymentSplitsChange: (splits: PaymentSplit[]) => void

  reference: string
  onReferenceChange: (v: string) => void

  status: "Paid" | "Part-Paid" | "Unpaid"
  onStatusChange: (s: "Paid" | "Part-Paid" | "Unpaid") => void

  amountInWords: string
  onAmountInWordsChange: (v: string) => void
}

export function TotalsPanel({
  totals,
  receiptDiscountValue,
  receiptDiscountType,
  onReceiptDiscountValueChange,
  onReceiptDiscountTypeChange,
  vatPercent,
  onVatPercentChange,
  amountReceived,
  onAmountReceivedChange,
  paymentMethod,
  onPaymentMethodChange,
  paymentSplits,
  onPaymentSplitsChange,
  reference,
  onReferenceChange,
  status,
  onStatusChange,
  amountInWords,
  onAmountInWordsChange,
}: TotalsPanelProps) {
  const addPaymentSplit = () => {
    onPaymentSplitsChange([...paymentSplits, { method: "Cash", amount: 0 }])
  }

  const removePaymentSplit = (index: number) => {
    onPaymentSplitsChange(paymentSplits.filter((_, i) => i !== index))
  }

  const updatePaymentSplit = (index: number, updates: Partial<PaymentSplit>) => {
    onPaymentSplitsChange(
      paymentSplits.map((split, i) => (i === index ? { ...split, ...updates } : split)),
    )
  }

  return (
    <div className="space-y-6 bg-muted/30 dark:bg-muted/20 p-6 rounded-xl border border-border/50 shadow-sm">
      <h3 className="font-medium text-lg text-foreground">Totals</h3>

      {/* Subtotal */}
      <div className="flex justify-between items-center py-2 border-b border-border/30">
        <span className="text-muted-foreground">Subtotal:</span>
        <span className="font-medium">{formatCurrencyNGN(totals.subtotal)}</span>
      </div>

      {/* Receipt-level discount */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Receipt Discount</Label>
        <div className="flex gap-2">
          <Select value={receiptDiscountType} onValueChange={onReceiptDiscountTypeChange}>
            <SelectTrigger className="w-16 focus:ring-1 focus:ring-[#7C3AED]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="percent">%</SelectItem>
              <SelectItem value="amount">₦</SelectItem>
            </SelectContent>
          </Select>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={receiptDiscountValue === 0 ? "" : receiptDiscountValue}
            onChange={(e) => onReceiptDiscountValueChange(Number.parseFloat(e.target.value) || 0)}
            placeholder="0"
            className="flex-1 focus-visible:ring-1 focus-visible:ring-[#7C3AED]"
          />
        </div>
        <div className="flex justify-between items-center text-sm text-muted-foreground">
          <span>Discount:</span>
          <span className="text-red-500">-{formatCurrencyNGN(totals.discount)}</span>
        </div>
      </div>

      {/* VAT */}
      <div className="space-y-2">
        <Label htmlFor="vatPercent" className="text-sm font-medium">
          VAT/TAX %
        </Label>
        <Input
          id="vatPercent"
          type="number"
          min="0"
          step="0.01"
          value={vatPercent === 0 ? "" : vatPercent}
          onChange={(e) => onVatPercentChange(Number.parseFloat(e.target.value) || 0)}
          placeholder="0"
          className="focus-visible:ring-1 focus-visible:ring-[#7C3AED]"
        />
        <div className="flex justify-between items-center text-sm text-muted-foreground">
          <span>VAT:</span>
          <span>{formatCurrencyNGN(totals.vat)}</span>
        </div>
      </div>

      {/* Total */}
      <div className="bg-[#7C3AED]/10 rounded-lg p-3 font-semibold flex justify-between items-center">
        <span>TOTAL:</span>
        <span>{formatCurrencyNGN(totals.total)}</span>
      </div>

      {/* Amount Received — show empty when 0 */}
      <div className="space-y-2">
        <Label htmlFor="amountReceived" className="text-sm font-medium">
          Amount Received
        </Label>
        <Input
          id="amountReceived"
          type="number"
          step="0.01"
          value={amountReceived === 0 ? "" : amountReceived}
          onChange={(e) => onAmountReceivedChange(parseFloat(e.target.value || "0"))}
          placeholder="0"
          className="focus-visible:ring-1 focus-visible:ring-[#7C3AED]"
        />
      </div>

      {/* Payment Method */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Payment Method</Label>
        <RadioGroup
          value={paymentMethod}
          onValueChange={onPaymentMethodChange}
          className="grid grid-cols-2 gap-3"
        >
          {["Cheque", "Cash", "Transfer", "POS", "Mixed"].map((m) => (
            <div key={m} className="flex items-center space-x-2">
              <RadioGroupItem
                value={m}
                id={`pm-${m}`}
                className="border-[#7C3AED] data-[state=checked]:bg-[#7C3AED] data-[state=checked]:border-[#7C3AED]"
              />
              <Label htmlFor={`pm-${m}`} className="text-sm cursor-pointer">
                {m}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {/* Mixed Payment Splits */}
      {paymentMethod === "Mixed" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Payment Splits</Label>
            <Button
              onClick={addPaymentSplit}
              size="sm"
              variant="outline"
              className="h-8 px-3 hover:bg-[#7C3AED] hover:text-white transition-colors duration-200 bg-transparent"
            >
              <Plus className="w-3 h-3 mr-1" />
              Add
            </Button>
          </div>
          {paymentSplits.map((split, index) => (
            <div key={index} className="flex items-center gap-2">
              <Select
                value={split.method}
                onValueChange={(v) => updatePaymentSplit(index, { method: v as PaymentSplit["method"] })}
              >
                <SelectTrigger className="w-28 focus:ring-1 focus:ring-[#7C3AED]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cheque">Cheque</SelectItem>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Transfer">Transfer</SelectItem>
                  <SelectItem value="POS">POS</SelectItem>
                </SelectContent>
              </Select>

              <Input
                inputMode="decimal"
                type="text"
                value={split.amount === 0 ? "" : formatCurrencyNGN(split.amount)}
                onChange={(e) =>
                  updatePaymentSplit(index, {
                    amount:
                      Number.isNaN(parseCurrencyNGN(e.target.value)) ? 0 : parseCurrencyNGN(e.target.value),
                  })
                }
                placeholder="0"
                className="flex-1 focus-visible:ring-1 focus-visible:ring-[#7C3AED]"
              />

              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950 transition-all duration-200"
                onClick={() => removePaymentSplit(index)}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Reference */}
      <div className="space-y-2">
        <Label htmlFor="reference" className="text-sm font-medium">
          Reference (POS RR / Bank Ref)
        </Label>
        <Input
          id="reference"
          value={reference}
          onChange={(e) => onReferenceChange(e.target.value)}
          placeholder="Optional reference"
          className="focus-visible:ring-1 focus-visible:ring-[#7C3AED]"
        />
      </div>

      {/* Status */}
      <div className="space-y-2">
        <Label htmlFor="status" className="text-sm font-medium">
          Status
        </Label>
        <Select value={status} onValueChange={onStatusChange}>
          <SelectTrigger className="focus:ring-1 focus:ring-[#7C3AED]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Paid">Paid</SelectItem>
            <SelectItem value="Part-Paid">Part-Paid</SelectItem>
            <SelectItem value="Unpaid">Unpaid</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Amount in Words */}
      <div className="space-y-2">
        <Label htmlFor="amountInWords" className="text-sm font-medium">
          Amount in Words
        </Label>
        <Textarea
          id="amountInWords"
          value={amountInWords}
          onChange={(e) => onAmountInWordsChange(e.target.value)}
          rows={2}
          placeholder="Auto-generated from total"
          className="resize-none focus-visible:ring-1 focus-visible:ring-[#7C3AED]"
        />
      </div>
    </div>
  )
}
