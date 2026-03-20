"use client"

import { createReceipt, updateReceipt } from "@/lib/backend"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Printer } from "lucide-react"
import { ItemsTable } from "@/components/items-table"
import { TotalsPanel } from "@/components/totals-panel"
import { PrintPreviewDialog } from "@/components/print-preview-dialog"
import { formatCurrencyNGN } from "@/lib/currency"
import { toWordsNGN } from "@/lib/words"
import { computeTotals, type LineItem, type PaymentSplit } from "@/lib/totals"
import { loadSettings, saveDraft, loadDraft, clearDraft } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"

export function ReceiptForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [settings] = useState(() => loadSettings())

  // Meta fields
  const [receiptNo, setReceiptNo] = useState("")
  const [date, setDate] = useState(() => {
    const now = new Date()
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    return local.toISOString().slice(0, 16)
  })
  const [branch, setBranch] = useState("")
  const [handledBy, setHandledBy] = useState("")

  // Client fields
  const [clientName, setClientName] = useState("")
  const [clientAddress, setClientAddress] = useState("")
  const [clientPhone, setClientPhone] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [clientId, setClientId] = useState("")

  // ✅ NEW: Bank details (editable per receipt)
  const [bankName, setBankName] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [accountName, setAccountName] = useState("")
  const [showAccDialog, setShowAccDialog] = useState(false)

  // Items and totals
  const [items, setItems] = useState<LineItem[]>([])
  const [receiptDiscountValue, setReceiptDiscountValue] = useState(0)
  const [receiptDiscountType, setReceiptDiscountType] = useState<"percent" | "amount">("percent")
  const [vatPercent, setVatPercent] = useState(settings.defaultVatPercent)
  const [amountReceived, setAmountReceived] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState("Cash")
  const [paymentSplits, setPaymentSplits] = useState<PaymentSplit[]>([])
  const [reference, setReference] = useState("")
  const [status, setStatus] = useState<"Paid" | "Part-Paid" | "Unpaid">("Unpaid")
  const [amountInWords, setAmountInWords] = useState("")

  // Edit mode
  const [editingId, setEditingId] = useState<string | null>(null)

  // UI state
  const [showPrintPreview, setShowPrintPreview] = useState(false)
  const [showRestoreDraft, setShowRestoreDraft] = useState(false)
  const [sending, setSending] = useState(false)

  // Computed totals
  const totals = computeTotals(items, receiptDiscountValue, receiptDiscountType, vatPercent)
  const balance = totals.total - amountReceived

  // Auto-update status and amount in words
  useEffect(() => {
    if (balance === 0 && totals.total > 0) {
      setStatus("Paid")
    } else if (balance > 0 && balance < totals.total) {
      setStatus("Part-Paid")
    } else {
      setStatus("Unpaid")
    }
    setAmountInWords(toWordsNGN(totals.total))
  }, [balance, totals.total])

  // Check for draft on mount
  useEffect(() => {
    const draft = loadDraft()
    if (draft) {
      setShowRestoreDraft(true)
    }
  }, [])

  // Load edit payload (from Receipts History → Edit)
  useEffect(() => {
    const raw = localStorage.getItem("myproof_edit_receipt")
    if (!raw) return
    try {
      const r = JSON.parse(raw)
      setEditingId(r.id || null)
      setReceiptNo(r.receiptNo || "")
      setDate(r.date || new Date().toISOString().slice(0, 16))
      setClientName(r.clientName || "")
      setClientAddress(r.clientAddress || "")
      setClientPhone(r.clientPhone || "")
      setClientEmail(r.clientEmail || "")
      setClientId(r.clientId || "")
      setItems(r.items || [])

      // ✅ NEW: load bank details when editing an existing receipt
      setBankName(r.bankName || "")
      setAccountNumber(r.accountNumber || "")
      setAccountName(r.accountName || "")

      if (typeof r.vat === "number" && typeof r.subtotal === "number" && r.subtotal > 0) {
        setVatPercent(Math.round((r.vat / r.subtotal) * 100))
      } else {
        setVatPercent(settings.defaultVatPercent)
      }
      setReceiptDiscountType("amount")
      setReceiptDiscountValue(typeof r.discount === "number" ? r.discount : 0)
      setAmountReceived(typeof r.amountReceived === "number" ? r.amountReceived : 0)
      setPaymentMethod(r.paymentMethod || "Cash")
      setPaymentSplits(r.paymentSplits || [])
      setReference(r.reference || "")
      setStatus(r.status || "Unpaid")
      setAmountInWords(r.amountInWords || "")
    } catch {
      // ignore
    } finally {
      localStorage.removeItem("myproof_edit_receipt")
    }
  }, [settings.defaultVatPercent])

  // --- Helper: fully reset the form after successful save/update ---
  const resetForm = () => {
    setEditingId(null)
    setReceiptNo("")
    setDate(new Date().toISOString().slice(0, 16))
    setClientName("")
    setClientAddress("")
    setClientPhone("")
    setClientEmail("")
    setClientId("")

    // ✅ NEW: reset bank details
    setBankName("")
    setAccountNumber("")
    setAccountName("")
    setShowAccDialog(false)

    setItems([])
    setReceiptDiscountValue(0)
    setReceiptDiscountType("percent")
    setVatPercent(settings.defaultVatPercent)
    setAmountReceived(0)
    setPaymentMethod("Cash")
    setPaymentSplits([])
    setReference("")
    setStatus("Unpaid")
    setAmountInWords("")
    setShowPrintPreview(false)
    clearDraft()
    localStorage.removeItem("myproof_resume_draft")
  }

  // 🚫 REMOVED: 10-second auto-save loop

  useEffect(() => {
    const handleCustomEvents = (e: CustomEvent) => {
      switch (e.type) {
        case "saveDraft":
          if (clientName || items.length > 0) {
            saveDraft({
              date,
              branch,
              handledBy,
              clientName,
              clientAddress,
              clientPhone,
              clientEmail,
              clientId,

              // ✅ NEW: include bank details in draft
              bankName,
              accountNumber,
              accountName,

              items,
              receiptDiscountValue,
              receiptDiscountType,
              vatPercent,
              amountReceived,
              paymentMethod,
              paymentSplits,
              reference,
              status,
              amountInWords,
            })
            toast({ title: "Draft saved via keyboard shortcut" })
          }
          break
        case "saveAndSend":
          if (
            clientName.trim() !== "" &&
            items.length > 0 &&
            items.every((item) => item.qty >= 1 && item.unitPrice >= 0) &&
            amountReceived >= 0
          ) {
            clearDraft()
            toast({ title: "Receipt saved and sent via keyboard shortcut" })
          }
          break
        case "printPreview":
          if (
            clientName.trim() !== "" &&
            items.length > 0 &&
            items.every((item) => item.qty >= 1 && item.unitPrice >= 0) &&
            amountReceived >= 0
          ) {
            setShowPrintPreview(true)
          }
          break
        case "addLineItem":
          const newItem: LineItem = {
            id: Date.now().toString(),
            description: "",
            qty: 1,
            unitPrice: 0,
            discountType: "percent",
            discountValue: 0,
            amount: 0,
          }
          setItems((prev) => [...prev, newItem])
          break
      }
    }

    window.addEventListener("saveDraft", handleCustomEvents as EventListener)
    window.addEventListener("saveAndSend", handleCustomEvents as EventListener)
    window.addEventListener("printPreview", handleCustomEvents as EventListener)
    window.addEventListener("addLineItem", handleCustomEvents as EventListener)

    return () => {
      window.removeEventListener("saveDraft", handleCustomEvents as EventListener)
      window.removeEventListener("saveAndSend", handleCustomEvents as EventListener)
      window.removeEventListener("printPreview", handleCustomEvents as EventListener)
      window.removeEventListener("addLineItem", handleCustomEvents as EventListener)
    }
  }, [
    clientName,
    items,
    date,
    branch,
    handledBy,
    clientAddress,
    clientPhone,
    clientEmail,
    clientId,

    // ✅ NEW: dependencies
    bankName,
    accountNumber,
    accountName,

    receiptDiscountValue,
    receiptDiscountType,
    vatPercent,
    amountReceived,
    paymentMethod,
    paymentSplits,
    reference,
    status,
    amountInWords,
    toast,
  ])

  useEffect(() => {
    const resumeDraft = localStorage.getItem("myproof_resume_draft")
    if (resumeDraft) {
      const draft = JSON.parse(resumeDraft)
      setDate(draft.date || new Date().toISOString().slice(0, 16))
      setBranch(draft.branch || "")
      setHandledBy(draft.handledBy || "")
      setClientName(draft.clientName || "")
      setClientAddress(draft.clientAddress || "")
      setClientPhone(draft.clientPhone || "")
      setClientEmail(draft.clientEmail || "")
      setClientId(draft.clientId || "")

      // ✅ NEW: resume bank details
      setBankName(draft.bankName || "")
      setAccountNumber(draft.accountNumber || "")
      setAccountName(draft.accountName || "")

      setItems(draft.items || [])
      setReceiptDiscountValue(draft.receiptDiscountValue || 0)
      setReceiptDiscountType(draft.receiptDiscountType || "percent")
      setVatPercent(draft.vatPercent || settings.defaultVatPercent)
      setAmountReceived(draft.amountReceived || 0)
      setPaymentMethod(draft.paymentMethod || "Cash")
      setPaymentSplits(draft.paymentSplits || [])
      setReference(draft.reference || "")
      setStatus(draft.status || "Unpaid")
      setAmountInWords(draft.amountInWords || "")
      localStorage.removeItem("myproof_resume_draft")
    }
  }, [settings.defaultVatPercent])

  const restoreDraft = () => {
    const draft = loadDraft()
    if (draft) {
      setDate(draft.date || new Date().toISOString().slice(0, 16))
      setBranch(draft.branch || "")
      setHandledBy(draft.handledBy || "")
      setClientName(draft.clientName || "")
      setClientAddress(draft.clientAddress || "")
      setClientPhone(draft.clientPhone || "")
      setClientEmail(draft.clientEmail || "")
      setClientId(draft.clientId || "")

      // ✅ NEW: restore bank details
      setBankName(draft.bankName || "")
      setAccountNumber(draft.accountNumber || "")
      setAccountName(draft.accountName || "")

      setItems(draft.items || [])
      setReceiptDiscountValue(draft.receiptDiscountValue || 0)
      setReceiptDiscountType(draft.receiptDiscountType || "percent")
      setVatPercent(draft.vatPercent || settings.defaultVatPercent)
      setAmountReceived(draft.amountReceived || 0)
      setPaymentMethod(draft.paymentMethod || "Cash")
      setPaymentSplits(draft.paymentSplits || [])
      setReference(draft.reference || "")
      setStatus(draft.status || "Unpaid")
      setAmountInWords(draft.amountInWords || "")
    }
    setShowRestoreDraft(false)
  }

  const isValid =
    clientName.trim() !== "" &&
    items.length > 0 &&
    items.every((item) => item.qty >= 1 && item.unitPrice >= 0) &&
    amountReceived >= 0

  return (
    <>
      <div className="space-y-6 pb-32">
        {/* Meta Card */}
        <Card className="rounded-2xl border-neutral-200">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-lg font-medium">Meta</CardTitle>
            {editingId && (
              <span className="px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-700">
                Editing existing receipt
              </span>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="receiptNo">Receipt No.</Label>
                <Input
                  id="receiptNo"
                  value={receiptNo}
                  placeholder="auto on save: BF-2025-000123"
                  readOnly
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">Receipt No. generates after save.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Date/Time</Label>
                <Input id="date" type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Client Card */}
        <Card className="rounded-2xl border-neutral-200">
          <CardHeader>
            <CardTitle className="text-lg font-medium">Client</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="clientName">Client's Name *</Label>
              <Input
                id="clientName"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Enter client's full name"
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="clientPhone">Phone</Label>
                <Input
                  id="clientPhone"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+234 xxx xxx xxxx"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientEmail">Email (optional)</Label>
                <Input
                  id="clientEmail"
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@example.com"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Items & Totals Card */}
        <Card className="rounded-2xl border-neutral-200">
          <CardHeader>
            <CardTitle className="text-lg font-medium">Items & Totals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ItemsTable items={items} onItemsChange={setItems} serviceCatalog={settings.serviceCatalog} />
              </div>
              <div>
                <TotalsPanel
                  totals={totals}
                  receiptDiscountValue={receiptDiscountValue}
                  receiptDiscountType={receiptDiscountType}
                  onReceiptDiscountValueChange={setReceiptDiscountValue}
                  onReceiptDiscountTypeChange={setReceiptDiscountType}
                  vatPercent={vatPercent}
                  onVatPercentChange={setVatPercent}
                  amountReceived={amountReceived}
                  onAmountReceivedChange={setAmountReceived}
                  paymentMethod={paymentMethod}
                  onPaymentMethodChange={setPaymentMethod}
                  paymentSplits={paymentSplits}
                  onPaymentSplitsChange={setPaymentSplits}
                  reference={reference}
                  onReferenceChange={setReference}
                  status={status}
                  onStatusChange={setStatus}
                  amountInWords={amountInWords}
                  onAmountInWordsChange={setAmountInWords}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-neutral-200 p-3 sm:p-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2 sm:gap-4">
          {/* ✅ Mobile totals stay inside frame */}
          <div className="flex items-center justify-between md:justify-start gap-2 sm:gap-6 text-[11px] sm:text-sm w-full md:w-auto">
            <div className="min-w-0">
              <span className="text-muted-foreground">TOTAL: </span>
              <span className="font-semibold">{formatCurrencyNGN(totals.total)}</span>
            </div>
            <div className="min-w-0">
              <span className="text-muted-foreground">RECEIVED: </span>
              <span className="font-semibold">{formatCurrencyNGN(amountReceived)}</span>
            </div>
            <div className="min-w-0">
              <span className="text-muted-foreground">BALANCE: </span>
              <span className={`font-semibold ${balance > 0 ? "text-red-600" : "text-green-600"}`}>
                {formatCurrencyNGN(balance)}
              </span>
            </div>
          </div>

          {/* ✅ Mobile buttons: 4 columns, no overflow */}
          <div className="grid grid-cols-4 gap-2 w-full md:w-auto md:flex md:items-center md:gap-2">
            <Button
              variant="outline"
              onClick={() => setShowPrintPreview(true)}
              disabled={!isValid}
              className="px-2 text-[11px] sm:text-sm"
            >
              {/* Icon hidden on mobile (allowed) */}
              <Printer className="w-4 h-4 mr-2 hidden sm:inline-block" />
              Preview
            </Button>

            <Button
              variant="outline"
              onClick={() => setShowAccDialog(true)}
              disabled={sending}
              className="px-2 text-[11px] sm:text-sm"
            >
              Acc dets
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                saveDraft({
                  date,
                  branch,
                  handledBy,
                  clientName,
                  clientAddress,
                  clientPhone,
                  clientEmail,
                  clientId,
                  bankName,
                  accountNumber,
                  accountName,
                  items,
                  receiptDiscountValue,
                  receiptDiscountType,
                  vatPercent,
                  amountReceived,
                  paymentMethod,
                  paymentSplits,
                  reference,
                  status,
                  amountInWords,
                })
                toast({ title: "Draft saved successfully" })
              }}
              disabled={!clientName && items.length === 0}
              className="px-2 text-[11px] sm:text-sm"
            >
              Save Draft
            </Button>

            <Button
              className="bg-[#7C3AED] hover:bg-[#7C3AED]/90 px-2 text-[11px] sm:text-sm"
              disabled={!isValid || sending}
              onClick={async () => {
                try {
                  setSending(true)
                  const payload = {
                    date,
                    clientName,
                    clientAddress,
                    clientPhone,
                    clientEmail,
                    clientId,
                    bankName,
                    accountNumber,
                    accountName,
                    items,
                    subtotal: totals.subtotal,
                    discount: totals.discount,
                    vat: totals.vat,
                    total: totals.total,
                    amountReceived,
                    paymentMethod,
                    paymentSplits,
                    reference,
                    status,
                    amountInWords,
                  }

                  if (editingId) {
                    await updateReceipt(editingId, payload)
                    toast({ title: "Receipt updated on Receipt History" })
                    resetForm()
                    router.push("/receipts")
                  } else {
                    const { receiptNo } = await createReceipt(payload)
                    setReceiptNo(receiptNo)
                    toast({
                      title: "Receipt saved to Receipt History",
                      description: `Receipt No: ${receiptNo}`,
                    })
                    resetForm()
                  }
                } catch (err: any) {
                  toast({
                    title: "Failed to save",
                    description: err?.message || "Please try again",
                    variant: "destructive",
                  })
                } finally {
                  setSending(false)
                }
              }}
            >
              {sending ? "Sending…" : "Save & Send"}
            </Button>
          </div>
        </div>
      </div>

      {/* ✅ NEW: Account Details Dialog */}
      <Dialog open={showAccDialog} onOpenChange={setShowAccDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Account Details (optional)</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank Name</Label>
              <Input
                id="bankName"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="e.g. GTBank"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input
                id="accountNumber"
                inputMode="numeric"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="e.g. 0123456789"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountName">Account Name</Label>
              <Input
                id="accountName"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="e.g. SUNNYROB AUTOMOBILES LTD"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowAccDialog(false)}>
                Done
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Print Preview Dialog */}
      <PrintPreviewDialog
        open={showPrintPreview}
        onOpenChange={setShowPrintPreview}
        receipt={{
          receiptNo: receiptNo || "BF-2025-000123",
          date,
          branch,
          handledBy,
          clientName,
          clientAddress,
          clientPhone,
          clientEmail,
          clientId,
          bankName,
          accountNumber,
          accountName,
          items,
          totals,
          amountReceived,
          paymentMethod,
          reference,
          status,
          amountInWords,
        }}
        settings={settings}
      />

      {/* Restore Draft Dialog */}
      <Dialog open={showRestoreDraft} onOpenChange={setShowRestoreDraft}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore Draft?</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">You have an unsaved draft. Would you like to restore it?</p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowRestoreDraft(false)}>
              Dismiss
            </Button>
            <Button onClick={restoreDraft} className="bg-[#7C3AED] hover:bg-[#7C3AED]/90">
              Restore
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
