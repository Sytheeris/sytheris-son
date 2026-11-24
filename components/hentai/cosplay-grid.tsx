'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, Loader2, TriangleAlert, X } from 'lucide-react'

export type CosplayCard = { id: string; title: string; author: string; cover: string; path: string }

export function CosplayGrid({ sets }: { sets: CosplayCard[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const [images, setImages] = useState<string[]>([])
  const [idx, setIdx] = useState(0)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  const current = open === null ? null : sets[open]

  useEffect(() => {
    if (!current) return
    let alive = true
    setImages([])
    setIdx(0)
    setErr('')
    setLoading(true)
    fetch('/api/cosplay/set?p=' + encodeURIComponent(current.path))
      .then((r) => r.json())
      .then((j: { images?: string[]; error?: string }) => {
        if (!alive) return
        if (j.images?.length) setImages(j.images)
        else setErr(j.error || 'galeri yok')
      })
      .catch(() => {
        if (alive) setErr('galeri yuklenemedi')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [current])

  const step = useCallback((d: number) => setIdx((i) => Math.min(images.length - 1, Math.max(0, i + d))), [images.length])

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
          <li key={s.id + i} className="mb-3 break-inside-avoid">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="ht-card group relative block w-full overflow-hidden rounded-xl border border-border bg-card transition duration-500 hover:border-primary hover:ht-glow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.cover} alt="" loading="lazy" decoding="async" className="w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
              <span className="absolute inset-x-2 bottom-2 opacity-0 transition duration-300 group-hover:opacity-100">
                <span className="line-clamp-2 text-[11px] font-medium leading-tight text-white">{s.title}</span>
                <span className="mt-0.5 line-clamp-1 font-mono text-[9px] uppercase tracking-wider text-white/60">{s.author}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div className="fixed inset-0 z-[80] flex flex-col bg-background/95 backdrop-blur" role="dialog" aria-modal="true">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="min-w-0">
              <p className="line-clamp-1 text-sm text-foreground">{current.title}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {current.author} {images.length ? '/ ' + (idx + 1) + '-' + images.length : ''}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <a href={current.path} target="_blank" rel="noopener noreferrer" aria-label="Kaynaga git" className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition hover:border-primary hover:text-foreground">
                <ExternalLink className="size-4" />
              </a>
              <button type="button" onClick={() => setOpen(null)} aria-label="Kapat" className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition hover:border-primary hover:text-foreground">
                <X className="size-4" />
              </button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center p-2">
            {loading && (
              <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> yukleniyor
              </span>
            )}
            {err && (
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <TriangleAlert className="size-4 text-primary" /> {err}
              </span>
            )}
            {!loading && !err && images.length > 0 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Onceki" className="absolute left-2 z-10 grid size-11 place-items-center rounded-full bg-black/55 text-white transition hover:bg-primary hover:text-primary-foreground">
                  <ArrowLeft className="size-5" />
                </button>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={images[idx]} alt="" className="max-h-full max-w-full rounded-lg object-contain" />
                <button type="button" onClick={() => step(1)} aria-label="Sonraki" className="absolute right-2 z-10 grid size-11 place-items-center rounded-full bg-black/55 text-white transition hover:bg-primary hover:text-primary-foreground">
                  <ArrowRight className="size-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}