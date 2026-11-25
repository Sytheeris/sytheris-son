import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ToolList } from '@/components/saldiri/tool-list'

export const metadata: Metadata = { title: 'Arac dizini', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <div className="mode-assault dark min-h-screen bg-background pb-24 text-foreground">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 pt-16 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-3">
          <Link href="/saldiri" className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:text-foreground">
            <ArrowLeft className="size-3" /> panel
          </Link>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">arac dizini</p>
          <h1 className="text-4xl font-bold tracking-[-0.045em] sm:text-5xl">
            Otuz arac, <span className="accent-serif italic text-primary">tek liste</span>
          </h1>
          <p className="max-w-xl leading-relaxed text-muted-foreground">
            Kategoriye gore suz, komutu kopyala. Notlar sahadan: cogu arac gurultulu, once daralt.
          </p>
        </div>
        <ToolList />
        <p className="rounded-xl border border-dashed border-border p-4 text-xs leading-relaxed text-muted-foreground">
          Yalnizca izinli hedeflerde kullan. Tarama hizini hedefin toleransina gore dusur.
        </p>
      </div>
    </div>
  )
}