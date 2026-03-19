"use client"

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Mail, MessageCircle, X, Download } from "lucide-react"
import { formatCurrencyNGN } from "@/lib/currency"
import { computeTotals, type Receipt } from "@/lib/totals"
import Image from "next/image"
import { loadSettings } from "@/lib/storage"

import React, { useRef } from "react"

// --- keep WhatsApp + Gmail web helpers you already have ---
import { openGmailComposeSameTab, openWhatsAppWithText } from "@/lib/share"

// OPTIONAL: if you still want PNG share later
// import { elementToImageFile } from "@/lib/image"

interface RightDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  receipt: Receipt | null
}

export function RightDrawer({ open, onOpenChange, receipt }: RightDrawerProps) {
  if (!receipt) return null

  const settings = loadSettings()

  // area that would be snapshotted if you later re-enable PNG share
  const shareAreaRef = useRef<HTMLDivElement>(null)

  // ---------- Prefer backend-saved numbers; otherwise recompute with safe fallback ----------
  const isNum = (v: any) => typeof v === "number" && Number.isFinite(v)

  const savedTotalsAvailable = isNum((receipt as any).total) && isNum((receipt as any).subtotal)
  let totals: { subtotal: number; discount: number; vat: number; total: number }

  if (savedTotalsAvailable) {
    totals = {
      subtotal: (receipt as any).subtotal,
      discount: isNum((receipt as any).discount) ? (receipt as any).discount : 0,
      vat: isNum((receipt as any).vat) ? (receipt as any).vat : 0,
      total: (receipt as any).total,
    }
  } else {
    const computed = computeTotals(
      receipt.items,
      receipt.receiptDiscountValue,
      receipt.receiptDiscountType,
      receipt.vatPercent,
    )

    const derivedSubtotal = (receipt.items || []).reduce((sum, it: any) => {
      const byAmount = Number(it?.amount ?? 0)
      const byCalc = Number(it?.qty ?? 0) * Number(it?.unitPrice ?? 0)
      return sum + (isFinite(byAmount) && byAmount > 0 ? byAmount : byCalc)
    }, 0)

    const needFallback = !isFinite(Number(computed.total)) || (Number(computed.total) <= 0 && derivedSubtotal > 0)

    if (needFallback) {
      const discType = receipt.receiptDiscountType || "percent"
      const discVal = Number(receipt.receiptDiscountValue || 0)
      const vatPct = Number(receipt.vatPercent || 0)

      const discount = discType === "percent" ? (derivedSubtotal * discVal) / 100 : discVal
      const base = Math.max(0, derivedSubtotal - discount)
      const vat = (vatPct / 100) * base
      const total = Math.max(0, base + vat)

      totals = { subtotal: derivedSubtotal, discount, vat, total }
    } else {
      totals = computed
    }
  }
  // ------------------------------------------------------------------------------------------

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Paid":
        return "bg-[#06B6D4]/10 text-[#06B6D4] border-[#06B6D4]/20"
      case "Part-Paid":
        return "bg-amber-100 text-amber-800 border-amber-200"
      case "Unpaid":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return ""
    }
  }

  // ---- UA detection (simple & local)
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : ""
  const isIOS = /iP(hone|od|ad)/i.test(ua)
  const isAndroid = /Android/i.test(ua)

  // ✅ NEW: Bank details presence
  const hasBankDetails =
    Boolean((receipt as any).bankName?.trim?.()) ||
    Boolean((receipt as any).accountNumber?.trim?.()) ||
    Boolean((receipt as any).accountName?.trim?.())

  // ---- Build your approved text summary
  const buildTextSummary = () => {
    const lines: string[] = []
    lines.push("-----------------------------------")
    lines.push("Sunnyrob Automobiles")
    lines.push("RECEIPT SUMMARY")
    lines.push("-----------------------------------")
    lines.push(`Receipt No: ${receipt.receiptNo || "-"}`)
    lines.push(`Date: ${new Date(receipt.date).toLocaleString()}`)
    lines.push(`Client: ${receipt.clientName || "-"}`)
    lines.push(`Payment Method: ${receipt.paymentMethod || "-"}`)
    lines.push("-----------------------------------")
    lines.push("Items:")
    receipt.items.forEach((it: any, idx: number) => {
      const amt = it.amount ?? (Number(it.qty || 0) * Number(it.unitPrice || 0))
      lines.push(`${idx + 1}. ${it.description || "-"} - ${formatCurrencyNGN(amt)}`)
    })
    lines.push("-----------------------------------")
    lines.push(`Subtotal: ${formatCurrencyNGN(totals.subtotal)}`)
    lines.push(`Discount: ${formatCurrencyNGN(totals.discount || 0)}`)
    lines.push(`Total Amount: ${formatCurrencyNGN(totals.total)}`)

    // ✅ NEW: include bank details (only if present)
    if (hasBankDetails) {
      lines.push("-----------------------------------")
      lines.push("ACCOUNT DETAILS:")
      if ((receipt as any).bankName) lines.push(`Bank: ${(receipt as any).bankName}`)
      if ((receipt as any).accountNumber) lines.push(`Account No: ${(receipt as any).accountNumber}`)
      if ((receipt as any).accountName) lines.push(`Account Name: ${(receipt as any).accountName}`)
    }

    lines.push("-----------------------------------")
    lines.push("For enquiries call: 07068808012")
    lines.push("Thank you for doing business with us!")
    return lines.join("\n")
  }

  // --- mailto helper (opens the OS default mail app; works on iOS & Android) ---
  const openMailto = ({ to, subject, body }: { to?: string; subject?: string; body?: string }) => {
    const enc = encodeURIComponent
    // Ensure CRLF newlines for better compatibility
    const normBody = (body || "").replace(/\n/g, "\r\n")
    const mailto =
      `mailto:${to ? enc(to) : ""}` +
      `?${subject ? `subject=${enc(subject)}` : ""}${subject && normBody ? "&" : ""}${normBody ? `body=${enc(normBody)}` : ""}`

    // Use location.href (not window.open) so the OS/app handler catches it on mobile
    window.location.href = mailto
  }

  // =========================
  // EMAIL SHARE (ONE BUTTON)
  // =========================
  const handleEmailShare = () => {
    const subject = `Receipt ${receipt.receiptNo || ""} – ${settings?.businessName || "MyProof"}`
    const bodyText = buildTextSummary()
    const to = (receipt.clientEmail || "").trim()

    if (isIOS || isAndroid) {
      // Mobile: open the default mail app (Gmail/Apple Mail/etc.) directly
      openMailto({ to, subject, body: bodyText })
      return
    }

    // Desktop: keep Gmail web compose (same page)
    openGmailComposeSameTab({ to, subject, body: bodyText })
  }

  // WhatsApp share: text-only (stable everywhere)
  const handleWhatsAppShare = () => {
    const text = buildTextSummary()
    openWhatsAppWithText(text)
  }

  // PDF export (unchanged)
  const pdfMoney = (n: number) =>
    `NGN ${Number(n || 0).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const downloadPdf = async () => {
    const [{ jsPDF }, autoTableMod] = await Promise.all([import("jspdf"), import("jspdf-autotable")])
    const autoTable = (autoTableMod as any).default

    const fetchDataUrl = async (path: string) => {
      const res = await fetch(encodeURI(path))
      if (!res.ok) throw new Error(`fetch failed: ${path}`)
      const blob = await res.blob()
      const reader = new FileReader()
      return await new Promise<string>((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(blob)
      })
    }

    const tryLoadLogo = async () => {
      const candidates = ["/Doubles-Logo.png"]
      for (const p of candidates) {
        try {
          const dataUrl = await fetchDataUrl(p)
          const fmt = p.toLowerCase().endsWith(".jpg") || p.toLowerCase().endsWith(".jpeg") ? "JPEG" : "PNG"
          return { dataUrl, fmt: fmt as "PNG" | "JPEG" }
        } catch {}
      }
      return null
    }

    const doc = new jsPDF({ unit: "pt" })
    const margin = 48
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const contentWidth = pageWidth - margin * 2
    let y = margin

    try {
      const logo = await tryLoadLogo()
      if (logo) {
        const logoW = 140
        const logoH = 40
        doc.addImage(logo.dataUrl, logo.fmt, margin, y - 12, logoW, logoH)
        y += logoH + 8
      }
    } catch {}

    doc.setFont("helvetica", "bold")
    doc.setFontSize(20)
    doc.text("Receipt", margin, y)
    y += 28

    doc.setFont("helvetica", "normal")
    doc.setFontSize(11)
    ;[
      `Receipt No: ${receipt.receiptNo || "-"}`,
      `Date: ${new Date(receipt.date).toLocaleString()}`,
      `Client: ${receipt.clientName || "-"}`,
      `Status: ${receipt.status || "-"}`,
    ].forEach((l) => {
      doc.text(l, margin, y)
      y += 16
    })

    // ✅ NEW: Bank details block (only if present)
    if (hasBankDetails) {
      y += 6
      doc.setFont("helvetica", "bold")
      doc.text("Account Details:", margin, y)
      y += 16
      doc.setFont("helvetica", "normal")
      if ((receipt as any).bankName) {
        doc.text(`Bank: ${(receipt as any).bankName}`, margin, y)
        y += 16
      }
      if ((receipt as any).accountNumber) {
        doc.text(`Account No: ${(receipt as any).accountNumber}`, margin, y)
        y += 16
      }
      if ((receipt as any).accountName) {
        doc.text(`Account Name: ${(receipt as any).accountName}`, margin, y)
        y += 16
      }
    }

    y += 6

    autoTable(doc, {
      startY: y,
      head: [["Description", "Qty", "Amount"]],
      body: receipt.items.map((it: any) => [
        it.description || "",
        String(it.qty ?? 0),
        pdfMoney(Number(it.amount ?? 0) || Number(it.qty || 0) * Number(it.unitPrice || 0)),
      ]),
      styles: { font: "helvetica", fontSize: 10, cellPadding: 6 },
      headStyles: { fillColor: [245, 245, 245], textColor: 0, halign: "left" },
      columnStyles: { 1: { halign: "right", cellWidth: 60 }, 2: { halign: "right", cellWidth: 120 } },
      theme: "grid",
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
    })
    y = (doc as any).lastAutoTable.finalY + 18

    const totalsRows: Array<[string, string]> = [
      ["Subtotal:", pdfMoney(totals.subtotal)],
      ...(totals.discount > 0 ? [["Discount:", `- ${pdfMoney(totals.discount)}`]] : []),
      ...(totals.vat > 0 ? [["VAT:", pdfMoney(totals.vat)]] : []),
      ["Total:", pdfMoney(totals.total)],
      ["Amount Received:", pdfMoney(receipt.amountReceived || 0)],
      ["Balance:", pdfMoney((totals.total || 0) - (receipt.amountReceived || 0))],
    ]

    const totalsTableWidth = Math.min(320, contentWidth)
    autoTable(doc, {
      startY: y,
      head: [["", ""]],
      body: totalsRows,
      styles: { font: "helvetica", fontSize: 11, cellPadding: 6 },
      theme: "plain",
      columnStyles: { 0: { halign: "left" }, 1: { halign: "right" } },
      margin: { left: pageWidth - margin - totalsTableWidth, right: margin },
      tableWidth: totalsTableWidth,
      didParseCell: (data: any) => {
        if (data.section === "body" && totalsRows[data.row.index][0] === "Total:") {
          data.cell.styles.fontStyle = "bold"
        }
      },
    })
    y = (doc as any).lastAutoTable.finalY + 18

    if (receipt.amountInWords) {
      doc.setFont("helvetica", "bold")
      doc.setFontSize(12)
      doc.text("Amount in Words:", margin, y)
      y += 16
      doc.setFont("helvetica", "normal")
      const text = doc.splitTextToSize(receipt.amountInWords.toLowerCase(), contentWidth)
      doc.text(text, margin, y)
      y += text.length * 14
    }

    const sigTop = Math.max(y + 40, pageHeight - margin - 90)

    // ✅ ADDED: Bottom-left contact details (matches the blank circled area)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(11)
    doc.text("Phone: 07068808012", margin, sigTop)
    doc.text("Email: salawusaheed5@gmail.com", margin, sigTop + 16)

    const sigBlockWidth = 240
    const sigX = pageWidth - margin - sigBlockWidth
    let sy = sigTop

    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text("Sunnyrob Automobiles", sigX + sigBlockWidth / 2, sy, { align: "center" })
    sy += 8

    doc.setDrawColor(160)
    doc.line(sigX, sy, sigX + sigBlockWidth, sy)
    sy += 16

    doc.setFont("helvetica", "normal")
    doc.setFontSize(11)
    doc.text("For: Sunnyrob Automobiles", sigX + sigBlockWidth / 2, sy, { align: "center" })

    const filename = `Receipt_${receipt.receiptNo || "myproof"}.pdf`
    doc.save(filename)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="h-full w-full sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl overflow-y-auto p-0"
      >
        <SheetHeader className="sticky top-0 z-10 bg-background border-b px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <SheetTitle className="text-base font-semibold">Receipt Details</SheetTitle>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:inline">Share to:</span>

              <Button variant="ghost" size="icon" aria-label="Share via email" onClick={handleEmailShare} className="h-8 w-8">
                <Mail className="h-4 w-4" />
              </Button>

              <Button variant="ghost" size="icon" aria-label="Share via WhatsApp" onClick={handleWhatsAppShare} className="h-8 w-8">
                <MessageCircle className="h-4 w-4" />
              </Button>

              <Button variant="ghost" size="icon" aria-label="Download as PDF" onClick={downloadPdf} className="h-8 w-8">
                <Download className="h-4 w-4" />
              </Button>

              <SheetClose asChild>
                <Button variant="ghost" size="icon" aria-label="Close" className="h-8 w-8">
                  <X className="h-4 w-4" />
                </Button>
              </SheetClose>
            </div>
          </div>
        </SheetHeader>

        {/* This wrapper is what gets snapshotted for PNG (if you re-enable later) */}
        <div ref={shareAreaRef} className="px-6 py-6 bg-white">
          {/* Header (logo + meta) */}
          <div className="text-center mb-6">
            <div className="flex justify-center">
              <img
                src="/Doubles-Logo.png" /* canonical; keep the file as well */
                onError={(e) => {
                  // fallbacks for legacy paths/casing/spaces
                  const img = e.currentTarget as HTMLImageElement
                  const fallbacks = [
                    "/logo.png",
                    "/logo.png",
                    "/logo.png",
                  ]
                  const next = fallbacks.shift()
                  if (next) img.src = next
                }}
                alt={settings?.businessName || "Sunnyrob Automobiles"}
                width={200}
                height={48}
                style={{ height: 48, width: "auto" }}
                crossOrigin="anonymous"
                decoding="sync"
                loading="eager"
              />
            </div>
            <div className="text-sm mt-2">
              <div>Receipt No: {receipt.receiptNo}</div>
              <div>Date: {new Date(receipt.date).toLocaleString()}</div>
              <div>Branch: {receipt.branch}</div>
              <div className="mt-1">
                <Badge className={getStatusColor(receipt.status)}>{receipt.status}</Badge>
              </div>
            </div>
          </div>

          {/* Client Info */}
          <div className="mb-6">
            <div className="font-semibold">Client&apos;s Name &amp; Address:</div>
            <div>{receipt.clientName}</div>
            {receipt.clientAddress && <div>{receipt.clientAddress}</div>}
            {receipt.clientPhone && <div>Phone: {receipt.clientPhone}</div>}
            {receipt.clientEmail && <div>Email: {receipt.clientEmail}</div>}
            {receipt.clientId && <div>Client ID / MRN: {receipt.clientId}</div>}
          </div>

          {/* ✅ NEW: Account Details section */}
          {hasBankDetails && (
            <div className="mb-6">
              <div className="font-semibold">Account Details:</div>
              {(receipt as any).bankName && <div>Bank: {(receipt as any).bankName}</div>}
              {(receipt as any).accountNumber && <div>Account No: {(receipt as any).accountNumber}</div>}
              {(receipt as any).accountName && <div>Account Name: {(receipt as any).accountName}</div>}
            </div>
          )}

          {/* Items Table */}
          <div className="border rounded-lg overflow-hidden overflow-x-auto mb-6">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="text-xs w-14">S/N</TableHead>
                  <TableHead className="text-xs">DESCRIPTION</TableHead>
                  <TableHead className="text-xs text-right w-20">QTY</TableHead>
                  <TableHead className="text-xs text-right w-36">AMOUNT (₦)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receipt.items.map((item, idx) => (
                  <TableRow key={item.id ?? idx}>
                    <TableCell className="text-sm">{idx + 1}</TableCell>
                    <TableCell className="text-sm">{item.description}</TableCell>
                    <TableCell className="text-sm text-right">{item.qty}</TableCell>
                    <TableCell className="text-sm text-right">
                      {formatCurrencyNGN(item.amount ?? (Number(item.qty || 0) * Number(item.unitPrice || 0)))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Totals */}
          <div className="mb-6">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatCurrencyNGN(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between">
                <span>Discount:</span>
                <span>-{formatCurrencyNGN(totals.discount)}</span>
              </div>
            )}
            {totals.vat > 0 && (
              <div className="flex justify-between">
                <span>VAT/TAX:</span>
                <span>{formatCurrencyNGN(totals.vat)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>TOTAL:</span>
              <span>{formatCurrencyNGN(totals.total)}</span>
            </div>
          </div>

          {/* Amount in Words */}
          {receipt.amountInWords && (
            <div className="mb-6">
              <div className="font-semibold">Amount in Words:</div>
              <div className="capitalize">{receipt.amountInWords}</div>
            </div>
          )}

          {/* Payment Info */}
          <div className="mb-6">
            <div className="flex items-center gap-4 mb-2">
              <span className="font-semibold">Mode of Payment:</span>
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span>Cheque ☐</span>
                <span>Cash ☐</span>
                <span>Transfer ☐</span>
                <span>POS ☐</span>
              </div>
            </div>
            <div>Selected: {receipt.paymentMethod}</div>
            {receipt.reference && <div>Reference: {receipt.reference}</div>}
          </div>

          {/* Signature */}
          <div className="mt-12 flex justify-end">
            <div className="text-center">
              <div className="h-10 flex items-end justify-center">
                <div className="font-semibold uppercase tracking-wider">
                  {settings?.signatureRight || "Sunnyrob Automobiles"}
                </div>
              </div>
              <div className="border-t border-gray-400 pt-2">
                <div>For: {settings?.businessName || "Sunnyrob Automobiles"}</div>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
