import type { ReactNode } from "react"

interface SectionProps {
  id: string
  title: string
  children: ReactNode
}

export function Section({ id, title, children }: SectionProps) {
  return (
    <section id={id} className="py-16 px-4 border-b border-border/50 last:border-b-0 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 space-y-2">
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground text-balance">{title}</h1>
          <div className="w-12 h-0.5 bg-[#7C3AED] rounded-full"></div>
        </div>
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">{children}</div>
      </div>
    </section>
  )
}
