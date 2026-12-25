import { useRef, type PointerEvent } from 'react'

export const headline = ['Check-ins &', 'kick drums.']

function line(text: string) {
  return Array.from(text, (char, i) => char === ' ' ? ' ' : (
    <span key={i} data-letter="" data-toy="letter"
      className={char === '&' ? 'ampersand' : char === '.' ? 'period' : undefined}>{char}</span>
  ))
}

function springBack(el: HTMLElement) {
  const from = el.style.transform
  el.style.transform = ''
  el.removeAttribute('data-grabbed')
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  el.animate([
    { transform: from || 'translateY(0)' },
    { transform: 'translateY(-.12em) rotate(-6deg)', offset: .6 },
    { transform: 'translateY(.035em) rotate(2deg)', offset: .82 },
    { transform: 'none' },
  ], { duration: 480, easing: 'ease-out' })
}

export default function KineticTitle({ playing }: { playing: boolean }) {
  const drag = useRef<{ el: HTMLElement; x: number; y: number; pointer: number }>()

  function grab(event: PointerEvent) {
    const el = event.target
    if (drag.current || playing || event.button !== 0 || !(el instanceof HTMLElement) || !el.hasAttribute('data-letter')) return
    el.getAnimations().forEach(a => a.cancel())
    el.setPointerCapture(event.pointerId)
    el.setAttribute('data-grabbed', '')
    drag.current = { el, x: event.clientX, y: event.clientY, pointer: event.pointerId }
  }
  function move(event: PointerEvent) {
    const start = drag.current
    if (!start || event.pointerId !== start.pointer) return
    const x = event.clientX - start.x
    const y = event.clientY - start.y
    start.el.style.transform = `translate(${x}px,${y}px) rotate(${Math.min(35, Math.max(-35, x * .18))}deg)`
  }
  function release(event: PointerEvent) {
    if (event.pointerId !== drag.current?.pointer) return
    springBack(drag.current.el)
    drag.current = undefined
  }

  return (
    <span className="type-stage" aria-hidden="true" onPointerDown={grab} onPointerMove={move}
      onLostPointerCapture={release}>
      <span className="title-line">{line(headline[0])}</span>{' '}
      <span className="title-line">{line(headline[1])}
        <svg aria-hidden="true" className="swash" viewBox="0 0 476 34" preserveAspectRatio="none">
          <path d="M4 25Q236 -9 469 10C485 12 470 15 449 15Q234 7 37 30Q-11 36 4 25Z" />
          <path d="M93 31Q212 12 395 18L345 20Q191 22 108 33Z"/>
        </svg>
      </span>
    </span>
  )
}
