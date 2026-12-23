'use client'

import { useEffect, useRef, type MutableRefObject } from 'react'
import { drawBuddy, type Pose } from './buddyArt'
import { advance, clamp, leap, type Body, type Point, type World } from './buddyMotion'
import { createSpeech } from './buddySpeech'
import { returnToLaptop } from './returnToLaptop'
import styles from './Buddy.module.css'

type Props = {
  lines: MutableRefObject<Point[][]>
  onShake: () => void
  returning: boolean
  onLand: () => void
}
type Drag = {
  id: number; dx: number; dy: number; moved: boolean
  history: { x: number; y: number; time: number }[]
  pivot: Point; direction: Point; lastTurn: number; turns: number
}

function measure(): World {
  const left = window.scrollX + 30
  const right = window.scrollX + document.documentElement.clientWidth - 30
  const y = window.scrollY + window.innerHeight - 22
  const header = document.querySelector('.site-header')?.getBoundingClientRect()
  const top = Math.min(y, window.scrollY + Math.max(0, header?.bottom ?? 0) + 52)
  const world: World = { top, left, right, y, ledges: [] }
  for (const element of Array.from(document.querySelectorAll('[data-platform], [data-letter]'))) {
    if (element.closest('[data-erased]')) continue
    const r = element.getBoundingClientRect()
    const edge = {
      left: Math.max(left, r.left + window.scrollX),
      right: Math.min(right, r.right + window.scrollX),
      y: r.top + window.scrollY,
    }
    if (edge.y < top || edge.y >= y || edge.right - edge.left <= 22 || !r.height) continue
    world.ledges.push(edge)
    if (element.closest('#play-dock')) world.dock = edge
  }
  return world
}

function nearest(b: Body, world: World, initial = false) {
  let distance = Infinity
  let target
  for (const edge of world.ledges) {
    const dx = clamp(b.x, edge.left, edge.right) - b.x
    const dy = edge.y - b.y
    if (initial && edge === world.dock && world.ledges.length > 1) continue
    if (!initial && (Math.abs(dy) < 8 || Math.abs(dx) > 300 || dy < -540)) continue
    const cost = Math.abs(dx) + Math.abs(dy) + (dx * b.facing < 0 ? 80 : 0)
    if (cost < distance) { distance = cost; target = edge }
  }
  return target
}

