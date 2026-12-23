import { Bodies, Body, Composite, Constraint, Engine, Sleeping } from 'matter-js'

// The DOM supplies both the starting positions and the artwork. Only transforms change.
export function dropType(stage: HTMLElement) {
  const glyphs = Array.from(stage.querySelectorAll<HTMLElement>('[data-letter]'))
  const engine = Engine.create({ enableSleeping: true })
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const scale = .8
  const { world } = engine
  let letters: { el: HTMLElement; body: Body; x: number; y: number }[] = []
  let grip: { id: number; joint: Constraint; el: HTMLElement } | undefined
  let width = 0
  let height = 0
  let frame = 0
  let last = 0
  let lag = 0

  function release() {
    if (!grip) return
    const { id, joint, el } = grip
    grip = undefined
    Composite.remove(world, joint)
    if (el.hasPointerCapture(id)) el.releasePointerCapture(id)
  }

  function launch() {
    release()
    const power = Math.min(1, height / 550)
    for (const { body } of letters) {
      Sleeping.set(body, false)
      Body.setVelocity(body, { x: (Math.random() - .5) * 19, y: -(11 + Math.random() * 11) * power })
      Body.setAngularVelocity(body, (Math.random() - .5) * .4)
    }
    wake()
  }

  function measure() {
    const rect = stage.getBoundingClientRect()
    if (rect.width === width && rect.height === height) return
    release()
    width = rect.width
    height = rect.height
    Composite.clear(world, false)
    Engine.clear(engine)
    const wall = (x: number, y: number, w: number, h: number) =>
      Bodies.rectangle(x, y, w, h, { isStatic: true, friction: .45 })
    const buttons = stage.querySelector('.hero-actions')!.getBoundingClientRect()
    Composite.add(world, [
      wall(width / 2, -50, width + 200, 100),
      wall(width / 2, height + 45, width + 200, 100),
      wall(-50, height / 2, 100, height),
      wall(width + 50, height / 2, 100, height),
      wall(buttons.left - rect.left + buttons.width / 2, buttons.top - rect.top + buttons.height / 2,
        buttons.width + 10, buttons.height + 8),
    ])
    glyphs.forEach(el => {
      el.getAnimations().forEach(animation => animation.cancel())
      el.style.transform = ''
    })
    letters = glyphs.map((el, i) => {
      const bounds = el.getBoundingClientRect()
      const x = bounds.left - rect.left + bounds.width / 2
      const y = bounds.top - rect.top + bounds.height / 2
      const h = bounds.height * scale * .8
      const w = Math.max(10, bounds.width * scale)
      const body = Bodies.rectangle(x, y, w, h, {
        chamfer: { radius: Math.min(8, w / 4) },
        friction: .46, restitution: reduce ? 0 : .53, frictionAir: .012,
      })
      if (reduce) {
        Body.setPosition(body, {
          x: (i % 10 + .5) * width / 10,
          y: height - h * (i < 10 ? 1.55 : .53) - 6,
        })
      } else {
        Body.setVelocity(body, { x: Math.random() * 10 - 1.5, y: -Math.random() * 5 })
        Body.setAngularVelocity(body, (Math.random() - .5) * .15)
      }
      Composite.add(world, body)
      return { el, body, x, y }
    })
    wake()
  }

  function wake() {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function tick(time: number) {
    const step = 1000 / 60
    lag += Math.min(50, time - last)
    last = time
    while (lag >= step) {
      Engine.update(engine, step)
      lag -= step
    }
    for (const { body, el, x, y } of letters) {
      // A quick touch fling can jump a thin boundary in one step.
      if (body.speed > 26) Body.setSpeed(body, 26)
      const { x: px, y: py } = body.position
      if (px < 0 || px > width || py < 0 || py > height) {
        Body.setPosition(body, { x: Math.min(width - 24, Math.max(24, px)), y: Math.min(height - 24, Math.max(24, py)) })
      }
      el.style.transform = `translate3d(${body.position.x - x}px,${body.position.y - y}px,0) rotate(${body.angle}rad) scale(${scale})`
    }
    frame = grip || letters.some(({ body }) => !body.isSleeping) ? requestAnimationFrame(tick) : 0
  }

  function point(event: PointerEvent) {
    const rect = stage.getBoundingClientRect()
    return {
      x: Math.min(width, Math.max(0, event.clientX - rect.left)),
      y: Math.min(height, Math.max(0, event.clientY - rect.top)),
    }
  }
  function grab(event: PointerEvent) {
    if (grip || event.button !== 0) return
    const letter = letters.find(({ el }) => el === event.target)
    if (!letter) return
    const { el, body } = letter
    const p = point(event)
    el.setPointerCapture(event.pointerId)
    Sleeping.set(body, false)
    const joint = Constraint.create({
      pointA: p, bodyB: body, pointB: { x: p.x - body.position.x, y: p.y - body.position.y },
      length: 0, stiffness: .18, damping: .2,
    })
    grip = { id: event.pointerId, joint, el }
    Composite.add(world, joint)
    wake()
  }
  function move(event: PointerEvent) {
    if (grip && grip.id === event.pointerId) {
      grip.joint.pointA = point(event)
      Sleeping.set(grip.joint.bodyB!, false)
    }
  }
  function end(event: PointerEvent) {
    if (event.pointerId === grip?.id) release()
  }

  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(stage)
  stage.addEventListener('pointerdown', grab)
  stage.addEventListener('pointermove', move)
  stage.addEventListener('lostpointercapture', end)
  return {
    launch,
    stop() {
      observer.disconnect()
      release()
      stage.removeEventListener('pointerdown', grab)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('lostpointercapture', end)
      cancelAnimationFrame(frame)
      Composite.clear(world, false)
      Engine.clear(engine)
      letters.forEach(({ el }, i) => {
        const start = el.style.transform
        el.style.transform = ''
        if (!reduce && start) {
          el.animate([{ transform: start }, { transform: 'none' }], {
            duration: 420, delay: i * 12, fill: 'backwards', easing: 'cubic-bezier(.18,.75,.21,1.06)',
          })
        }
      })
    },
  }
}
