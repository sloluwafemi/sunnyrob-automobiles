"use client"

import { useState } from "react"
import { Toaster } from "@/components/ui/toaster"
import { StickyNav } from "@/components/sticky-nav"
import { DataTable } from "@/components/data-table"
import { ThemeProvider } from "@/components/theme-provider"

export default function ReceiptsPage() {
  const [activeSection] = useState("receipts")

  const handleSectionClick = (sectionId: string) => {
    // send users back to home sections if they click other tabs
    window.location.href = `/#${sectionId}`
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <div className="min-h-screen bg-background text-foreground">
        <StickyNav activeSection={activeSection} onSectionClick={handleSectionClick} />

        <main className="pt-24">
          <div className="max-w-5xl mx-auto px-4">
            {/* Removed Section with title; just render the table */}
            <div id="receipts">
              <DataTable />
            </div>
          </div>
        </main>

        <Toaster />
      </div>
    </ThemeProvider>
  )
}
