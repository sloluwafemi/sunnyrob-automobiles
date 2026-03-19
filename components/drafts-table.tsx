"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trash2 } from "lucide-react"
import { formatCurrencyNGN } from "@/lib/currency"
import { useToast } from "@/hooks/use-toast"

type DraftRow = {
  id: string
  createdAt: string
  updatedAt?: string
  clientName?: string
  items?: Array<{ amount?: number }>
}

const DRAFTS_KEY = "myproof_drafts_v2"

function readDrafts(): DraftRow[] {
  try {
    return JSON.parse(localStorage.getItem(DRAFTS_KEY) || "[]")
  } catch {
    return []
  }
}
function writeDrafts(list: DraftRow[]) {
  localStorage.setItem(DRAFTS_KEY, JSON.stringify(list))
}

export function DraftsTable() {
  const { toast } = useToast()
  const [drafts, setDrafts] = useState<DraftRow[]>([])

  useEffect(() => {
    setDrafts(readDrafts())
  }, [])

  const handleResume = (draft: DraftRow) => {
    localStorage.setItem("myproof_resume_draft", JSON.stringify(draft))
    document.getElementById("new")?.scrollIntoView({ behavior: "smooth" })
    toast({ title: "Draft loaded", description: "Continue editing in the New Receipt section" })
  }

  const handleDelete = (draftId: string) => {
    if (!confirm("Delete this draft?")) return
    const list = readDrafts().filter((d) => d.id !== draftId)
    writeDrafts(list)
    setDrafts(list)
    toast({ title: "Draft deleted" })
  }

  const getTotal = (draft: DraftRow) => {
    const items = draft.items || []
    return items.reduce((sum, it) => sum + (it.amount || 0), 0)
  }

  const formatRelativeTime = (ts?: string) => {
    if (!ts) return "—"
    const d = new Date(ts)
    const now = new Date()
    const diffH = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60))
    if (diffH < 1) return "Just now"
    if (diffH < 24) return `${diffH}h ago`
    const diffD = Math.floor(diffH / 24)
    if (diffD < 7) return `${diffD}d ago`
    return d.toLocaleDateString()
  }

  if (drafts.length === 0) {
    return (
      <Card className="rounded-2xl border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Draft Receipts</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-12">
          <p className="text-muted-foreground mb-4">No drafts yet</p>
          <Button
            onClick={() => document.getElementById("new")?.scrollIntoView({ behavior: "smooth" })}
            className="bg-[#7C3AED] hover:bg-[#7C3AED]/90"
          >
            Start a new receipt
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="rounded-2xl border-neutral-200">
      <CardHeader>
        <CardTitle className="text-lg font-medium">Draft Receipts</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Draft ID</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Total (₦)</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {drafts.map((draft) => (
                <TableRow key={draft.id}>
                  <TableCell className="font-mono text-sm">{draft.id.replace("draft_", "")}</TableCell>
                  <TableCell>{draft.clientName || <span className="text-muted-foreground">Unnamed client</span>}</TableCell>
                  <TableCell>{formatCurrencyNGN(getTotal(draft))}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm">{formatRelativeTime(draft.updatedAt || draft.createdAt)}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(draft.updatedAt || draft.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button size="sm" onClick={() => handleResume(draft)} className="bg-[#7C3AED] hover:bg-[#7C3AED]/90">
                        Resume
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(draft.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
