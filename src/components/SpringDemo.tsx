'use client'

import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import Flower from './Flower'
import styles from './Skills.module.css'

export default function SpringDemo() {
  const [bounce, setBounce] = useState(60)
  const pad = useRef<HTMLDivElement>(null)
  const flower = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ id: number; x: number; y: number }>()
  const animation = useRef<Animation>()

  function spring(x = 0, y = -90, value = bounce) {
    const el = flower.current!
    animation.current?.cancel()
    el.style.transform = ''
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Displacement of an underdamped spring starting at rest.
    const decay = 14 - value * .115
    const duration = 7 / decay
    const frames = Array.from({ length: 121 }, (_, i) => {
      const t = i / 120 * duration
      const r = Math.exp(-decay * t) * (Math.cos(17 * t) + decay / 17 * Math.sin(17 * t))
      return { transform: `translate(${x * r}px, ${y * r}px) rotate(${x * r * .4}deg)` }
    })
    animation.current = el.animate(frames, { duration: duration * 1000 })
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current
    if (!current || event.pointerId !== current.id) return
    const rect = pad.current!.getBoundingClientRect()
    const limit = (d: number, max: number) => Math.sign(d) * Math.min(Math.abs(d), Math.max(0, max / 2 - 48))
    current.x = limit(event.clientX - rect.left - rect.width / 2, rect.width)
    current.y = limit(event.clientY - rect.top - rect.height / 2, rect.height)
    event.currentTarget.style.transform = `translate(${current.x}px, ${current.y}px) rotate(${current.x * .4}deg)`
  }

  return (
    <div className={styles.spring}>
      <div ref={pad} className={styles.grid}>
        <button type="button" ref={flower} aria-label="Bounce the flower"
          onPointerDown={event => {
            if (drag.current || event.button !== 0) return
            animation.current?.cancel()
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.current = { id: event.pointerId, x: 0, y: 0 }
          }}
          onPointerMove={move}
          onLostPointerCapture={event => {
            if (event.pointerId !== drag.current?.id) return
            const { x, y } = drag.current
            drag.current = undefined
            if (Math.hypot(x, y) > 5) spring(x, y)
            else spring()
          }}
          onClick={event => { if (!event.detail) spring() }}>
          <Flower />
        </button>
      </div>
      <label>Bounce
        <input type="range" min="0" max="100" value={bounce} onChange={event => {
          setBounce(event.target.valueAsNumber)
          spring(0, -90, event.target.valueAsNumber)
        }} />
        <output>{bounce}%</output>
      </label>
    </div>
  )
}
