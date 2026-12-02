import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getIntroCovers } from '@/lib/anilist'
import { getIndirState, listProjectFiles } from '@/lib/indir'
import { isAdmin } from '@/lib/session'
import { SiteBackdrop } from '@/components/shell/site-backdrop'
import { IndirPanel } from '@/components/indir/indir-panel'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Proje arşivi',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

export default async function IndirPage() {
  const [state, admin] = await Promise.all([getIndirState(), isAdmin()])
  if (state.removed && !admin) notFound()

  const [files, covers] = await Promise.all([listProjectFiles(), getIntroCovers().catch(() => [] as string[])])
  const bytes = files.reduce((sum, f) => sum + f.size, 0)
  const folders = new Map<string, number>()
  for (const f of files) {
    const top = f.rel.includes('/') ? f.rel.split('/')[0] : 'kök'
    folders.set(top, (folders.get(top) ?? 0) + 1)
  }
  const breakdown = [...folders.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)

  return (
    <div className="relative isolate flex min-h-dvh items-center justify-center px-4 py-10 sm:px-6">
      <SiteBackdrop covers={covers} />
      <IndirPanel files={files.length} bytes={bytes} breakdown={breakdown} removed={state.removed} admin={admin} />
    </div>
  )
}
