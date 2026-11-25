import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { IzPanel } from '@/components/saldiri/iz-panel'

export const metadata: Metadata = { title: 'Iz', robots: { index: false, follow: false } }

type SP = Promise<Record<string, string | undefined>>

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  return (
    <div className="mode-assault dark min-h-screen bg-background pb-24 text-foreground">
      <div className="mx-auto flex max-w-[900px] flex-col gap-8 px-4 pt-16 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-3">
          <Link href="/saldiri" className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:text-foreground">
            <ArrowLeft className="size-3" /> panel
          </Link>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">kisi cozme</p>
          <h1 className="text-4xl font-bold tracking-[-0.045em] sm:text-5xl">
            Bir ad, <span className="accent-serif italic text-primary">yirmi yedi kapi</span>
          </h1>
          <p className="max-w-xl leading-relaxed text-muted-foreground">
            Adin varyantlarini dener, bulunan hesaplari avatar ve isim benzerligiyle puanlar. Her satir kanit baglantisi tasir.
          </p>
        </div>
        <IzPanel initial={sp.q ?? ''} />
        <p className="rounded-xl border border-dashed border-border p-4 text-xs leading-relaxed text-muted-foreground">
          Instagram, X ve TikTok buradan sik engellenir; onlar icin manuel kontrol gerekir. Sonuclar yerelde saklanir, sunucuya yazilmaz.
        </p>
      </div>
    </div>
  )
}