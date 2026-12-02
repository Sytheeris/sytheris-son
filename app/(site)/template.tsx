'use client'

import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

/** Long, soft exponential ease-out: quick to respond, slow to settle, so every page glides into place. */
const EASE = [0.22, 1, 0.36, 1] as const

function hasWelcomeHandoff() {
  if (typeof window === 'undefined') return false
  try {
    return sessionStorage.getItem('sy-from-welcome') === '1'
  } catch {
    return false
  }
}

/**
 * One continuous transition for every route: the new page rises a few pixels out of a soft blur while it fades
 * in. Arriving from /hosgeldin, the dark veil the welcome page faded to dissolves away instead.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion()
  const [handoff] = useState(hasWelcomeHandoff)

  useEffect(() => {
    if (!handoff) return
    try {
      sessionStorage.removeItem('sy-from-welcome')
    } catch {}
  }, [handoff])

  return (
    <>
      {handoff && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[150] bg-scrim"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.1, delay: 0.1, ease: EASE }}
        />
      )}
      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18, filter: 'blur(8px)' }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: reduced ? 0.2 : 0.8, ease: EASE }}
        onAnimationComplete={(def) => {
          // A lingering `filter`/`transform` would create a containing block and break fixed/sticky children.
          if (def && typeof def === 'object' && 'filter' in def) {
            const el = document.getElementById('sy-page')
            if (el) {
              el.style.filter = ''
              el.style.transform = ''
            }
          }
        }}
        id="sy-page"
      >
        {children}
      </motion.div>
    </>
  )
}
