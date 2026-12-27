import { Bodies, Body, Composite, Engine, Sleeping } from 'matter-js'

type Mode = 'gravity' | 'draw' | 'off'
type Point = { x: number; y: number }
type Toy = Point & { el: HTMLElement; angle: number; scale: number }
type Drag = Point & {
  id: number; toy: Toy; body: Body; anchor: Point; origin: Point; last: Point; velocity: Point; time: number
}

const controls = '#play-dock,[data-play-control],dialog,form,input,textarea,select,[contenteditable=true]'
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const point = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY })

// Use individual transform properties so existing artwork transforms and React styles survive.
const rules = `
html[data-toy-mode] [data-toy] {
  cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none;
  -webkit-touch-callout: none;
}
html[data-toy-mode] [data-toy][data-held] { cursor: grabbing; z-index: 12; }
html[data-toy-mode] [data-toy] [data-play-control] { cursor: var(--cursor-hand); }
[data-toy][data-moved] {
  translate: var(--toy-offset); rotate: var(--toy-angle); scale: var(--toy-scale);
  transform-origin: center; transition: none; z-index: 5;
}
[data-toy][data-moved="static"] { position: relative; }
`

function paint(toy: Toy) {
  const { el, x, y, angle, scale } = toy
  if (!el.hasAttribute('data-moved')) el.dataset.moved = getComputedStyle(el).position
  el.style.setProperty('--toy-offset', x + 'px ' + y + 'px')
  el.style.setProperty('--toy-angle', angle + 'rad')
  el.style.setProperty('--toy-scale', String(scale))
}

function restore({ el, x, y, angle, scale }: Toy, animate: boolean) {
  delete el.dataset.moved
  el.style.removeProperty('--toy-offset')
  el.style.removeProperty('--toy-angle')
  el.style.removeProperty('--toy-scale')
  if (animate && el.isConnected && (x || y || angle || scale !== 1)) {
    el.animate([
      { translate: x + 'px ' + y + 'px', scale: String(scale), rotate: angle + 'rad' },
      { translate: 'none', scale: 'none', rotate: 'none' },
    ], { duration: 420, easing: 'cubic-bezier(.2,.73,.2,1.12)' })
  }
}

