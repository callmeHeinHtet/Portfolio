export type Point = { x: number; y: number }
export type Ledge = { left: number; right: number; y: number }
export type World = Ledge & { top: number; ledges: Ledge[]; dock?: Ledge }
export type Body = Point & {
  vx: number
  vy: number
  facing: number
  support: Ledge | 'ink' | null
  sliding: boolean
}

const gravity = 1680
export const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(x, max))

// Two circles cover the head and feet. Test the nearest point on the entire
// stroke so the joins between short pen samples don't act like tiny walls.
function collide(b: Body, stroke: Point[], offset: number) {
  const radius = 16
  const x = b.x
  const y = b.y - offset
  let best = radius * radius, dx = 0, dy = 0
  for (let i = stroke.length > 1 ? 1 : 0; i < stroke.length; i++) {
    const a = stroke[i - 1] ?? stroke[i]
    const z = stroke[i]
    if (x < Math.min(a.x, z.x) - radius || x > Math.max(a.x, z.x) + radius ||
        y < Math.min(a.y, z.y) - radius || y > Math.max(a.y, z.y) + radius) continue
    const sx = z.x - a.x, sy = z.y - a.y
    const t = clamp(((x - a.x) * sx + (y - a.y) * sy) / (sx * sx + sy * sy || 1), 0, 1)
    const rx = x - a.x - t * sx, ry = y - a.y - t * sy
    const sq = rx * rx + ry * ry
    if (sq < best) { best = sq; dx = rx; dy = ry }
  }
  if (best >= radius * radius - .0001) return false
  const distance = Math.sqrt(best)
  const nx = distance ? dx / distance : 0
  const ny = distance ? dy / distance : -1
  b.x += nx * (radius - distance)
  b.y += ny * (radius - distance)
  const incoming = b.vx * nx + b.vy * ny
  if (incoming < 0) {
    const impulse = -incoming * (incoming < -480 ? 1.28 : 1)
    b.vx += nx * impulse
    b.vy += ny * impulse
  }
  if (ny < -.45 && incoming > -480) {
    b.support = 'ink'
    b.sliding = Math.abs(nx) > .22
    if (b.sliding) b.facing = Math.sign(nx)
  } else if (Math.abs(nx) > .9) {
    b.facing = Math.sign(nx)
  }
  return true
}

// Fixed substeps keep a fast throw from skipping through a four-pixel line.
export function advance(b: Body, world: World, lines: Point[][], walk: number, dt: number) {
  if (b.support && !b.sliding) b.vx += clamp(walk - b.vx, -1200 * dt, 1200 * dt)
  const previousX = b.x, previousY = b.y
  b.support = null
  b.sliding = false
  b.vy = Math.min(b.vy + gravity * dt, 1380)
  b.x += b.vx * dt
  b.y += b.vy * dt
  if (b.vy >= 0) {
    for (const ledge of world.ledges) {
      if (previousY <= ledge.y + 1 && b.y >= ledge.y && b.x >= ledge.left && b.x <= ledge.right) {
        b.y = ledge.y
        b.support = ledge
      }
    }
    if (b.support) b.vy = 0
  }
  // In a corner the pen's nearest segment can hide a second contact.
  for (let pass = 0; pass < 2; pass++) {
    let contact = false
    for (const stroke of lines) {
      if (collide(b, stroke, 14)) contact = true
      if (collide(b, stroke, 34)) contact = true
    }
    if (!contact) break
  }
  if (b.x < world.left || b.x > world.right) {
    b.facing = b.x < world.left ? 1 : -1
    b.vx = b.facing * Math.abs(b.vx) * .65
    b.x = clamp(b.x, world.left, world.right)
  }
  if (b.y < world.top) {
    b.y = world.top
    b.vy = Math.max(0, -b.vy * .23)
  }
  // The floating controls move with the viewport. Keep the sprite above them
  // on scroll, and turn around when walking into the side of the dock.
  const dock = world.dock
  let floor: Ledge = world
  if (dock && b.x >= dock.left && b.x <= dock.right && b.y > dock.y) {
    if (previousY > dock.y + 2 && (previousX < dock.left || previousX > dock.right)) {
      b.facing = previousX < dock.left ? -1 : 1
      b.vx = b.facing * Math.abs(b.vx) * .65
      b.x = previousX
    } else {
      floor = dock
    }
  }
  if (b.y >= floor.y) {
    b.y = floor.y
    if (b.vy > 660) {
      b.vy *= -.32
    } else {
      b.support = floor
      b.sliding = false
      b.vy = 0
    }
  }
}

// Pick the apex first and solve both halves of the arc for the landing time.
export function leap(b: Body, world: World, ledge: Ledge) {
  const inset = Math.min(55, (ledge.right - ledge.left) / 2)
  const x = clamp(b.x + 105 * b.facing, ledge.left + inset, ledge.right - inset)
  const apex = Math.max(world.top, Math.min(b.y, ledge.y) - 78)
  const up = Math.sqrt(2 * Math.max(0, b.y - apex) / gravity)
  const down = Math.sqrt(2 * Math.max(0, ledge.y - apex) / gravity)
  b.vx = clamp((x - b.x) / Math.max(.1, up + down), -850, 850)
  b.vy = -gravity * up
  b.facing = Math.sign(b.vx) || b.facing
  b.support = null
}
