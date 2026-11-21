import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { listDoujin } from '@/lib/nhentai'
import { SectionHeading } from '@/components/anime/section-heading'

const img = (u: string) => (u ? '/api/manga/img?u=' + Buffer.from(u).toString('base64url') : '')

export async function DoujinTeaser() {
  let items: Awaited<ReturnType<typeof listDoujin>>['items'] = []
  try {
    const r = await listDoujin('language:turkish', 1)
    items = r.items.slice(0, 6)
    if (!items.length) items = (await listDoujin('language:english', 1)).items.slice(0, 6)
  } catch {
    return null
  }
  if (!items.length) return null

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <div className="ht-band relative overflow-hidden rounded-[1.6rem] border border-border px-5 py-8 sm:px-8">
        <div className="flex flex-col gap-6">
          <SectionHeading
            eyebrow="Ayri raf"
            title="Doujinshi"
            accent="arsivi"
            description="Cizgi romanlar hentai katalogundan ayri durur; kendi okuyucusunda sayfa sayfa acilir."
            href="/doujin"
          />
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {items.map((m) => (
              <li key={m.id}>
                <Link href={'/doujin/' + m.id} className="ht-card group flex flex-col gap-2">
                  <span className="relative block aspect-[2/3] overflow-hidden rounded-xl border border-border bg-card">
                    {m.thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img(m.thumb)} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-[1.05]" />
                    ) : null}
                    {m.pages ? <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 font-mono text-[10px] text-white/85">{m.pages}</span> : null}
                  </span>
                  <span className="line-clamp-2 text-[12px] font-medium leading-snug text-foreground/85 group-hover:text-foreground">{m.title}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/doujin" className="group flex w-fit items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground transition hover:text-ink">
            Tum doujinshi
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}