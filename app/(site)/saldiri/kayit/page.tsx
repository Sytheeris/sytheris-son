import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { KayitList } from '@/components/saldiri/kayit-list'

export const metadata: Metadata = { title: 'Kayitlar', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <div className="mode-assault dark min-h-screen bg-background pb-24 text-foreground">
      <div className="mx-auto flex max-w-[900px] flex-col gap-8 px-4 pt-16 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-3">
          <Link href="/saldiri" className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:text-foreground">
            <ArrowLeft className="size-3" /> panel
          </Link>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">kayitlar</p>
          <h1 className="text-4xl font-bold tracking-[-0.045em] sm:text-5xl">Dosyalar</h1>
          <p className="max-w-xl leading-relaxed text-muted-foreground">Bu tarayicida saklanan taramalar. Sunucuya yazilmaz.</p>
        </div>
        <KayitList />
      </div>
    </div>
  )
}