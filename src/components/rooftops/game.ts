export const ground = 152
export type Kind = 'vent' | 'cactus'
type Obstacle = { x: number; kind: Kind }
type Point = { x: number; y: number }
type Particle = Point & { vx: number; vy: number; life: number; color: string }
type Box = Point & { width: number; height: number }

export function newRun() {
  return {
    y: ground, vy: 0, jumps: 0, distance: 0, time: 0, score: 0, stars: 0,
    next: 204, obstacles: [] as Obstacle[], coins: [] as Point[], particles: [] as Particle[],
  }
}

export type Run = ReturnType<typeof newRun>

// Positions along the course are relative to the runner, including across resizes.
export function catBox(y: number): Box {
  return { x: 7, y: y - 16, width: 14, height: 15 }
}

export function obstacleBox({ x, kind }: Obstacle): Box {
  return kind === 'vent'
    ? { x: x + 2, y: ground - 16, width: 18, height: 16 }
    : { x: x + 3, y: ground - 21, width: 10, height: 21 }
}

function touches(a: Box, b: Box) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

function scatter(run: Run, x: number, y: number, color: string, count: number) {
  for (let i = 0; i < count; i++) {
    run.particles.push({
      x, y, color, vx: Math.random() * 76 - 46, vy: -Math.random() * 64,
      life: .16 + Math.random() * .22,
    })
  }
}

export function jump(run: Run) {
  if (run.jumps === 2) return false
  run.jumps++
  run.vy = run.jumps === 1 ? -241 : -214
  scatter(run, 13, run.y - 1, run.jumps === 1 ? '#ffedde' : '#ffce39', 7)
  return true
}

export function advance(run: Run, dt: number, ahead: number) {
  const speed = Math.min(172, 103 + run.time * 1.7)
  const scroll = speed * dt
  run.time += dt
  run.distance += scroll
  run.y += run.vy * dt + 320 * dt * dt
  run.vy += 640 * dt
  if (run.y >= ground) {
    if (run.jumps) scatter(run, 12, ground - 1, '#fff2db', 4)
    run.y = ground
    run.vy = run.jumps = 0
  }

  // Keep at least one full jump and a landing beat between obstacles.
  while (run.next < ahead + 60) {
    const kind = run.next === 204 || Math.random() < .52 ? 'vent' : 'cactus'
    const center = run.next + (kind === 'vent' ? 11 : 8)
    run.obstacles.push({ x: run.next, kind })
    const high = run.time > 4 && Math.random() < .35
    for (let i = -1; i <= 1; i++) {
      run.coins.push({ x: center + i * speed * .17, y: ground - (high ? 79 : 55) + 10 * i * i })
    }
    run.next += speed * (1.12 + Math.random() * .62)
  }
  run.next -= scroll
  const player = catBox(run.y)
  for (const obstacle of run.obstacles) {
    obstacle.x -= scroll
    if (touches(player, obstacleBox(obstacle))) return false
  }
  run.obstacles = run.obstacles.filter(obstacle => obstacle.x > -134)
  run.coins = run.coins.filter(star => {
    star.x -= scroll
    if (!touches(player, { x: star.x - 6, y: star.y - 6, width: 12, height: 12 })) return star.x > -112
    run.stars++
    scatter(run, star.x, star.y, '#ffe55f', 10)
    return false
  })
  run.particles = run.particles.filter(dot => {
    dot.x += (dot.vx - speed * .45) * dt
    dot.y += dot.vy * dt
    dot.vy += 275 * dt
    dot.life -= dt
    return dot.life > 0 && dot.y <= ground
  })
  run.score = Math.floor(run.distance / 10) + run.stars * 10
  return true
}
