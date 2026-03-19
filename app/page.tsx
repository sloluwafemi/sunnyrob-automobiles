"use client"

import { useState, useEffect } from "react"
import { Toaster } from "@/components/ui/toaster"
import { StickyNav } from "@/components/sticky-nav"
import { Section } from "@/components/section"
import { ReceiptForm } from "@/components/receipt-form"
import { DraftsTable } from "@/components/drafts-table"
import { DataTable } from "@/components/data-table"
import { SettingsForm } from "@/components/settings-form"
import { HelpSection } from "@/components/help-section"
import { ThemeProvider } from "@/components/theme-provider"

export default function MyProofApp() {
  const [activeSection, setActiveSection] = useState("new")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["new", "drafts"]
      const scrollPosition = window.scrollY + 100

      for (const section of sections) {
        const element = document.getElementById(section)
        if (element) {
          const { offsetTop, offsetHeight } = element
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section)
            break
          }
        }
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  if (isLoading) {
    return (
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-8 h-8 border-2 border-[#7C3AED] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <div className="text-lg font-medium text-foreground">Loading MyProof...</div>
            <div className="text-sm text-muted-foreground">Sunnyrob Automobiles</div>
          </div>
        </div>
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
        <StickyNav activeSection={activeSection} onSectionClick={scrollToSection} />

        <main className="pt-16">
          <div className="animate-in fade-in duration-700">
            <Section id="new" title="New Receipt">
              <ReceiptForm />
            </Section>

            <Section id="drafts" title="Drafts">
              <DraftsTable />
            </Section>


          </div>
        </main>

        <Toaster />
      </div>
    </ThemeProvider>
  )
}
