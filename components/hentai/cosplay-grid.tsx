'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, Images, X } from 'lucide-react'

export type CosplayCard = {
  id: string
  author: string
  sub: string
  title: string
  permalink: string
  images: string[]
}

export function CosplayGrid({ sets }: { sets: CosplayCard[] }) {
  const [open, setOpen] = useState<{ set: number; img: number } | null>(null)
  const current = open === null ? null : sets[open.set]
  const src = current && open ? current.images[open.img] : null

  const step = useCallback(
    (d: number) => {
      setOpen((o) => {
        if (!o) return o
        const n = o.img + d
        if (n >= 0 && n < sets[o.set].images.length) return { ...o, img: n }
        const s = (o.set + (d > 0 ? 1 : -1) + sets.length) % sets.length
        return { set: s, img: d > 0 ? 0 : sets[s].images.length - 1 }
      })
    },
    [sets],
  )

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, step])

  return (
    <>
      <ul className="columns-2 gap-3 sm:columns-3 lg:columns-4 xl:columns-5">
        {sets.map((s, i) => (
          <li key={s.id} className="mb-3 break-inside-avoid">
            <button
              type="button"
              onClick={() => setOpen({ set: i, img: 0 })}
              className="ht-card group relative block w-full overflow-hidden rounded-xl border border-border bg-card transition duration-500 hover:border-primary hover:ht-glow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.images[0]} alt="" loading="lazy" decoding="async" className="w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
              <span className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 opacity-0 transition duration-300 group-hover:opacity-100">
                <span className="line-clamp-1 font-mono text-[9px] uppercase tracking-wider text-white/70">{s.author}</span>
                {s.images.length > 1 && (
                  <span className="flex shrink-0 items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[9px] text-white/85">
                    <Images className="size-2.5" aria-hidden="true" />
                    {s.images.length}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {current && src && open && (
        <div className="fixed inset-0 z-[80] flex flex-col bg-background/95 backdrop-blur" role="dialog" aria-modal="true">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="min-w-0">
              <p className="line-clamp-1 text-sm text-foreground">{current.title || current.author}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {current.author} / {open.img + 1}-{current.images.length}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <a href={current.permalink} target="_blank" rel="noopener noreferrer" aria-label="Kaynaga git" className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition hover:border-primary hover:text-foreground">
                <ExternalLink className="size-4" />
              </a>
              <button type="button" onClick={() => setOpen(null)} aria-label="Kapat" className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition hover:border-primary hover:text-foreground">
                <X className="size-4" />
              </button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center p-2">
            <button type="button" onClick={() => step(-1)} aria-label="Onceki" className="absolute left-2 z-10 grid size-11 place-items-center rounded-full bg-black/55 text-white transition hover:bg-primary hover:text-primary-foreground">
              <ArrowLeft className="size-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="max-h-full max-w-full rounded-lg object-contain" />
            <button type="button" onClick={() => step(1)} aria-label="Sonraki" className="absolute right-2 z-10 grid size-11 place-items-center rounded-full bg-black/55 text-white transition hover:bg-primary hover:text-primary-foreground">
              <ArrowRight className="size-5" />
            </button>
          </div>
        </div>
      )}
    </>
  )
}