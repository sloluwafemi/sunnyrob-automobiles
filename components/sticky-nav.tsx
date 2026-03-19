"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

interface StickyNavProps {
  activeSection: string
  onSectionClick: (sectionId: string) => void
}

export function StickyNav({ activeSection, onSectionClick }: StickyNavProps) {
  const { theme, setTheme } = useTheme()

  const sections = [
    { id: "new", label: "New Receipt" },
    { id: "drafts", label: "Drafts" },
    { id: "receipts", label: "Receipts History" }, // this one will link to /receipts
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border shadow-sm transition-all duration-300">
      <div className="max-w-5xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            {/* Brand logo (replaces "MyProof" text) */}
            <Link href="/" className="flex items-center">
              <Image
                src="/Doubles-Logo.png"     // put your logo file in /public (e.g., public/myproof-logo.svg)
                alt="MyProof"
                width={150}
                height={70}
                priority
                className="h-7 w-auto"
              />
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              {sections.map((section) => {
                const isActive = activeSection === section.id
                const baseClasses =
                  "text-xs px-3 py-2 rounded-full transition-all duration-200 shadow-none"

                // Make "Receipts (DB)" navigate to /receipts
                if (section.id === "receipts") {
                  return (
                    <Button
                      key={section.id}
                      asChild
                      className={`${baseClasses} ${
                        isActive
                          ? "bg-[#7C3AED] text-white shadow-md"
                          : "hover:bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Link href="/receipts">{section.label}</Link>
                    </Button>
                  )
                }

                // Other tabs keep scroll behavior
                return (
                  <Button
                    key={section.id}
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    onClick={() => onSectionClick(section.id)}
                    className={`${baseClasses} ${
                      isActive
                        ? "bg-[#7C3AED] text-white shadow-md"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {section.label}
                  </Button>
                )
              })}
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-9 h-9 p-0"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>

        {/* Mobile nav */}
        <div className="md:hidden mt-3">
          <div className="flex overflow-x-auto gap-1 pb-2">
            {sections.map((section) => {
              const isActive = activeSection === section.id
              const baseClasses =
                "text-xs whitespace-nowrap px-3 py-2 rounded-full transition-all duration-200 shadow-none"

              if (section.id === "receipts") {
                return (
                  <Button
                    key={section.id}
                    asChild
                    className={`${baseClasses} ${
                      isActive
                        ? "bg-[#7C3AED] text-white shadow-md"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Link href="/receipts">{section.label}</Link>
                  </Button>
                )
              }

              return (
                <Button
                  key={section.id}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onSectionClick(section.id)}
                  className={`${baseClasses} ${
                    isActive
                      ? "bg-[#7C3AED] text-white shadow-md"
                      : "hover:bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {section.label}
                </Button>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}
