// lib/backend.ts
// Talk to your Google Apps Script web app without triggering CORS preflight.

export type LineItem = {
  id: string
  description: string
  qty: number
  unitPrice: number
  amount: number
}

export type PaymentSplit = {
  method: string
  amount: number
}

export type ReceiptPayload = {
  date: string
  clientName: string
  clientAddress?: string
  clientPhone?: string
  clientEmail?: string
  clientId?: string

  // ✅ NEW (bank details)
  bankName?: string
  accountNumber?: string
  accountName?: string

  items: LineItem[]
  subtotal: number
  discount: number
  vat: number
  total: number
  amountReceived: number
  paymentMethod: string
  paymentSplits: PaymentSplit[]
  reference?: string
  status: string
  amountInWords?: string
}

export type ReceiptRow = {
  id: string
  createdAt: string
  receiptNo: string
  date: string
  clientName: string
  clientAddress?: string
  clientPhone?: string
  clientEmail?: string
  clientId?: string

  // ✅ NEW (bank details)
  bankName?: string
  accountNumber?: string
  accountName?: string

  items: LineItem[]
  subtotal: number
  discount: number
  vat: number
  total: number
  amountReceived: number
  paymentMethod: string
  paymentSplits: PaymentSplit[]
  reference?: string
  status: string
  amountInWords?: string
}

const BASE = process.env.NEXT_PUBLIC_SHEETS_API_URL!
const KEY = process.env.NEXT_PUBLIC_SHEETS_API_KEY!

function u(params: Record<string, string>) {
  const qs = new URLSearchParams(params)
  return `${BASE}?${qs.toString()}`
}

async function parseJSON(res: Response) {
  const text = await res.text()
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`Bad JSON from Apps Script: ${text}`)
  }
}

/** CREATE */
export async function createReceipt(payload: ReceiptPayload) {
  const res = await fetch(u({ action: "create", key: KEY }), {
    method: "POST",
    // IMPORTANT: text/plain prevents CORS preflight
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({
      ...payload,
      // keep same field names the script expects
      itemsJSON: payload.items,
      paymentSplitsJSON: payload.paymentSplits,
    }),
  })

  const data = await parseJSON(res)
  if (!res.ok || !data.ok) {
    throw new Error(data?.error || `HTTP ${res.status}`)
  }
  return data as { ok: true; id: string; receiptNo: string }
}

/** UPDATE */
export async function updateReceipt(id: string, payload: ReceiptPayload) {
  const res = await fetch(u({ action: "update", id, key: KEY }), {
    method: "POST",
    headers: { "Content-Type": "text/plain" }, // no preflight
    body: JSON.stringify({
      ...payload,
      itemsJSON: payload.items,
      paymentSplitsJSON: payload.paymentSplits,
    }),
  })
  const data = await parseJSON(res)
  if (!res.ok || !data.ok) {
    throw new Error(data?.error || `HTTP ${res.status}`)
  }
  return data as { ok: true; id: string }
}

/** LIST */
export async function listReceipts(): Promise<ReceiptRow[]> {
  const res = await fetch(u({ action: "list", key: KEY }), { method: "GET" })
  const data = await parseJSON(res)
  if (!res.ok || !data.ok) {
    throw new Error(data?.error || `HTTP ${res.status}`)
  }

  // data.rows already matches our ReceiptRow shape (script parses JSON strings)
  return (data.rows || []) as ReceiptRow[]
}
