"use client"

import { Loader2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <div className="rounded-2xl border border-border bg-background p-4 md:p-6">
        {/* Filters skeleton (top row) */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Receipt No.</th>
                <th className="px-3 py-2 text-left font-medium">Date</th>
                <th className="px-3 py-2 text-left font-medium">Client</th>
                <th className="px-3 py-2 text-left font-medium">Method</th>
                <th className="px-3 py-2 text-left font-medium">Status</th>
                <th className="px-3 py-2 text-left font-medium">Total (₦)</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>

            {/* 👇 This is the exact area you highlighted */}
            <tbody>
              <tr>
                <td colSpan={7} className="px-3 py-10">
                  <div className="flex items-center justify-center text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading receipts…
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer / pagination skeleton */}
        <div className="flex items-center justify-between pt-4">
          <Skeleton className="h-8 w-28" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-20" />
          </div>
        </div>
      </div>
    </div>
  )
}
