export interface Receipt {
  id: string
  receiptNo: string
  date: string
  branch: string
  handledBy: string
  clientName: string
  clientAddress: string
  clientPhone: string
  clientEmail: string
  clientId: string
  items: LineItem[]
  receiptDiscountValue: number
  receiptDiscountType: "percent" | "amount"
  vatPercent: number
  amountReceived: number
  paymentMethod: string
  paymentSplits: PaymentSplit[]
  reference: string
  status: "Paid" | "Part-Paid" | "Unpaid"
  amountInWords: string
  createdAt: string
  updatedAt: string
}

export interface Settings {
  businessName: string
  logoText: string
  branches: string[]
  staff: string[]
  defaultVatPercent: number
  currency: string
  receiptPrefix: string
  startingCounter: number
  serviceCatalog: Array<{ name: string; defaultPrice: number }>
  emailEnabled: boolean
  smsEnabled: boolean
}

import type { LineItem, PaymentSplit } from "./totals"

export function saveDraft(receipt: Partial<Receipt>): void {
  localStorage.setItem(
    "myproof_draft",
    JSON.stringify({
      ...receipt,
      updatedAt: new Date().toISOString(),
    }),
  )
}

export function loadDraft(): Partial<Receipt> | null {
  const draft = localStorage.getItem("myproof_draft")
  return draft ? JSON.parse(draft) : null
}

export function clearDraft(): void {
  localStorage.removeItem("myproof_draft")
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem("myproof_settings", JSON.stringify(settings))
}

export function loadSettings(): Settings {
  const settings = localStorage.getItem("myproof_settings")
  return settings
    ? JSON.parse(settings)
    : {
        businessName: "Sunnyrob Automobiles",
        logoText: "Sunnyrob Automobiles",
        branches: ["Lekki", "VI", "Ikoyi"],
        staff: ["Jane Doe", "Emeka Obi"],
        defaultVatPercent: 0,
        currency: "NGN",
        receiptPrefix: "BF-",
        startingCounter: 1,
        serviceCatalog: [
          { name: "Consultation", defaultPrice: 15000 },
          { name: "Microneedling", defaultPrice: 45000 },
          { name: "PRX-T33", defaultPrice: 65000 },
          { name: "Brightening Facial", defaultPrice: 35000 },
          { name: "Sunscreen", defaultPrice: 8000 },
          { name: "Teen Derm Hydra", defaultPrice: 25000 },
          { name: "Mela B3 Serum", defaultPrice: 12000 },
          { name: "Brightening Foam", defaultPrice: 6000 },
        ],
        emailEnabled: true,
        smsEnabled: true,
      }
}

