import { useRef, useEffect } from 'react'
import { useReducedMotion, animate } from 'framer-motion'

interface ProgressRingProps {
  pct: number
  size?: number
}

export function ProgressRing({ pct, size = 160 }: ProgressRingProps) {
  const ringRef = useRef<SVGCircleElement>(null)
  const fillRef = useRef<SVGCircleElement>(null)
  const valueRef = useRef<HTMLSpanElement>(null)
  const prevPctRef = useRef<number>(pct)
  const reduced = useReducedMotion()
  const R = 56
  const C = 2 * Math.PI * R

  useEffect(() => {
    if (!ringRef.current || !fillRef.current || !valueRef.current) return

    const startPct = prevPctRef.current
    prevPctRef.current = pct

    if (reduced) {
      ringRef.current.style.strokeDashoffset = String(C - (C * pct) / 100)
      fillRef.current.style.opacity = '1'
      valueRef.current.textContent = `${pct}%`
      return
    }

    // Gentle opacity fade on fill on mount
    fillRef.current.style.opacity = '1'

    // Animate stroke dashoffset
    const controlsRing = animate(
      C - (C * startPct) / 100,
      C - (C * pct) / 100,
      {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1], // --ease-out
        onUpdate(value) {
          if (ringRef.current) {
            ringRef.current.style.strokeDashoffset = String(value)
          }
        }
      }
    )

    // Animate text counter
    const controlsText = animate(startPct, pct, {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(value) {
        if (valueRef.current) {
          valueRef.current.textContent = Math.round(value) + '%'
        }
      }
    })

    return () => {
      controlsRing.stop()
      controlsText.stop()
    }
  }, [pct, reduced])

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 160 160" className="-rotate-90">
        <defs>
          <linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-accent-3)" />
            <stop offset="55%" stopColor="var(--color-accent)" />
            <stop offset="100%" stopColor="var(--color-accent-2)" />
          </linearGradient>
        </defs>
        <circle cx="80" cy="80" r={R} fill="none" stroke="var(--color-rule)" strokeWidth="1" />
        <circle
          ref={ringRef}
          cx="80"
          cy="80"
          r={R}
          fill="none"
          stroke="url(#ringGold)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={C}
          style={{ strokeDashoffset: C - (C * prevPctRef.current) / 100 }}
        />
        <circle
          ref={fillRef}
          cx="80"
          cy="80"
          r={R - 8}
          fill="var(--color-accent-04)"
          style={{ opacity: 0 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="display text-[44px] leading-none text-[var(--color-ink)]">
            <span ref={valueRef}>{pct}%</span>
          </div>
          <div className="mt-1 mono text-[10px] tracking-[0.2em] text-[var(--color-ink-3)]">COMPLETE</div>
        </div>
      </div>
    </div>
  )
}
export default ProgressRing
