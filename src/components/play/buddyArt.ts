const ink = '#161324'
const colors: Record<string, string> = {
  '#': ink, h: '#44394d', s: '#ffc387', o: '#ed8857', w: '#fff7d8', g: '#a8a3c5',
  b: '#3048ff', d: '#21198f', l: '#78aaff', p: '#ff6356',
}

const head = [
  '......##...###......',
  '...##########..##...',
  '....##hh#######h#...',
  '..##hh###########...',
  '.#######ww###hh###..',
  '..####ww#######s###.',
  '.##w#########ssss##.',
  '.#w######ss#sssss##.',
  '.#w###ss#ssssssss#..',
  '##gg#ssssssssssssg#.',
  '#wwg#ssssssssssssw#.',
  '#wwg#ssosssssssosw#.',
  '.###oossssssssss##..',
  '....##ossssssss#....',
  '......#########.....',
]
const hoodie = [
  '..###dddddd###..',
  '.#llb######bll#.',
  '#lbdbbbwwbbbdbb#',
  '#bbdbwbbbbwbdbb#',
  '#bd#bwbbbbwb#db#',
  '.ss#bbbbbbbb#ss.',
  '..##bddddddb##..',
  '...##########...',
]
const heart = ['.##.##.', '#pp#pp#', '#pwppp#', '.#ppp#.', '..#p#..', '...#...']
const z = ['www', '..w', '.w.', 'w..', 'www']
export type Pose = 'sleep' | 'wave' | 'held' | 'air' | 'walk' | 'idle' | 'slide'

export function drawBuddy(c: CanvasRenderingContext2D, pose: Pose, tick: number, facing: number, talking: boolean) {
  const box = (x: number, y: number, w: number, h: number, color = '#') => {
    c.fillStyle = colors[color]
    c.fillRect(x, y, w, h)
  }
  const stamp = (rows: string[], x: number, y: number) => {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== '.') box(x + i, y + j, 1, 1, row[i])
    })
  }
  c.clearRect(0, 0, 32, 34)
  c.save()
  if (facing < 0) { c.translate(32, 0); c.scale(-1, 1) }
  const step = tick % 4
  const walking = pose === 'walk'
  const asleep = pose === 'sleep'
  const flying = pose === 'air' || pose === 'held'
  const bob = asleep ? 3 : walking ? -(step % 2) : pose === 'slide' ? 2 : 0
  const stride = walking ? [0, 2, 0, -2][step] : flying || pose === 'slide' ? 2 : 0
  for (const side of [-1, 1]) {
    const lift = walking && side * stride < 0 || flying && side > 0 ? 2 : 0
    const x = 13 + side * (3 + Math.abs(stride))
    box(x, 28 + bob - lift, 6, 6 - bob)
    box(x + 1, 31 - lift, 4, 2, 'w')
    box(x + 1, 31 - lift, 1, 1, 'b')
  }
  stamp(hoodie, 8, 22 + bob)
  if (pose === 'wave' || flying) {
    const dy = pose === 'wave' ? step % 2 : 0
    c.clearRect(21, 26, 3, 2)
    box(22, 18 + dy, 5, 8 - dy)
    box(23, 19 + dy, 3, 3, 's')
    box(23, 22 + dy, 3, 3 - dy, 'b')
    if (pose === 'wave') stamp(heart, 24, 8 - dy)
  }
  const top = 9 + bob + (asleep ? Math.floor(tick / 7) % 2 : 0)
  stamp(head, 6, top)
  for (const x of [13, 20]) {
    if (asleep || tick % 36 === 0 || (pose === 'wave' && x === 13)) {
      box(x - 1, top + 10, 3, 1)
    } else {
      box(x, top + 9, 1, 2)
    }
  }
  if (talking && tick % 3 !== 0) {
    box(16, top + 11, 3, 2)
    box(17, top + 12, 1, 1, 'p')
  } else {
    box(16, top + 12, flying ? 1 : 3, flying ? 2 : 1)
  }
  if (pose === 'wave' && !talking) {
    box(15, top + 11, 1, 1)
    box(19, top + 11, 1, 1)
  }
  if (asleep) {
    const y = 6 - Math.floor(tick / 5) % 3
    box(23, y, 5, 7)
    stamp(z, 24, y + 1)
  }
  c.restore()
}
