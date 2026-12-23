import { drawBuddy } from './buddyArt'
import { clamp } from './buddyMotion'

const colors = ['#2946f6', '#82bcff', '#ffdb37', '#fffdf3']

export function returnToLaptop(
  node: HTMLButtonElement, sprite: CanvasRenderingContext2D, trail: HTMLCanvasElement, land: () => void,
) {
  const target = document.querySelector<HTMLElement>('.laptop-target')
  const art = target?.parentElement
  const c = trail.getContext('2d')
  if (!target || !art || !c) return land()

  // The physics coordinates are the feet. Scale the sprite around its hoodie instead.
  const start = node.getBoundingClientRect()
  const x0 = start.left + start.width / 2
  const y0 = start.top + 42
  const goal = target.getBoundingClientRect()
  const facing = goal.left > x0 ? 1 : -1
  const distance = Math.hypot(goal.left - x0, goal.top - y0)
  const duration = clamp(635 + distance * .28, 695, 960)
  const top = (document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0) + 36
  const above = Math.max(0, Math.min(y0, goal.top) - top)
  const below = Math.max(0, innerHeight - Math.max(y0, goal.top) - 36)
  const arcHeight = clamp(distance * .32, 72, 165)
  const lift = above < 65 && below > above ? -Math.min(below, arcHeight) : Math.min(above, arcHeight)
  const windup = clamp((facing > 0 ? x0 : innerWidth - x0) - 32, 0, 38)
  node.dataset.pose = 'air'
  const began = performance.now()
  let frame = 0

  const paint = (time: number) => {
    // Follow the actual </> even when the drawing is tilted, moved or scrolled.
    const { left: x, top: y } = target.getBoundingClientRect()
    const elapsed = time - began
    const t = clamp(elapsed / duration, 0, 1)
    const merge = clamp((elapsed - duration) / 285, 0, 1)
    const width = Math.ceil(trail.clientWidth / 2)
    const height = Math.ceil(trail.clientHeight / 2)
    if (trail.width !== width || trail.height !== height) {
      trail.width = width
      trail.height = height
    }
    c.clearRect(0, 0, width, height)
    c.save()
    c.scale(.5, .5)
    const arc = (p: number) => ({
      x: x0 + (x - x0) * p * p - facing * windup * Math.sin(2 * Math.PI * p),
      y: y0 + (y - y0) * p * p - lift * Math.sin(Math.PI * p),
    })
    const pos = arc(t)
    const scale = (1 + .18 * Math.sin(Math.PI * t)) * (1 - t ** 5)
    const tilt = facing * 30 * Math.sin(Math.PI * t)
    node.style.transform = `translate3d(${pos.x}px,${pos.y + 26}px,0) rotate(${tilt}deg) scale(${scale})`
    drawBuddy(sprite, 'air', Math.floor(elapsed / 95), facing, false)

    // Sample the same arc at earlier times so the trail stays short on slow devices.
    for (let i = 1; i <= 14; i++) {
      const p = (elapsed - i * 13) / duration
      if (p <= 0 || p >= 1) continue
      const point = arc(p)
      const size = 10 - i * .55
      c.fillStyle = colors[i % 3]
      c.fillRect(point.x + Math.sin(i * 4) * 6, point.y + Math.cos(i * 5) * 7, size, size)
    }

    c.translate(x, y)
    const open = Math.min(1, t * 4)
    const radius = 29 * open * (1 - t ** 6) + 84 * merge
    c.globalAlpha = open * (1 - merge)
    c.lineWidth = 4
    for (let i = 0; i < 3; i++) {
      const angle = t * 7 + i * Math.PI * 2 / 3
      c.strokeStyle = colors[i]
      c.beginPath()
      c.arc(0, 0, radius, angle, angle + 1.8)
      c.stroke()
    }
    for (let i = 0; i < 16; i++) {
      const angle = i * 2.4 + t * 4
      const r = radius + ((i * 19 + 60 * (1 - t)) % 60) * (1 - t ** 4)
      const size = i % 3 === 0 ? 8 : 5
      c.fillStyle = colors[i % 4]
      c.fillRect(Math.cos(angle) * r, Math.sin(angle) * r, size, size)
    }
    c.restore()
    if (merge > 0) art.style.setProperty('--merge', String(1 - (1 - merge) ** 2))
    if (merge === 1) land()
    else frame = requestAnimationFrame(paint)
  }

  frame = requestAnimationFrame(paint)
  return () => {
    cancelAnimationFrame(frame)
    art.style.removeProperty('--merge')
  }
}
