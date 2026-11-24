import type { Metadata } from 'next'
import { VoiceChanger } from '@/components/audio/voice-changer'

export const metadata: Metadata = {
  title: 'Ses Degistirici',
  description: 'Mikrofonu canli olarak kadin sesine cevir. Kulaklikla kullan.',
  robots: { index: false, follow: false },
}

export default function SesPage() {
  return (
    <div className="mx-auto w-full max-w-[900px] px-4 pb-24 pt-24 sm:px-6">
      <div className="mb-6">
        <p className="label-mono text-muted-foreground">Arac</p>
        <h1 className="mt-1 text-3xl font-semibold text-foreground">Ses Degistirici</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Mikrofon acilir, ses canli olarak donusturulur ve hoparlore verilir. Yankidan kacinmak icin kulaklik kullan.
          Incelik sesi yukseltir, formant bogaz yapisini degistirir; ikisi birlikte kadin tiniya yaklastirir.
        </p>
      </div>
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <VoiceChanger />
      </div>
    </div>
  )
}