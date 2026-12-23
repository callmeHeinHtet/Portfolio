import { useEffect, useRef } from 'react'
import { FiX } from 'react-icons/fi'

export default function Inspector({ close }: { close: () => void }) {
  const dock = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const readout = useRef<HTMLElement>(null)

  useEffect(() => {
    const bounds = box.current!
    const panel = dock.current!
    const output = readout.current!
    let current: Element | null = document.querySelector('h1')
    let pointer: { x: number; y: number } | null = null
    let frame = 0

    function draw() {
      frame = 0
      if (pointer) {
        const el = document.elementFromPoint(pointer.x, pointer.y)
        if (el && !panel.contains(el)) current = el.closest('button, a, h1, h2, h3, p, label, img, svg') ?? el
      }
      if (!current?.isConnected) {
        bounds.hidden = true
        return
      }
      const { x, y, width, height } = current.getBoundingClientRect()
      bounds.hidden = false
      Object.assign(bounds.style, {
        transform: `translate(${x}px, ${y}px)`, width: width + 'px', height: height + 'px',
      })
      const css = getComputedStyle(current)
      const font = css.fontFamily.split(',')[0].replace(/["']/g, '').replace(' Variable', '')
      const label = current.localName
      const detail = label === 'img' ? (current as HTMLImageElement).alt : `${font} · ${parseFloat(css.fontSize).toFixed(1)}px`
      output.textContent = `<${label}>  ${Math.round(width)} × ${Math.round(height)}  ${detail}`
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function target(event: PointerEvent | FocusEvent) {
      if (!(event.target instanceof Element) || panel.contains(event.target)) return
      pointer = event instanceof PointerEvent ? { x: event.clientX, y: event.clientY } : null
      current = event.target
      schedule()
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
    }
    draw()
    window.addEventListener('pointermove', target)
    window.addEventListener('pointerdown', target)
    window.addEventListener('focusin', target)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', target)
      window.removeEventListener('pointerdown', target)
      window.removeEventListener('focusin', target)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule)
    }
  }, [close])

  return (
    <>
      <div ref={box} className="inspect-box" aria-hidden />
      <div ref={dock} className="inspect-dock">
        <div>
          <strong>Live CSS · Hover, tap or use Tab</strong>
          <code ref={readout} />
        </div>
        <button type="button" aria-label="Close inspector" onClick={close}><FiX /></button>
      </div>
    </>
  )
}
