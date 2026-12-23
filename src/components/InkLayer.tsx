'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { FiCornerUpLeft, FiTrash2, FiX } from 'react-icons/fi'
import styles from './InkLayer.module.css'

const pens = [
  { name: 'Accent pen', color: 'var(--blue)', width: 4, opacity: 1 },
  { name: 'Black pen', color: 'var(--ink)', width: 4, opacity: 1 },
  { name: 'Red pen', color: '#ed3532', width: 4, opacity: 1 },
  { name: 'Yellow highlighter', color: 'var(--yellow)', width: 22, opacity: .5 },
]

type Stroke = { d: string; pen: typeof pens[number] }
type Drag = { id: number; x: number; y: number; path: string }
type Props = { active: boolean; onChange: (dirty: boolean) => void; close: () => void }

export default function InkLayer({ active, onChange, close }: Props) {
  const [pen, setPen] = useState(pens[0])
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const surface = useRef<SVGSVGElement>(null)
  const palette = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const dirty = strokes.length > 0

  const stop = useCallback(() => {
    const current = drag.current
    drag.current = null
    if (current && surface.current?.hasPointerCapture(current.id)) {
      surface.current.releasePointerCapture(current.id)
    }
  }, [])

  const undo = useCallback(() => {
    stop()
    setStrokes(previous => previous.slice(0, -1))
  }, [stop])

  useEffect(() => { onChange(dirty) }, [dirty, onChange])

  useEffect(() => {
    if (active && document.activeElement?.matches('.tools button:focus-visible')) {
      palette.current?.querySelector('button')?.focus({ preventScroll: true })
    }
  }, [active])

  useEffect(() => {
    if (!active) {
      stop()
      return
    }
    function onKey(event: KeyboardEvent) {
      if (!dirty || event.defaultPrevented || event.shiftKey || event.altKey) return
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return
      if (event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.closest('input, textarea, select'))) return
      event.preventDefault()
      undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, dirty, stop, undo])

  function draw(event: ReactPointerEvent<SVGSVGElement>) {
    if (!active) return
    const start = event.type === 'pointerdown'
    if (start ? drag.current || event.button !== 0 : drag.current?.id !== event.pointerId) return

    const svg = event.currentTarget
    const rect = svg.getBoundingClientRect()
    const scaleX = 10000 / rect.width
    const scaleY = 10000 / rect.height
    const point = (e: PointerEvent) => ({
      x: Math.round((e.clientX - rect.left) * scaleX),
      y: Math.round((e.clientY - rect.top) * scaleY),
    })
    if (start) {
      svg.setPointerCapture(event.pointerId)
      const { x, y } = point(event.nativeEvent)
      const path = `M${x} ${y}`
      drag.current = { id: event.pointerId, x, y, path }
      setStrokes(previous => [...previous, { d: path + 'h.01', pen }])
      return
    }

    const line = drag.current!
    const samples = event.nativeEvent.getCoalescedEvents?.()
    let moved = false
    for (const sample of samples?.length ? samples : [event.nativeEvent]) {
      const { x, y } = point(sample)
      if (Math.hypot((x - line.x) / scaleX, (y - line.y) / scaleY) < 1) continue
      // Consecutive quadratic curves meet at the midpoint with a shared tangent.
      line.path += `Q${line.x} ${line.y} ${(line.x + x) / 2} ${(line.y + y) / 2}`
      line.x = x
      line.y = y
      moved = true
    }
    if (moved) {
      const d = `${line.path}L${line.x} ${line.y}`
      setStrokes(previous => [...previous.slice(0, -1), { ...previous[previous.length - 1], d }])
    }
    if (event.type === 'pointerup') stop()
  }

  return (
    <div className={styles.layer} data-active={active}>
      <svg ref={surface} className={styles.surface} viewBox="0 0 10000 10000" preserveAspectRatio="none"
        aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round"
        onPointerDown={draw} onPointerMove={draw} onPointerUp={draw}
        onLostPointerCapture={event => { if (drag.current?.id === event.pointerId) stop() }}>
        {strokes.map(({ d, pen }, index) => (
          <path key={index} d={d} stroke={pen.color} strokeWidth={pen.width} strokeOpacity={pen.opacity}
            vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {active && (
        <div ref={palette} className={styles.palette} role="group" aria-label="Drawing tools">
          {pens.map(item => (
            <button key={item.name} type="button" aria-label={item.name} title={item.name}
              aria-pressed={pen === item} onClick={() => setPen(item)}>
              <span className={styles.swatch} style={{ backgroundColor: item.color }} />
            </button>
          ))}
          <span className={styles.separator} aria-hidden="true" />
          <button type="button" title="Undo (Ctrl/⌘ + Z)" aria-label="Undo drawing"
            aria-keyshortcuts="Control+Z Meta+Z" disabled={!dirty} onClick={undo}>
            <FiCornerUpLeft aria-hidden />
          </button>
          <button type="button" title="Clear drawing" aria-label="Clear drawing" disabled={!dirty}
            onClick={() => { stop(); setStrokes([]) }}>
            <FiTrash2 aria-hidden />
          </button>
          <button type="button" title="Finish drawing" aria-label="Finish drawing" onClick={close}>
            <FiX aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}
