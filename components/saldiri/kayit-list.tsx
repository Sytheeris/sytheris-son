'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Download, Trash2 } from 'lucide-react'

type Saved = { at: number; handle: string; findings: { platform: string; url: string; tier: string }[] }

export function KayitList() {
  const [items, setItems] = useState<Saved[] | null>(null)

  const load = () => {
    try {
      setItems(JSON.parse(window.localStorage.getItem('sy-iz') ?? '[]') as Saved[])
    } catch {
      setItems([])
    }
  }

  useEffect(load, [])

  const remove = (at: number) => {
    const next = (items ?? []).filter((i) => i.at !== at)
    window.localStorage.setItem('sy-iz', JSON.stringify(next))
    setItems(next)
  }

  const exportAll = () => {
    const blob = new Blob([JSON.stringify(items ?? [], null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'kayitlar.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  if (items === null) return <p className="text-sm text-muted-foreground">Yukleniyor...</p>

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
        <p className="text-sm text-muted-foreground">Kayit yok. Bir tarama yapip Kaydet dugmesine bas.</p>
        <Link href="/saldiri/iz" className="rounded-full border border-border px-4 py-2 text-sm transition hover:border-primary">
          Iz surmeye git
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <button type="button" onClick={exportAll} className="flex w-fit items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-xs transition hover:border-primary">
        <Download className="size-3.5" /> Hepsini disa aktar
      </button>
      <ul className="flex flex-col gap-2">
        {items.map((i) => (
          <li key={i.at} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-sm">@{i.handle}</span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {new Date(i.at).toLocaleString('tr-TR')} &middot; {i.findings.length} bulgu
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link href={'/saldiri/iz?q=' + encodeURIComponent(i.handle)} className="rounded-full border border-border px-3 py-1.5 text-xs transition hover:border-primary">
                Tekrar
              </Link>
              <button type="button" onClick={() => remove(i.at)} aria-label="Sil" className="grid size-8 place-items-center rounded-full border border-border text-muted-foreground transition hover:border-primary hover:text-foreground">
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}