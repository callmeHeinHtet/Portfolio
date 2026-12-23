'use client'

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { FiRefreshCw, FiZap } from 'react-icons/fi'

type Physics = ReturnType<typeof import('./typePhysics').dropType>
type Props = {
  stage: RefObject<HTMLDivElement>
  gravity: boolean
  exit: () => void
}

function word(text: string) {
  return Array.from(text, (char, i) => (
    <span key={i} data-letter="" className={char === '.' ? 'period' : undefined}>{char}</span>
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

export default function KineticTitle({ stage, gravity, exit }: Props) {
  const physics = useRef<Physics>()
  const toss = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ el: HTMLElement; x: number; y: number; pointer: number }>()
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (ready && document.activeElement?.matches('.tools button:focus-visible')) {
      toss.current?.focus({ preventScroll: true })
    }
  }, [ready])

  useEffect(() => {
    if (!gravity) return
    let active = true
    setFailed(false)
    import('./typePhysics').then(({ dropType }) => {
      if (!active || !stage.current) return
      physics.current = dropType(stage.current)
      setReady(true)
    }).catch(() => { if (active) setFailed(true) })
    return () => {
      active = false
      physics.current?.stop()
      physics.current = undefined
      setReady(false)
    }
  }, [stage, gravity])

  function grab(event: PointerEvent) {
    const el = event.target
    if (drag.current || gravity || event.button !== 0 || !(el instanceof HTMLElement) || !el.hasAttribute('data-letter')) return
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
    <div className="type-stage">
      <h1 aria-label="Full-stack Developer." onPointerDown={grab} onPointerMove={move}
        onLostPointerCapture={release}>
        <span aria-hidden className="title-line">{word('Full-stack')}</span>
        <span aria-hidden className="title-line">{word('Developer.')}
          <svg className="swash" viewBox="0 0 476 34" preserveAspectRatio="none">
            <path d="M4 25Q236 -9 469 10C485 12 470 15 449 15Q234 7 37 30Q-11 36 4 25Z" />
            <path d="M93 31Q212 12 395 18L345 20Q191 22 108 33Z"/>
          </svg>
        </span>
      </h1>
      {gravity && ready && (
        <div className="type-controls">
          <p>Throw the letters!</p>
          <div>
            <button type="button" ref={toss} onClick={() => physics.current?.launch()}><FiZap aria-hidden /> Toss again</button>
            <button type="button" onClick={exit}><FiRefreshCw aria-hidden /> Rebuild</button>
          </div>
        </div>
      )}
      {gravity && failed && <button className="physics-error" onClick={exit}>Gravity couldn’t load. Return to Move.</button>}
    </div>
  )
}
