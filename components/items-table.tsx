"use client"
import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Plus, Trash2 } from "lucide-react"
import { formatCurrencyNGN } from "@/lib/currency"
import { computeLineAmount, type LineItem } from "@/lib/totals"

interface ItemsTableProps {
  items: LineItem[]
  onItemsChange: (items: LineItem[]) => void
  serviceCatalog: Array<{ name: string; defaultPrice: number }>
}

export function ItemsTable({ items, onItemsChange }: ItemsTableProps) {
  const [isAdding, setIsAdding] = useState(false)

  const addItem = async () => {
    setIsAdding(true)
    await new Promise((resolve) => setTimeout(resolve, 100))

    const newItem: LineItem = {
      id: Date.now().toString(),
      description: "",
      qty: 0,                 // ⬅️ start blank (shows placeholder "0")
      unitPrice: 0,
      discountType: "percent",
      discountValue: 0,
      amount: 0,
    }
    onItemsChange([...items, newItem])
    setIsAdding(false)
  }

  const removeItem = (id: string) => {
    onItemsChange(items.filter((item) => item.id !== id))
  }

  const updateItem = (id: string, updates: Partial<LineItem>) => {
    onItemsChange(
      items.map((item) => {
        if (item.id === id) {
          const updated = { ...item, ...updates }
          updated.amount = computeLineAmount(
            updated.qty,
            updated.unitPrice,
            updated.discountValue,
            updated.discountType,
          )
          return updated
        }
        return item
      }),
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-foreground">Line Items</h3>
        <Button
          onClick={addItem}
          size="sm"
          className="bg-[#7C3AED] hover:bg-[#7C3AED]/90 text-white rounded-full px-3"
          disabled={isAdding}
        >
          {isAdding ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
          ) : (
            <Plus className="w-4 h-4 mr-2" />
          )}
          Add Row
        </Button>
      </div>

      <div className="border border-border rounded-xl overflow-hidden shadow-sm bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-12 font-medium">S/N</TableHead>
              <TableHead className="font-medium">Description</TableHead>
              <TableHead className="w-20 font-medium">Qty</TableHead>
              <TableHead className="w-32 font-medium">Unit Price</TableHead>
              {/* Discount column removed */}
              <TableHead className="w-32 font-medium">Amount</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={item.id} className="hover:bg-muted/30 transition-colors duration-200">
                <TableCell className="text-center font-mono text-sm text-muted-foreground">{index + 1}</TableCell>

                {/* Description */}
                <TableCell>
                  <Input
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    placeholder="Enter item description"
                    className="border-0 bg-transparent p-0 h-auto focus-visible:ring-1 focus-visible:ring-[#7C3AED]"
                  />
                </TableCell>

                {/* Qty — behave like Unit Price (invisible zero w/ placeholder) */}
                <TableCell>
                  <Input
                    id="qty"
                    type="number"
                    inputMode="numeric"
                    value={item.qty === 0 ? "" : item.qty}
                    onChange={(e) => {
                      const v = e.target.value.trim()
                      const parsed = Number.parseInt(v === "" ? "0" : v, 10)
                      updateItem(item.id, { qty: Number.isFinite(parsed) ? parsed : 0 })
                    }}
                    placeholder="0"
                    className="w-16 text-center focus-visible:ring-1 focus-visible:ring-[#7C3AED]"
                  />
                </TableCell>

                {/* Unit Price — show empty when value is 0 */}
                <TableCell>
                  <Input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    value={item.unitPrice === 0 ? "" : item.unitPrice}
                    onChange={(e) => updateItem(item.id, { unitPrice: parseFloat(e.target.value || "0") })}
                    placeholder="0"
                    className="text-right focus-visible:ring-1 focus-visible:ring-[#7C3AED]"
                  />
                </TableCell>

                {/* Amount */}
                <TableCell className="font-medium text-right">{formatCurrencyNGN(item.amount)}</TableCell>

                {/* Actions */}
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(item.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950 transition-all duration-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}

            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                  <div className="space-y-2">
                    <div className="text-lg">No items added yet</div>
                    <div className="text-sm">Click "Add Row" to get started</div>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
