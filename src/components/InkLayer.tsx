import { useCallback, useEffect, useRef, useState, type MutableRefObject, type PointerEvent as ReactPointerEvent } from 'react'
import { FiCornerUpLeft, FiTrash2, FiX } from 'react-icons/fi'
import styles from './InkLayer.module.css'

const pens = [
  ['Blue', '#2946f6'],
  ['Black', '#171711'],
  ['Red', '#e63627'],
  ['Gold', '#ffc600'],
]

type Point = { x: number; y: number }
type Stroke = { points: Point[]; color: string; path: string }
type Props = {
  active: boolean
  erasing: boolean
  lines: MutableRefObject<Point[][]>
  close: () => void
}

// SVG uses document pixels, so the drawing and mini Hein share one collision surface.
export default function InkLayer({ active, erasing, lines, close }: Props) {
  const [pen, setPen] = useState(pens[0])
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const drag = useRef<{ id: number; stroke: Stroke }>()
  const live = useRef<SVGPathElement>(null)
  const surface = useRef<SVGSVGElement>(null)
  const update = useCallback((next: Stroke[]) => {
    lines.current = next.map(stroke => stroke.points)
    setStrokes(next)
  }, [lines])

  const undo = useCallback(() => {
    if (!drag.current) update(strokes.slice(0, -1))
  }, [strokes, update])

  useEffect(() => {
    if (!active) {
      if (drag.current) update([...strokes, drag.current.stroke])
      drag.current = undefined
      live.current?.removeAttribute('d')
      return
    }
    function key(event: KeyboardEvent) {
      if (event.defaultPrevented || event.shiftKey || event.altKey || !strokes.length) return
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return
      event.preventDefault()
      undo()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [active, strokes, undo, update])

  useEffect(() => {
    if (!erasing) return
    function erase(event: PointerEvent) {
      if (!(event.buttons & 1) || !event.isPrimary) return
      const hit = document.elementFromPoint(event.clientX, event.clientY)
      const index = hit?.getAttribute('data-stroke')
      if (index != null && surface.current?.contains(hit)) {
        update(strokes.filter((_, i) => i !== Number(index)))
      }
    }
    document.addEventListener('pointerdown', erase, true)
    document.addEventListener('pointermove', erase, true)
    return () => {
      document.removeEventListener('pointerdown', erase, true)
      document.removeEventListener('pointermove', erase, true)
    }
  }, [erasing, strokes, update])

  function draw(event: ReactPointerEvent<SVGSVGElement>) {
    if (!active || !event.isPrimary) return
    if (event.type === 'pointerdown') {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      const start = { x: event.pageX, y: event.pageY }
      const stroke = { points: [start], color: pen[1], path: 'M' + start.x + ' ' + start.y + 'h.01' }
      drag.current = { id: event.pointerId, stroke }
      lines.current = [...lines.current, stroke.points]
      live.current?.setAttribute('d', stroke.path)
      return
    }
    if (event.pointerId !== drag.current?.id) return
    const { stroke } = drag.current
    const { points } = stroke
    const samples = event.nativeEvent.getCoalescedEvents?.()
    let changed = false
    for (const sample of samples?.length ? samples : [event.nativeEvent]) {
      const point = { x: Math.round(sample.pageX), y: Math.round(sample.pageY) }
      const last = points[points.length - 1]
      if (Math.hypot(point.x - last.x, point.y - last.y) < 3) continue
      points.push(point)
      stroke.path += 'L' + point.x + ' ' + point.y
      changed = true
    }
    if (changed) live.current?.setAttribute('d', stroke.path)
  }

  function finish(event: ReactPointerEvent<SVGSVGElement>) {
    if (drag.current?.id !== event.pointerId) return
    update([...strokes, drag.current.stroke])
    drag.current = undefined
    live.current?.removeAttribute('d')
  }

  return (
    <>
      <svg ref={surface} className={styles.surface} data-active={active} aria-hidden="true"
        fill="none" strokeLinecap="round" strokeLinejoin="round"
        onPointerDown={draw} onPointerMove={draw} onPointerUp={draw}
        onLostPointerCapture={finish}>
        <path ref={live} stroke={pen[1]} strokeWidth="5" />
        {strokes.map(({ path, color }, i) => (
          <g key={i}>
            <path d={path} stroke={color} strokeWidth="5" />
            {erasing && <path data-play-control="" data-stroke={i} d={path} stroke="transparent" strokeWidth="26" />}
          </g>
        ))}
      </svg>
      {active && (
        <div data-play-control="" className={styles.palette} role="group" aria-label="Drawing tools">
          {pens.map(item => (
            <button key={item[0]} type="button" aria-label={item[0] + ' pen'} title={item[0] + ' pen'}
              aria-pressed={pen === item} onClick={() => setPen(item)}>
              <span className={styles.swatch} style={{ backgroundColor: item[1] }} />
            </button>
          ))}
          <span className={styles.separator} aria-hidden="true" />
          <button type="button" title="Undo (Ctrl/⌘ + Z)" aria-label="Undo drawing"
            aria-keyshortcuts="Control+Z Meta+Z" disabled={!strokes.length} onClick={undo}>
            <FiCornerUpLeft aria-hidden />
          </button>
          <button type="button" title="Clear drawing" aria-label="Clear drawing" disabled={!strokes.length}
            onClick={() => { drag.current = undefined; update([]) }}>
            <FiTrash2 aria-hidden />
          </button>
          <button type="button" title="Finish drawing" aria-label="Finish drawing" onClick={close}>
            <FiX aria-hidden />
          </button>
        </div>
      )}
    </>
  )
}
