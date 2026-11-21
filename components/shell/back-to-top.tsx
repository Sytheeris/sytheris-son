'use client'

import { ArrowUp } from 'lucide-react'

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="group flex h-9 items-center gap-2 rounded-full border border-border px-3.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition hover:border-primary hover:text-foreground"
    >
      Basa don
      <ArrowUp className="size-3 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
    </button>
  )
}