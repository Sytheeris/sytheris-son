import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { HeaderTest } from '@/components/saldiri/header-test'

export const metadata: Metadata = { title: 'Baslik testi', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <div className="mode-assault dark min-h-screen bg-background pb-24 text-foreground">
      <div className="mx-auto flex max-w-[900px] flex-col gap-8 px-4 pt-16 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-3">
          <Link href="/saldiri" className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:text-foreground">
            <ArrowLeft className="size-3" /> panel
          </Link>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">baslik testi</p>
          <h1 className="text-4xl font-bold tracking-[-0.045em] sm:text-5xl">
            Basliklar ne <span className="accent-serif italic text-primary">soyluyor</span>
          </h1>
          <p className="max-w-xl leading-relaxed text-muted-foreground">
            Bir adres ver; guvenlik basliklarini, cerez bayraklarini ve cerceve korumasini notlar. Puan yuksekse yapilandirma saglam.
          </p>
        </div>
        <HeaderTest />
        <p className="rounded-xl border border-dashed border-border p-4 text-xs leading-relaxed text-muted-foreground">
          TLS surumleri ve sifre setleri burada denetlenmez; onun icin testssl.sh kullan. Yerel ve ozel ag adresleri kapsam disi.
        </p>
      </div>
    </div>
  )
}