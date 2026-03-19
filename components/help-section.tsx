"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

export function HelpSection() {
  const { toast } = useToast()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent shortcuts when typing in inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      const isCtrlOrCmd = e.ctrlKey || e.metaKey

      if (isCtrlOrCmd && e.key === "s") {
        e.preventDefault()
        // Trigger save draft
        const event = new CustomEvent("saveDraft")
        window.dispatchEvent(event)
        toast({ title: "Save Draft", description: "Keyboard shortcut triggered" })
      } else if (isCtrlOrCmd && e.key === "Enter") {
        e.preventDefault()
        // Trigger save & send
        const event = new CustomEvent("saveAndSend")
        window.dispatchEvent(event)
        toast({ title: "Save & Send", description: "Keyboard shortcut triggered" })
      } else if (e.altKey && e.key === "p") {
        e.preventDefault()
        // Trigger print preview
        const event = new CustomEvent("printPreview")
        window.dispatchEvent(event)
        toast({ title: "Print Preview", description: "Keyboard shortcut triggered" })
      } else if (e.shiftKey && e.key === "=") {
        e.preventDefault()
        // Trigger add line item
        const event = new CustomEvent("addLineItem")
        window.dispatchEvent(event)
        toast({ title: "Add Line Item", description: "Keyboard shortcut triggered" })
      } else if (e.key === "Delete" && e.target instanceof HTMLTableRowElement) {
        e.preventDefault()
        // Trigger remove line item
        const event = new CustomEvent("removeLineItem")
        window.dispatchEvent(event)
        toast({ title: "Remove Line Item", description: "Keyboard shortcut triggered" })
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toast])

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium">How to Use MyProof</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-medium text-base mb-2">Getting Started</h4>
              <p className="text-muted-foreground mb-3">
                MyProof is your comprehensive receipts management system for Belfiore Medical Aesthetics. Here's how to
                get the most out of it:
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <h5 className="font-medium">Creating Receipts</h5>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>
                    Navigate to the <strong>New Receipt</strong> section to create receipts for clients
                  </li>
                  <li>Fill in the Meta information (branch, staff member handling the transaction)</li>
                  <li>Enter complete client details for proper record keeping</li>
                  <li>Add line items using the service catalog or custom descriptions</li>
                  <li>Configure payment methods, discounts, and VAT as needed</li>
                  <li>The system automatically calculates totals and generates amount in words</li>
                </ul>
              </div>

              <div>
                <h5 className="font-medium">Managing Drafts</h5>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Receipts are automatically saved as drafts every 10 seconds</li>
                  <li>Manually save drafts using the "Save Draft" button or Ctrl+S</li>
                  <li>
                    Resume working on drafts from the <strong>Drafts</strong> section
                  </li>
                  <li>Delete unwanted drafts to keep your workspace clean</li>
                </ul>
              </div>

              <div>
                <h5 className="font-medium">Receipt Database</h5>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>
                    View all completed receipts in the <strong>Receipts (DB)</strong> section
                  </li>
                  <li>Use filters to search by client name, receipt number, status, branch, or payment method</li>
                  <li>Filter by date range to find receipts from specific periods</li>
                  <li>Export filtered results to CSV for external analysis</li>
                  <li>View detailed receipt information using the "View" action</li>
                  <li>Edit existing receipts or print them directly from the database</li>
                </ul>
              </div>

              <div>
                <h5 className="font-medium">Configuration</h5>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>
                    Configure business information, branches, and staff in <strong>Settings</strong>
                  </li>
                  <li>Customize your service catalog with default prices</li>
                  <li>Set receipt numbering preferences and default VAT rates</li>
                  <li>Enable or disable email and SMS notifications (coming soon)</li>
                </ul>
              </div>

              <div>
                <h5 className="font-medium">Printing & Sharing</h5>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                  <li>Use "Print Preview" to see how receipts will look when printed</li>
                  <li>Print receipts directly from the preview dialog</li>
                  <li>PDF download functionality is coming in a future update</li>
                  <li>Email and SMS sharing will be available soon</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Keyboard Shortcuts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium">Receipt Actions</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Save Draft</span>
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Ctrl + S</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Save & Send</span>
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Ctrl + Enter</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Print Preview</span>
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Alt + P</kbd>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Line Items</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Add Line Item</span>
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Shift + =</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Remove Line Item</span>
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Delete</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Next Row (Enter)</span>
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Enter</kbd>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h4 className="font-medium mb-2">Tips for Efficiency</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Use Tab to navigate between form fields quickly</li>
              <li>• Press Enter on the last line item row to automatically add a new row</li>
              <li>• Service catalog items auto-fill prices when selected</li>
              <li>• The system automatically calculates totals and balances in real-time</li>
              <li>• Payment status updates automatically based on amount received vs total</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Troubleshooting</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-medium">Common Issues</h4>
              <div className="space-y-2 mt-2">
                <div>
                  <strong>Draft not saving automatically?</strong>
                  <p className="text-muted-foreground">
                    Ensure you have at least a client name or one line item. Auto-save only works when there's content
                    to save.
                  </p>
                </div>
                <div>
                  <strong>Can't find a receipt?</strong>
                  <p className="text-muted-foreground">
                    Use the search and filter options in the Receipts (DB) section. Try searching by client name or
                    receipt number.
                  </p>
                </div>
                <div>
                  <strong>Print preview not showing correctly?</strong>
                  <p className="text-muted-foreground">
                    Ensure all required fields are filled (client name and at least one line item) before accessing
                    print preview.
                  </p>
                </div>
                <div>
                  <strong>Service catalog not updating?</strong>
                  <p className="text-muted-foreground">
                    Remember to click "Save Settings" after making changes to the service catalog in the Settings
                    section.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
