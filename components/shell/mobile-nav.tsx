'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { CalendarDays, Compass, Dices, Home, LibraryBig, BookOpen, Flame, Images, Video, Radar, Shirt, Terminal, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ContentMode } from '@/lib/content-mode-shared'
import { isActive } from './site-header'

const ITEMS = [
  { href: '/', label: 'Ana Sayfa', icon: Home },
  { href: '/ara', label: 'Keşfet', icon: Compass },
  { href: '/rastgele', label: 'Rastgele', icon: Dices, center: true },
  { href: '/takvim', label: 'Takvim', icon: CalendarDays },
  { href: '/kutuphane', label: 'Kütüphane', icon: LibraryBig },
]

const HENTAI_ITEMS = [
  { href: '/', label: 'Ana Sayfa', icon: Home },
  { href: '/hentai', label: 'Hentai', icon: Flame },
  { href: '/doujin', label: 'Doujin', icon: BookOpen },
  { href: '/galeri', label: 'Rule34', icon: Images, center: true },
  { href: '/porno', label: 'Porno', icon: Video },
  { href: '/kutuphane', label: 'Kutuphane', icon: LibraryBig },
]

const MODE_ITEMS: Record<ContentMode, typeof ITEMS> = {
  anime: ITEMS,
  hentai: HENTAI_ITEMS,
}

const MODE_SKIN: Partial<Record<ContentMode, string>> = {
  hentai: 'ht-theme',
}

export function MobileNav({ mode = 'anime' }: { mode?: ContentMode }) {
  const pathname = usePathname()
  const items = MODE_ITEMS[mode] ?? ITEMS
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastY.current
      if (y < 120) setHidden(false)
      else if (Math.abs(delta) > 10) setHidden(delta > 0)
      if (Math.abs(delta) > 10 || y < 120) lastY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setHidden(false), [pathname])

  return (
    <nav
      data-hidden={hidden}
      className={cn('sy-dock fixed inset-x-3 z-50 rounded-[1.75rem] md:hidden', MODE_SKIN[mode])}
      style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      aria-label="Mobil menü"
    >
      <ul className="flex items-end">
        {items.map((item) => {
          const active = isActive(pathname, item.href)
          if (item.center) {
            return (
              <li key={item.href} className="flex flex-1 justify-center">
                <Link href={item.href} aria-current={active ? 'page' : undefined} aria-label={item.label} className="relative -mt-6 mb-2 flex flex-col items-center gap-1">
                  <motion.span
                    whileTap={{ scale: 0.9, rotate: -12 }}
                    className={cn(
                      'grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-[0_12px_30px_-8px_var(--primary)] ring-4 ring-background transition',
                      active && 'rotate-6',
                    )}
                  >
                    <item.icon className="size-6" />
                  </motion.span>
                  <span className={cn('text-[10px] font-medium', active ? 'text-foreground' : 'text-muted-foreground')}>{item.label}</span>
                </Link>
              </li>
            )
          }
          return (
            <li key={item.href} className="flex-1">
              <Link href={item.href} aria-current={active ? 'page' : undefined} className="relative flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium active:scale-95 transition-transform">
                {active && (
                  <>
                    <motion.span layoutId="mnav" className="absolute inset-x-1.5 inset-y-1.5 -z-10 rounded-2xl bg-primary/15" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                    <motion.span layoutId="mnav-dot" className="absolute top-0.5 h-1 w-5 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                  </>
                )}
                <item.icon className={cn('size-5 transition', active ? 'text-ink' : 'text-muted-foreground')} strokeWidth={active ? 2.4 : 2} />
                <span className={cn('truncate', active ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{item.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
