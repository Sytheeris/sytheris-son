'use client'

import { useMemo, useState } from 'react'
import { Check, Copy, Terminal } from 'lucide-react'
import { CATS, TOOLS, type ToolCat } from '@/lib/saldiri/tools'
import { cn } from '@/lib/utils'

export function ToolList() {
  const [cat, setCat] = useState<ToolCat | 'all'>('all')
  const [q, setQ] = useState('')
  const [copied, setCopied] = useState<string | null>(null)

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return TOOLS.filter(
      (t) =>
        (cat === 'all' || t.cat === cat) &&
        (!needle || t.name.includes(needle) || t.use.toLowerCase().includes(needle) || t.note.toLowerCase().includes(needle)),
    )
  }, [cat, q])

  const copy = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd)
      setCopied(cmd)
      window.setTimeout(() => setCopied(null), 1400)
    } catch {
      /* pano izni yok */
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Arac ya da islev ara"
          className="h-11 w-full max-w-md rounded-xl border border-border bg-card px-4 text-sm outline-none transition focus:border-primary"
        />
        <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <button
            type="button"
            onClick={() => setCat('all')}
            className={cn(
              'shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition',
              cat === 'all' ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:border-primary hover:text-foreground',
            )}
          >
            Hepsi
          </button>
          {CATS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition',
                cat === c.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:border-primary hover:text-foreground',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => (
          <li key={t.name} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition hover:border-primary">
            <span className="flex items-center gap-2 font-mono text-sm font-semibold text-primary">
              <Terminal className="size-3.5" aria-hidden="true" /> {t.name}
            </span>
            <span className="text-sm leading-relaxed text-foreground/85">{t.use}</span>
            <div className="relative">
              <code className="block overflow-x-auto rounded-lg bg-muted px-2.5 py-2 pr-9 font-mono text-[11px] text-foreground/80">{t.cmd}</code>
              <button
                type="button"
                onClick={() => copy(t.cmd)}
                aria-label="Komutu kopyala"
                className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-md bg-background/70 text-muted-foreground transition hover:text-foreground"
              >
                {copied === t.cmd ? <Check className="size-3" /> : <Copy className="size-3" />}
              </button>
            </div>
            <span className="text-[11px] leading-relaxed text-muted-foreground">{t.note}</span>
          </li>
        ))}
      </ul>

      {items.length === 0 && (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">Eslesme yok.</p>
      )}
    </div>
  )
}