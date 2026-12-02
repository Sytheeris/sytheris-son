import { cn } from '@/lib/utils'

/**
 * The Sytheris sigil: the angular "S" from the app icon cut into an ink tile, with Syra's eight-point star
 * pinned to its corner. Colours come from tokens, so the mark follows every theme (and the hentai skin).
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('sy-mark size-8 shrink-0', className)} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <rect className="sy-mark-tile" x="1" y="1" width="30" height="30" rx="8.5" />
      <rect className="sy-mark-sheen" x="1" y="1" width="30" height="30" rx="8.5" />
      <path className="sy-mark-s" d="M21.6 9.6H12.6L10.6 11.6V14.3L12.6 16.2H19.4L21.4 18.1V20.5L19.4 22.4H10.2" />
      <g className="sy-mark-star" transform="translate(23.4 8.6)">
        <path d="M0 -4.4L1 -1.5L3.6 -2.6L2 -0.2L4.6 0.6L1.8 1.2L2.8 3.8L0.4 2.2L-0.4 4.8L-1.1 2L-3.6 3.2L-2.1 0.8L-4.7 -0.1L-1.9 -0.9L-3.1 -3.5L-0.8 -1.8Z" />
      </g>
    </svg>
  )
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('sy-logo group/logo inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[18px] font-extrabold tracking-[-0.035em]">
            SYTHER<span className="sy-logo-i">I</span>S
          </span>
          <span className="mt-1 font-jp text-[9px] font-black tracking-[0.42em] text-muted-foreground transition-colors group-hover/logo:text-ink">シセリス</span>
        </span>
      )}
    </span>
  )
}
