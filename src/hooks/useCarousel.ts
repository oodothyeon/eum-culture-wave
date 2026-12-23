import { useCallback, useEffect, useRef, useState } from 'react'

const GAP_PX = 32 // matches gap-8

/**
 * Index-based horizontal carousel mechanics:
 * measures the real card width + gap, clamps the shift so the
 * track's right edge never passes the viewport's right edge, and
 * exposes `maxIndex` for pagination dots. Re-measures on resize.
 */
export function useCarousel(itemCount: number) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const firstCardRef = useRef<HTMLDivElement>(null)

  const [index, setIndex] = useState(0)
  const [metrics, setMetrics] = useState({ step: 0, maxShift: 0, maxIndex: 0 })

  const measure = useCallback(() => {
    const viewport = viewportRef.current
    const track = trackRef.current
    const card = firstCardRef.current
    if (!viewport || !track || !card) return
    const step = card.offsetWidth + GAP_PX
    const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth)
    // one dot per item: every dot maps to a real slide position (shift clamps at maxShift)
    const maxIndex = Math.max(0, itemCount - 1)
    setMetrics({ step, maxShift, maxIndex })
    setIndex((i) => Math.min(i, maxIndex))
  }, [])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure, itemCount])

  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])
  const next = useCallback(
    () => setIndex((i) => Math.min(metrics.maxIndex, i + 1)),
    [metrics.maxIndex],
  )
  const goTo = useCallback(
    (i: number) => setIndex(Math.max(0, Math.min(metrics.maxIndex, i))),
    [metrics.maxIndex],
  )

  const shift = metrics.step > 0 ? Math.min(index * metrics.step, metrics.maxShift) : 0

  return {
    viewportRef,
    trackRef,
    firstCardRef,
    index,
    maxIndex: metrics.maxIndex,
    shift,
    prev,
    next,
    goTo,
    atStart: index <= 0,
    atEnd: index >= metrics.maxIndex,
  }
}