export function createToys() {
  const style = document.createElement('style')
  style.textContent = rules
  document.head.append(style)
  const toys = new Map<HTMLElement, Toy>()
  const engine = Engine.create({ enableSleeping: true })
  const falling = new Map<Toy, { body: Body; origin: Point }>()
  const events = new AbortController()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let active = false
  let drag: Drag | undefined
  let ignoreClick = false
  let frame = 0
  let refreshTimer = 0
  let last = 0
  let lag = 0
  let width = 0
  let height = 0

  function track(el: HTMLElement) {
    const old = toys.get(el)
    if (old) return old
    const toy = { el, x: 0, y: 0, angle: 0, scale: 1 }
    toys.set(el, toy)
    return toy
  }

  function release() {
    if (!drag) return
    const { id, toy, body, velocity, time } = drag
    drag = undefined
    delete toy.el.dataset.held
    if (toy.el.hasPointerCapture(id)) toy.el.releasePointerCapture(id)
    Body.setStatic(body, false)
    Sleeping.set(body, false)
    if (performance.now() - time < 100) {
      Body.setVelocity(body, velocity)
      Body.setAngularVelocity(body, velocity.x * .012)
    }
    wake()
  }

  function pause() {
    release()
    cancelAnimationFrame(frame)
    clearTimeout(refreshTimer)
    frame = lag = 0
    falling.clear()
    Composite.clear(engine.world, false)
    Engine.clear(engine)
  }

  function wake() {
    if (frame || document.hidden) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  // Fixed time steps make the same gestures work on both 60 Hz and 120 Hz screens.
  function tick(now: number) {
    frame = 0
    lag += clamp(now - last, 0, 50)
    last = now
    const dt = 1000 / 60
    if (lag < dt) {
      frame = requestAnimationFrame(tick)
      return
    }
    let moving = false
    while (lag >= dt) {
      lag -= dt
      Engine.update(engine, dt)
    }
    falling.forEach(({ body, origin }, toy) => {
      if (body.isStatic) return
      if (body.speed > 26) Body.setSpeed(body, 26)
      const { x, y } = body.position
      if (x < 0 || y < 0 || x > width || y > height) {
        Body.setPosition(body, { x: clamp(x, 16, width - 16), y: clamp(y, 16, height - 16) })
      }
      toy.x = body.position.x - origin.x
      toy.y = body.position.y - origin.y
      toy.angle = body.angle
      paint(toy)
      if (!body.isSleeping) moving = true
    })
    if (moving) frame = requestAnimationFrame(tick)
  }

  // Physics operates on one viewport at a time. Leave settled pieces on the page
  // where they fell instead of dragging a growing pile along as the visitor scrolls.
  function scene() {
    if (!active) return
    if (drag) { refresh(); return }
    const previousWidth = width, previousHeight = height
    width = document.documentElement.clientWidth
    const dock = document.getElementById('play-dock')?.getBoundingClientRect()
    height = dock && dock.top > innerHeight * .7 ? Math.min(dock.top - 7, innerHeight) : innerHeight
    const settled = new Set<Toy>()
    if (width === previousWidth && height === previousHeight) {
      falling.forEach(({ body }, toy) => { if (body.isSleeping || body.isStatic) settled.add(toy) })
    }
    pause()
    const wall = (x: number, y: number, w: number, h: number) => Bodies.rectangle(x, y, w, h, { isStatic: true })
    Composite.add(engine.world, [
      wall(width / 2, -70, width + 280, 140), wall(width / 2, height + 70, width + 280, 140),
      wall(-70, height / 2, 140, height), wall(width + 70, height / 2, 140, height),
    ])
    document.querySelectorAll<HTMLElement>('[data-toy]').forEach(el => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height || r.right < 0 || r.left > width || r.bottom < 0 ||
          r.top > innerHeight || getComputedStyle(el).visibility !== 'visible') return
      const toy = track(el)
      const center = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      const letter = el.dataset.toy === 'letter'
      const scale = Math.min(letter ? .88 : .8, width * .5 / el.offsetWidth, height * .43 / el.offsetHeight)
      const w = Math.max(10, el.offsetWidth * scale * (letter ? .89 : .97))
      const h = Math.max(10, el.offsetHeight * scale * (letter ? .82 : .97))
      const body = Bodies.rectangle(center.x, center.y, w, h, {
        friction: .5, restitution: reduce.matches ? 0 : .52, frictionAir: .018,
        chamfer: { radius: Math.min(10, w / 4, h / 4) }, angle: toy.angle,
      })
      if (settled.has(toy)) Body.setStatic(body, true)
      else {
        toy.scale = scale
        Body.setPosition(body, { x: clamp(center.x, w / 2, width - w / 2), y: clamp(center.y, h / 2, height - h / 2) })
        if (!reduce.matches) {
          Body.setVelocity(body, { x: (Math.random() - .5) * 8, y: -2 - Math.random() * 5 })
          Body.setAngularVelocity(body, (Math.random() - .5) * (letter ? .16 : .04))
        }
      }
      falling.set(toy, { body, origin: { x: center.x - toy.x, y: center.y - toy.y } })
      Composite.add(engine.world, body)
    })
    wake()
  }

  function refresh() {
    if (!active) return
    clearTimeout(refreshTimer)
    refreshTimer = window.setTimeout(scene, 100)
  }

  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    ignoreClick = false
    if (!active || drag || !(e.target instanceof Element) || e.target.closest(controls)) return
    const el = e.target.closest<HTMLElement>('[data-toy]')
    const toy = el && toys.get(el)
    const piece = toy && falling.get(toy)
    if (!toy || !piece) return
    e.preventDefault()
    if (!piece.body.isStatic) Body.setStatic(piece.body, true)
    drag = { toy, id: e.pointerId, body: piece.body, anchor: piece.origin, x: toy.x, y: toy.y,
      last: point(e), origin: point(e), velocity: { x: 0, y: 0 }, time: performance.now() }
    toy.el.setPointerCapture(e.pointerId)
    toy.el.dataset.held = ''
  }

  function move(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return
    const { toy, body, origin, anchor } = drag
    const dx = e.clientX - origin.x, dy = e.clientY - origin.y
    if (!ignoreClick && Math.hypot(dx, dy) < 3) return
    ignoreClick = true
    toy.x = drag.x + dx
    toy.y = drag.y + dy
    paint(toy)
    const now = performance.now()
    const dt = 16 / Math.max(8, now - drag.time)
    drag.velocity = { x: clamp((e.clientX - drag.last.x) * dt, -22, 22), y: clamp((e.clientY - drag.last.y) * dt, -22, 22) }
    Body.setPosition(body, { x: anchor.x + toy.x, y: anchor.y + toy.y })
    drag.last = point(e)
    drag.time = now
    wake()
  }

  function up(e: PointerEvent) {
    if (e.pointerId === drag?.id) release()
  }

  const options = { signal: events.signal, capture: true }
  document.addEventListener('pointerdown', down, options)
  document.addEventListener('pointermove', move, options)
  document.addEventListener('pointerup', up, options)
  document.addEventListener('pointercancel', up, options)
  document.addEventListener('lostpointercapture', e => {
    if (drag?.toy.el === e.target && e.pointerId === drag.id) release()
  }, options)
  document.addEventListener('click', e => {
    if (!ignoreClick || !e.detail) return
    ignoreClick = false
    if (e.target instanceof Element && e.target.closest(controls)) return
    e.preventDefault()
    e.stopPropagation()
  }, options)
  window.addEventListener('scroll', refresh, { signal: events.signal, passive: true })
  window.addEventListener('resize', refresh, options)
  window.addEventListener('blur', release, options)
  const observer = new ResizeObserver(refresh)
  observer.observe(document.documentElement)
  // Switching the pixel font can move the letters without resizing the page.
  document.querySelectorAll('.title-line').forEach(line => observer.observe(line))
  // Filter changes can replace a card without changing the overall page height.
  const changes = new MutationObserver(records => {
    const changed = records.some(record => [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)]
      .some(node => node instanceof Element && (node.matches('[data-toy]') || node.querySelector('[data-toy]'))))
    if (!changed) return
    if (drag && !drag.toy.el.isConnected) release()
    toys.forEach(toy => {
      if (!toy.el.isConnected) toys.delete(toy.el)
    })
    refresh()
  })
  changes.observe(document.body, { childList: true, subtree: true })

  function reset(animate = true) {
    active = false
    delete document.documentElement.dataset.toyMode
    pause()
    toys.forEach(toy => restore(toy, animate && !reduce.matches))
    toys.clear()
  }

  function setMode(next: Mode) {
    if (next !== 'gravity') return reset()
    if (active) return
    active = true
    document.documentElement.dataset.toyMode = next
    scene()
  }

  return {
    setMode,
    reset,
    destroy() {
      events.abort()
      observer.disconnect()
      changes.disconnect()
      reset(false)
      style.remove()
    },
  }
}
