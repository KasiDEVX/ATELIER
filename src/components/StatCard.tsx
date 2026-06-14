import { useRef, useEffect } from 'react'
import { useReducedMotion, animate } from 'framer-motion'

interface StatCardProps {
  label: string
  value: number
  sub: string
  suffix?: string
}

export function StatCard({ label, value, sub, suffix = '' }: StatCardProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const prevValueRef = useRef<number>(value)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!ref.current) return

    const startValue = prevValueRef.current
    prevValueRef.current = value

    if (reduced || startValue === value) {
      ref.current.textContent = value.toLocaleString() + suffix
      return
    }

    const node = ref.current
    const controls = animate(startValue, value, {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1], // --ease-out
      onUpdate(val) {
        node.textContent = Math.round(val).toLocaleString() + suffix
      }
    })

    return () => controls.stop()
  }, [value, suffix, reduced])

  return (
    <div>
      <div className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-accent-2)]">{label}</div>
      <div className="type-stat mt-2 display leading-[0.95] text-[var(--color-ink)]">
        <span ref={ref} className="mono">{value.toLocaleString()}{suffix}</span>
      </div>
      <div className="mt-2 text-xs text-[var(--color-ink-3)]">{sub}</div>
    </div>
  )
}
export default StatCard
