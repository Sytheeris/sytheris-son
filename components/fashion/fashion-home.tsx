import Link from 'next/link'
import { ArrowUpRight, Shirt } from 'lucide-react'

const LOOKS = [
  { id: 'sokak', title: 'Sokak', accent: 'stili', tone: 'from-amber-200/70 to-rose-200/40' },
  { id: 'ic-giyim', title: 'Ic', accent: 'giyim', tone: 'from-rose-200/70 to-neutral-200/40' },
  { id: 'cosplay', title: 'Cosplay', accent: 'modasi', tone: 'from-violet-200/70 to-sky-200/40' },
  { id: 'minimal', title: 'Minimal', accent: 'kombin', tone: 'from-neutral-200/80 to-stone-300/40' },
  { id: 'gece', title: 'Gece', accent: 'kombini', tone: 'from-slate-300/70 to-indigo-200/40' },
  { id: 'spor', title: 'Spor', accent: 'stili', tone: 'from-lime-200/70 to-emerald-200/40' },
]

export function FashionHome() {
  return (
    <div className="mode-fashion min-h-screen bg-background pb-20 text-foreground">
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute -top-40 right-0 size-[40rem] rounded-full bg-primary/5 blur-[120px]" />
        <div className="relative mx-auto flex max-w-[1200px] flex-col gap-5 px-4 pb-12 pt-20 sm:px-6 lg:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground">moda &middot; editoryal</p>
          <h1 className="max-w-3xl text-balance font-serif text-5xl font-normal leading-[0.95] tracking-[-0.03em] sm:text-7xl">
            Giyilen <span className="italic">sey</span>, giyilen <span className="italic">kisi</span>.
          </h1>
          <p className="max-w-xl leading-relaxed text-muted-foreground">
            Lookbook&apos;lar, parca dokumleri, stil notlari. Sitenin tek acik temali modu.
          </p>
        </div>
      </section>

      <section className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 pt-12 sm:px-6 lg:px-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif text-3xl font-normal tracking-[-0.02em]">Lookbook</h2>
          <Link href="/moda" className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground transition hover:text-foreground">
            Tumu <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {LOOKS.map((l) => (
            <li key={l.id}>
              <Link
                href={'/moda?koleksiyon=' + l.id}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-lg border border-border bg-card p-4 transition hover:-translate-y-1 hover:border-foreground/40"
              >
                <span className={'absolute inset-0 bg-gradient-to-br opacity-80 transition duration-700 group-hover:scale-105 ' + l.tone} aria-hidden="true" />
                <span className="relative flex items-end justify-between gap-2">
                  <span className="font-serif text-2xl leading-none">
                    {l.title} <span className="italic">{l.accent}</span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 opacity-0 transition group-hover:opacity-100" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-2 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
          <Shirt className="size-4" /> Lookbook kaynagi baglanana kadar ornek koleksiyonlar gosteriliyor.
        </p>
      </section>
    </div>
  )
}