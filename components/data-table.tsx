"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation" // ⬅️ NEW
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, Download, MoreHorizontal, Eye, Edit, Loader2 } from "lucide-react" // ⬅️ UPDATED (Loader2)
import { formatCurrencyNGN } from "@/lib/currency"
import { exportToCSV } from "@/lib/storage"
import { useToast } from "@/hooks/use-toast"
import { RightDrawer } from "@/components/right-drawer"
import { listReceipts, type ReceiptRow } from "@/lib/backend"
import { computeTotals } from "@/lib/totals" // ⬅️ NEW

export function DataTable() {
  const { toast } = useToast()
  const router = useRouter() // ⬅️ NEW

  const [receipts, setReceipts] = useState<ReceiptRow[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("All Status")
  const [methodFilter, setMethodFilter] = useState("All Methods")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)

  const [showDrawer, setShowDrawer] = useState(false)
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptRow | null>(null)

  const [loading, setLoading] = useState<boolean>(true) // ⬅️ NEW

  useEffect(() => {
    (async () => {
      try {
        setLoading(true) // ⬅️ NEW
        const rows = await listReceipts()
        setReceipts(rows)
      } catch {
        toast({ title: "Failed to load receipts", variant: "destructive" })
      } finally {
        setLoading(false) // ⬅️ NEW
      }
    })()
  }, [toast])

  const filteredReceipts = useMemo(() => {
    return receipts
      .filter((r) => {
        const term = search.toLowerCase()
        const matchesSearch =
          (r.receiptNo || "").toLowerCase().includes(term) ||
          (r.clientName || "").toLowerCase().includes(term) ||
          (r.reference || "").toLowerCase().includes(term)

        const matchesStatus = statusFilter === "All Status" || r.status === statusFilter
        const matchesMethod = methodFilter === "All Methods" || r.paymentMethod === methodFilter

        const dateOk =
          (!fromDate || new Date(r.date) >= new Date(fromDate)) &&
          (!toDate || new Date(r.date) <= new Date(toDate))

        return matchesSearch && matchesStatus && matchesMethod && dateOk
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [receipts, search, statusFilter, methodFilter, fromDate, toDate])

  const totalPages = Math.max(1, Math.ceil(filteredReceipts.length / pageSize))
  const paginatedReceipts = filteredReceipts.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  useEffect(() => {
    setCurrentPage(1)
  }, [search, statusFilter, methodFilter, fromDate, toDate, pageSize])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Paid":
        return "bg-emerald-100 text-emerald-700"
      case "Part-Paid":
        return "bg-amber-100 text-amber-700"
      case "Unpaid":
        return "bg-rose-100 text-rose-700"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const handleView = (receipt: ReceiptRow) => {
    setSelectedReceipt(receipt)
    setShowDrawer(true)
  }

  // ⬇️ UPDATED: navigate to the form page and anchor to #new
  const handleEdit = (receipt: ReceiptRow) => {
    localStorage.setItem("myproof_edit_receipt", JSON.stringify(receipt))
    router.push("/#new")
  }

  const handleExportCSV = () => {
    exportToCSV(filteredReceipts as any)
    toast({ title: "CSV exported", description: `Exported ${filteredReceipts.length} receipts` })
  }

  // ⬅️ NEW: prefer saved total; fallback to recompute so discount/VAT are included
  const displayTotal = (r: ReceiptRow) => {
    const hasSavedTotal = typeof (r as any).total === "number" && !Number.isNaN((r as any).total)
    if (hasSavedTotal) return (r as any).total
    const t = computeTotals(
      (r.items as any) || [],
      (r as any).receiptDiscountValue ?? 0,
      ((r as any).receiptDiscountType as any) || "percent",
      (r as any).vatPercent ?? 0
    )
    return t.total
  }

  return (
    <>
      <Card className="border-0 rounded-none shadow-none md:border md:rounded-2xl md:shadow-sm md:border-neutral-200">
        <CardContent className="p-0 md:p-6 space-y-4">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 left-3 text-muted-foreground" />
              <Input
                placeholder="Search receipt no. or client"
                className="pl-9 w-full"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["All Status", "Paid", "Part-Paid", "Unpaid"].map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={methodFilter} onValueChange={setMethodFilter}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["All Methods", "Cash", "Transfer", "POS", "Cheque", "Mixed"].map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3">
            <Input
              type="date"
              placeholder="From Date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full"
            />
            <Input
              type="date"
              placeholder="To Date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full"
            />
            <Button onClick={handleExportCSV} className="justify-center w-full md:w-auto">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>

          {/* Table */}
          <div className="bg-transparent border-0 rounded-none shadow-none md:bg-card md:border md:rounded-xl md:shadow-sm overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Receipt No.</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total (₦)</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedReceipts.map((receipt) => (
                  <TableRow key={receipt.id}>
                    <TableCell className="font-mono text-sm">{receipt.receiptNo}</TableCell>
                    <TableCell>{new Date(receipt.date).toLocaleDateString()}</TableCell>
                    <TableCell>{receipt.clientName}</TableCell>
                    <TableCell>{receipt.paymentMethod}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(receipt.status)}>{receipt.status}</Badge>
                    </TableCell>
                    <TableCell>
                      {formatCurrencyNGN(displayTotal(receipt))}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Button variant="ghost" size="sm" onClick={() => handleView(receipt)}>
                          <Eye className="w-4 h-4 mr-2" />
                          Show
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(receipt)}>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}

                {/* ⬇️ NEW: loading row in the exact empty area */}
                {paginatedReceipts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      {loading ? (
                        <div className="flex items-center justify-center">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Loading receipts…
                        </div>
                      ) : (
                        "No receipts found matching your filters"
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Show</span>
              <Select value={pageSize.toString()} onValueChange={(value) => setPageSize(Number(value))}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[10, 20, 50, 100].map((n) => (
                    <SelectItem key={n} value={n.toString()}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-sm text-muted-foreground">of {filteredReceipts.length} results</span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Right Drawer */}
      <RightDrawer open={showDrawer} onOpenChange={setShowDrawer} receipt={selectedReceipt} />
    </>
  )
}
