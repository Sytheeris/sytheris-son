'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Play, Star, X } from 'lucide-react'

export type GaleriItem = { id: number; src: string; preview: string; kind: 'image' | 'video'; tags: string[]; score: number }

export function GaleriGrid({ items }: { items: GaleriItem[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const current = open === null ? null : items[open]

  const step = useCallback(
    (d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)),
    [items.length],
  )

  useEffect(() => {
    if (open === null) return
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
        {items.map((it, i) => (
          <li key={it.id} className="mb-3 break-inside-avoid">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="ht-card group relative block w-full overflow-hidden rounded-xl border border-border bg-card transition duration-500 hover:border-primary hover:ht-glow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.preview} alt="" loading="lazy" decoding="async" className="w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
              <span className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 opacity-0 transition duration-300 group-hover:opacity-100">
                <span className="line-clamp-1 font-mono text-[9px] uppercase tracking-wider text-white/70">{it.tags.slice(0, 3).join(' / ')}</span>
                <span className="flex shrink-0 items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[9px] text-white/85">
                  <Star className="size-2.5 fill-current text-primary" aria-hidden="true" />
                  {it.score}
                </span>
              </span>
              {it.kind === 'video' && (
                <span className="absolute left-2 top-2 flex items-center gap-1 rounded bg-primary px-1.5 py-0.5 font-mono text-[9px] font-bold text-primary-foreground">
                  <Play className="size-2.5 fill-current" aria-hidden="true" /> VIDEO
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div
          className="fixed inset-0 z-[300] flex flex-col bg-black/94 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Galeri buyutme"
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 text-white">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/50">
              {String((open ?? 0) + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/10 transition hover:bg-white/20"
              aria-label="Kapat"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4" onClick={() => setOpen(null)}>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); step(-1) }}
              className="absolute left-2 z-10 grid size-11 place-items-center rounded-full border border-white/15 bg-black/50 text-white transition hover:bg-white/20"
              aria-label="Onceki"
            >
              <ArrowLeft className="size-5" />
            </button>

            {current.kind === 'video' ? (
              <video src={current.src} controls autoPlay playsInline onClick={(e) => e.stopPropagation()} className="max-h-full max-w-full rounded-2xl bg-black" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current.src} alt="" onClick={(e) => e.stopPropagation()} className="max-h-full max-w-full rounded-2xl object-contain" />
            )}

            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); step(1) }}
              className="absolute right-2 z-10 grid size-11 place-items-center rounded-full border border-white/15 bg-black/50 text-white transition hover:bg-white/20"
              aria-label="Sonraki"
            >
              <ArrowRight className="size-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 px-4 pb-5">
            <span className="flex items-center gap-1 rounded-full bg-primary/20 px-2.5 py-1 font-mono text-[10px] text-primary">
              <Star className="size-3 fill-current" aria-hidden="true" /> {current.score}
            </span>
            {current.tags.slice(0, 14).map((t) => (
              <span key={t} className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] text-white/50">{t}</span>
            ))}
          </div>
        </div>
      )}
    </>
  )
}