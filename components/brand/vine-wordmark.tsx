import { cn } from '@/lib/utils'

/** Leaf base sits at (0,0) and the tip at (10,0), so it can grow and sway from the stem. */
const LEAF = 'M0 0C2.6-3.6 7.4-4 10 0C7.4 4 2.6 3.6 0 0Z'

const LEAVES: { x: number; y: number; r: number; s: number; d: number }[] = [
  { x: 6, y: 25, r: -120, s: 0.75, d: 0.35 },
  { x: 15, y: 37.5, r: 150, s: 0.9, d: 0.5 },
  { x: 27, y: 35.5, r: -40, s: 0.8, d: 0.62 },
  { x: 44, y: 32.6, r: 160, s: 0.95, d: 0.76 },
  { x: 58, y: 34.4, r: -30, s: 0.8, d: 0.9 },
  { x: 75, y: 37.6, r: 140, s: 0.9, d: 1.04 },
  { x: 92, y: 35.4, r: -50, s: 0.85, d: 1.18 },
  { x: 108.5, y: 24, r: 20, s: 0.95, d: 1.32 },
  { x: 110, y: 14, r: 170, s: 0.75, d: 1.44 },
]

/**
 * The SYTHERIS wordmark with an ivy vine that grows around it on load: the stem draws itself under the
 * letters and climbs the last "S", leaves unfurl one after another, then keep swaying gently.
 */
export function VineWordmark({ className }: { className?: string }) {
  return (
    <span className={cn('sy-vine relative inline-flex items-center px-1.5 py-1', className)}>
      <svg aria-hidden="true" viewBox="0 0 120 42" className="pointer-events-none absolute -left-2.5 -top-2 h-[42px] w-[120px] overflow-visible text-primary" fill="none">
        <path className="sy-vine-stem" pathLength={1} d="M4 30C8 40 20 38 30 35S52 31 62 35 86 39 98 33 114 20 110 10C108 4 101 5 103 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path className="sy-vine-stem sy-vine-tendril" pathLength={1} d="M4 30C0 22 6 14 11 18 14 21 10 24 8 21" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        {LEAVES.map((l, i) => (
          <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.r}) scale(${l.s})`}>
            <g className="sy-vine-sway" style={{ '--d': `${l.d}s` } as React.CSSProperties}>
              <path className="sy-vine-leaf" d={LEAF} fill="currentColor" fillOpacity={i % 2 ? 0.95 : 0.7} />
            </g>
          </g>
        ))}
        <circle className="sy-vine-bud" cx="103" cy="10" r="1.8" />
      </svg>
      <span className="relative text-[19px] font-bold leading-none tracking-[-0.02em] transition-colors duration-500 group-hover:text-ink">SYTHERIS</span>
    </span>
  )
}