export function saveReceipt(receipt: Receipt): void {
  const receipts = getReceipts()
  const existingIndex = receipts.findIndex((r) => r.id === receipt.id)

  if (existingIndex >= 0) {
    receipts[existingIndex] = { ...receipt, updatedAt: new Date().toISOString() }
  } else {
    const newReceipt = {
      ...receipt,
      id: receipt.id || Date.now().toString(),
      receiptNo: receipt.receiptNo || generateReceiptNo(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    receipts.push(newReceipt)
  }

  localStorage.setItem("myproof_receipts", JSON.stringify(receipts))
}

export function getReceipts(): Receipt[] {
  const receipts = localStorage.getItem("myproof_receipts")
  return receipts ? JSON.parse(receipts) : getMockReceipts()
}

export function deleteReceipt(id: string): void {
  const receipts = getReceipts().filter((r) => r.id !== id)
  localStorage.setItem("myproof_receipts", JSON.stringify(receipts))
}

export function generateReceiptNo(): string {
  const settings = loadSettings()
  const receipts = getReceipts()
  const year = new Date().getFullYear()
  const nextNumber = receipts.length + settings.startingCounter
  return `${settings.receiptPrefix}${year}-${nextNumber.toString().padStart(6, "0")}`
}

export function getDrafts(): Array<Partial<Receipt> & { draftId: string; updatedAt: string }> {
  const drafts = localStorage.getItem("myproof_drafts")
  return drafts ? JSON.parse(drafts) : []
}

export function saveDraftWithId(draft: Partial<Receipt>): string {
  const drafts = getDrafts()
  const draftId = Date.now().toString()
  const newDraft = {
    ...draft,
    draftId,
    updatedAt: new Date().toISOString(),
  }
  drafts.push(newDraft)
  localStorage.setItem("myproof_drafts", JSON.stringify(drafts))
  return draftId
}

export function deleteDraft(draftId: string): void {
  const drafts = getDrafts().filter((d) => d.draftId !== draftId)
  localStorage.setItem("myproof_drafts", JSON.stringify(drafts))
}

function getMockReceipts(): Receipt[] {
  return [
    {
      id: "1",
      receiptNo: "BF-2025-000001",
      date: "2025-01-15T10:30:00",
      branch: "Lekki",
      handledBy: "Jane Doe",
      clientName: "Adaora Okafor",
      clientAddress: "15 Victoria Island, Lagos",
      clientPhone: "+234 803 123 4567",
      clientEmail: "adaora@example.com",
      clientId: "MRN001",
      items: [
        {
          id: "1",
          description: "Consultation",
          qty: 1,
          unitPrice: 15000,
          discountType: "percent",
          discountValue: 0,
          amount: 15000,
        },
        {
          id: "2",
          description: "Microneedling",
          qty: 1,
          unitPrice: 45000,
          discountType: "percent",
          discountValue: 10,
          amount: 40500,
        },
      ],
      receiptDiscountValue: 0,
      receiptDiscountType: "percent",
      vatPercent: 0,
      amountReceived: 55500,
      paymentMethod: "Transfer",
      paymentSplits: [],
      reference: "TXN123456789",
      status: "Paid",
      amountInWords: "fifty five thousand five hundred naira only",
      createdAt: "2025-01-15T10:30:00.000Z",
      updatedAt: "2025-01-15T10:30:00.000Z",
    },
    {
      id: "2",
      receiptNo: "BF-2025-000002",
      date: "2025-01-16T14:15:00",
      branch: "VI",
      handledBy: "Emeka Obi",
      clientName: "Funmi Adeleke",
      clientAddress: "22 Ikoyi Road, Lagos",
      clientPhone: "+234 807 987 6543",
      clientEmail: "funmi@example.com",
      clientId: "MRN002",
      items: [
        {
          id: "1",
          description: "PRX-T33",
          qty: 1,
          unitPrice: 65000,
          discountType: "amount",
          discountValue: 5000,
          amount: 60000,
        },
      ],
      receiptDiscountValue: 0,
      receiptDiscountType: "percent",
      vatPercent: 0,
      amountReceived: 30000,
      paymentMethod: "Cash",
      paymentSplits: [],
      reference: "",
      status: "Part-Paid",
      amountInWords: "sixty thousand naira only",
      createdAt: "2025-01-16T14:15:00.000Z",
      updatedAt: "2025-01-16T14:15:00.000Z",
    },
    {
      id: "3",
      receiptNo: "BF-2025-000003",
      date: "2025-01-17T09:45:00",
      branch: "Ikoyi",
      handledBy: "Jane Doe",
      clientName: "Chidi Okwu",
      clientAddress: "8 Lekki Phase 1, Lagos",
      clientPhone: "+234 901 234 5678",
      clientEmail: "",
      clientId: "",
      items: [
        {
          id: "1",
          description: "Brightening Facial",
          qty: 2,
          unitPrice: 35000,
          discountType: "percent",
          discountValue: 0,
          amount: 70000,
        },
        {
          id: "2",
          description: "Sunscreen",
          qty: 1,
          unitPrice: 8000,
          discountType: "percent",
          discountValue: 0,
          amount: 8000,
        },
      ],
      receiptDiscountValue: 5,
      receiptDiscountType: "percent",
      vatPercent: 0,
      amountReceived: 0,
      paymentMethod: "POS",
      paymentSplits: [],
      reference: "",
      status: "Unpaid",
      amountInWords: "seventy four thousand one hundred naira only",
      createdAt: "2025-01-17T09:45:00.000Z",
      updatedAt: "2025-01-17T09:45:00.000Z",
    },
  ]
}

export function exportToCSV(receipts: Receipt[]): void {
  const headers = [
    "Receipt No",
    "Date",
    "Client Name",
    "Branch",
    "Payment Method",
    "Status",
    "Total (₦)",
    "Staff",
    "Phone",
    "Email",
  ]

  const rows = receipts.map((receipt) => [
    receipt.receiptNo,
    new Date(receipt.date).toLocaleDateString(),
    receipt.clientName,
    receipt.branch,
    receipt.paymentMethod,
    receipt.status,
    receipt.items.reduce((sum, item) => sum + item.amount, 0).toString(),
    receipt.handledBy,
    receipt.clientPhone,
    receipt.clientEmail,
  ])

  const csvContent = [headers, ...rows].map((row) => row.map((field) => `"${field}"`).join(",")).join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", `receipts-${new Date().toISOString().split("T")[0]}.csv`)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
