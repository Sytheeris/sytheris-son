import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { BRANDS } from '@/lib/moda'

export const metadata: Metadata = { title: 'Markalar', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <div className="mode-fashion min-h-screen bg-background pb-24 text-foreground">
      <div className="mx-auto flex max-w-[1000px] flex-col gap-8 px-4 pt-16 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-3">
          <Link href="/moda" className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:text-foreground">
            <ArrowLeft className="size-3" /> moda
          </Link>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground">kunye</p>
          <h1 className="font-serif text-4xl font-normal tracking-[-0.02em] sm:text-5xl">Markalar</h1>
          <p className="max-w-xl leading-relaxed text-muted-foreground">Koleksiyonlarda gecen atolye ve etiketler.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {BRANDS.map((b) => (
            <li key={b.id} id={b.id} className="flex flex-col gap-1 rounded-xl border border-border bg-card p-5">
              <span className="font-serif text-xl">{b.name}</span>
              <span className="text-sm text-muted-foreground">{b.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}