export default function Buddy({ lines, onShake, returning, onLand }: Props) {
  const button = useRef<HTMLButtonElement>(null)
  const trail = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const node = button.current!
    const ctx = node.querySelector('canvas')!.getContext('2d')!
    const bubble = node.querySelector('span')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    if (returning) {
      bubble.textContent = ''
      if (reduced.matches || !node.dataset.pose) return onLand()
      return returnToLaptop(node, ctx, trail.current!, onLand)
    }
    const b: Body = { x: 0, y: 0, vx: 0, vy: 0, facing: -1, support: null, sliding: false }
    let world = measure()
    let drag: Drag | null = null
    let steer = 0, frame = 0, last = performance.now(), measured = last
    let resting = last, nextLeap = last, scrollEnd = 0
    let hover = false, lastPose = '', lastTick = -1
    const speech = createSpeech(last)
    let quiet = false, ceiling = 0, floor = 0, width = 0, height = 0

    function wake() {
      resting = performance.now() + 9000
      nextLeap = performance.now() + 2000
    }

    function summon() {
      if (drag) return
      wake()
      world = measure()
      const art = document.querySelector('.character:not([data-erased])')?.getBoundingClientRect()
      const fromPortrait = art && art.width > 0 && art.top + art.height / 2 > 0 && art.top + art.height / 2 < innerHeight
      b.x = fromPortrait ? art.left + art.width / 2 + scrollX : (world.left + world.right) / 2
      b.y = fromPortrait ? clamp(art.top + art.height * .58 + scrollY, world.top, world.y) : (world.top + world.y) / 2
      b.facing = b.x > (world.left + world.right) / 2 ? -1 : 1
      const target = nearest(b, world, true) ?? world
      if (!fromPortrait || reduced.matches) {
        b.x = (target.left + target.right) / 2
        b.y = Math.max(world.top, target.y - (reduced.matches ? 0 : 64))
        b.vy = b.vx = 0
        b.support = null
      } else {
        leap(b, world, target)
      }
    }

    function jump() {
      if (drag) return
      wake()
      b.vy = -665
      b.vx = (steer || b.facing) * 162
      b.support = null
    }

    function showSpeech(time: number, pose: Pose, measuring: boolean) {
      if (measuring) {
        quiet = document.hidden || time < scrollEnd || !!document.querySelector('dialog[open]') ||
          !!document.activeElement?.matches('input, textarea, select, [contenteditable]')
      }
      const words = speech(time, pose, b.support === 'ink', quiet)
      const changed = bubble.textContent !== words
      if (changed) bubble.textContent = words
      if (!words) return false
      if (changed || measuring) {
        width = bubble.offsetWidth
        height = bubble.offsetHeight
        const palette = document.querySelector('[aria-label="Drawing tools"]')
        const hint = document.querySelector('#play-dock [role="status"]:not(:empty)')
        ceiling = palette?.getBoundingClientRect().bottom ?? world.top - scrollY - 52
        floor = hint?.getBoundingClientRect().top ?? (world.dock ?? world).y - scrollY
      }
      // Shift the balloon at screen edges but keep its tail pointing at Hein.
      const inset = width / 2 + 12
      const shift = Math.round(clamp(b.x, world.left - 30 + inset, world.right + 30 - inset) - b.x)
      const feet = b.y - scrollY
      const below = feet - 68 - height < ceiling + 8
      const top = below ? feet + 12 : feet - 68 - height
      const fits = top >= ceiling + 8 && top + height <= floor - 8
      bubble.style.visibility = fits ? 'visible' : 'hidden'
      bubble.style.setProperty('--shift', shift + 'px')
      bubble.toggleAttribute('data-below', below)
      return fits
    }

    function step(time: number) {
      const elapsed = Math.min((time - last) / 1000, .055)
      last = time
      const measuring = time - measured > 120 || time < scrollEnd
      if (measuring) {
        world = measure()
        measured = time
      }
      if (time > resting + 4500) wake()
      const sleep = !steer && !hover && (reduced.matches || time > resting)
      if (!drag) {
        if (steer) {
          b.facing = steer
          if (!b.support) b.vx = steer * 210
        }
        if (!steer && !hover && !sleep && b.support && b.support !== 'ink' &&
          time > nextLeap && time > scrollEnd) {
          const target = nearest(b, world)
          if (target) leap(b, world, target)
          nextLeap = time + 3200
        }
        const walk = steer ? 210 * steer : sleep || hover ? 0 : 86 * b.facing
        const n = Math.ceil(elapsed * 144)
        for (let i = 0; i < n; i++) advance(b, world, lines.current, walk, elapsed / n)
      }
      let pose: Pose = drag ? 'held' : !b.support ? 'air' : b.sliding ? 'slide' :
        hover ? 'wave' : sleep && !reduced.matches ? 'sleep' : Math.abs(b.vx) > 4 ? 'walk' : 'idle'
      const talking = showSpeech(time, pose, measuring)
      if (talking && pose === 'sleep') pose = 'idle'
      const tick = reduced.matches ? 1 : Math.floor(time / 105)
      const expression = pose + b.facing + talking
      if (lastTick !== tick || lastPose !== expression) {
        drawBuddy(ctx, pose, tick, b.facing, talking)
        lastTick = tick
        lastPose = expression
        node.dataset.pose = pose
      }
      node.style.transform = `translate3d(${Math.round(b.x - scrollX)}px,${Math.round(b.y - scrollY)}px,0)`
      frame = requestAnimationFrame(step)
    }

    function grab(event: PointerEvent) {
      if (drag || event.button !== 0) return
      event.preventDefault()
      wake()
      node.setPointerCapture(event.pointerId)
      drag = {
        id: event.pointerId, dx: b.x - event.pageX, dy: b.y - event.pageY, moved: false,
        history: [{ x: event.pageX, y: event.pageY, time: event.timeStamp }],
        pivot: { x: event.pageX, y: event.pageY }, direction: { x: 0, y: 0 }, lastTurn: 0, turns: 0,
      }
      b.support = null
      b.vx = b.vy = 0
    }

    function move(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return
      const { pageX: x, pageY: y, timeStamp: time } = event
      const dx = x - drag.pivot.x, dy = y - drag.pivot.y
      const distance = Math.hypot(dx, dy)
      if (distance > 6) drag.moved = true
      if (!drag.moved) return
      b.x = clamp(x + drag.dx, world.left, world.right)
      b.y = clamp(y + drag.dy, world.top, world.y)
      const history = drag.history
      history.push({ x, y, time })
      while (history.length > 1 && history[1].time < time - 80) history.shift()
      if (distance > 27 && drag.turns < 4) {
        const direction = { x: dx / distance, y: dy / distance }
        if (drag.direction.x * direction.x + drag.direction.y * direction.y < -.45) {
          drag.turns = time - drag.lastTurn > 360 ? 1 : drag.turns + 1
          drag.lastTurn = time
          if (drag.turns === 4) onShake()
        }
        drag.direction = direction
        drag.pivot = { x, y }
      }
    }

    function release(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return
      const { moved, history } = drag
      drag = null
      wake()
      if (event.type !== 'pointerup') return
      if (!moved) { jump(); return }
      const start = history[0]
      const dt = Math.max(16, event.timeStamp - start.time) / 1000
      if (event.timeStamp - history[history.length - 1].time < 100) {
        b.vx = clamp((event.pageX - start.x) / dt, -1350, 1350)
        b.vy = clamp((event.pageY - start.y) / dt, -1250, 1250)
        b.facing = Math.sign(b.vx) || b.facing
      }
    }

    function keyboard(event: KeyboardEvent) {
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        if (!event.repeat && event.type === 'keydown') jump()
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        wake()
        steer = event.type === 'keydown' ? event.key === 'ArrowLeft' ? -1 : 1 : 0
      }
    }

    function scroll() {
      scrollEnd = performance.now() + 160
      if (!drag) {
        wake()
        nextLeap = scrollEnd
      }
    }
    const events = new AbortController()
    const options = { signal: events.signal }
    node.addEventListener('pointerdown', grab, options)
    node.addEventListener('pointermove', move, options)
    node.addEventListener('pointerup', release, options)
    node.addEventListener('pointercancel', release, options)
    node.addEventListener('lostpointercapture', release, options)
    node.addEventListener('pointerenter', e => { hover = e.pointerType === 'mouse'; wake() }, options)
    node.addEventListener('pointerleave', () => { hover = false }, options)
    node.addEventListener('click', e => { if (e.detail === 0) jump() }, options)
    node.addEventListener('keydown', keyboard, options)
    node.addEventListener('keyup', keyboard, options)
    node.addEventListener('blur', () => { steer = 0 }, options)
    window.addEventListener('scroll', scroll, options)
    window.addEventListener('resize', scroll, options)
    window.addEventListener('playground:jump', jump, options)
    window.addEventListener('playground:summon', summon, options)
    summon()
    frame = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(frame)
      events.abort()
    }
  }, [lines, onShake, returning, onLand])

  return (
    <>
      <button type="button" className={styles.buddy} ref={button} data-play-control="" disabled={returning}
        aria-label="Mini Hein. Tap to jump, drag to throw, or use the arrow keys.">
        <canvas width={32} height={34} aria-hidden />
        <span className={styles.speech} aria-hidden />
      </button>
      {returning && <canvas ref={trail} className={styles.trail} aria-hidden />}
    </>
  )
}
