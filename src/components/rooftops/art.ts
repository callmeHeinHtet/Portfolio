type Context = CanvasRenderingContext2D
const ink = '#211933'
const tile = 480

function rect(c: Context, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

function layer(width: number, paint: (c: Context) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = 180
  paint(canvas.getContext('2d')!)
  return canvas
}

// Render at the game's own resolution. Each strip can scroll independently.
function sky(c: Context) {
  const w = c.canvas.width
  const colors = ['#5543a0','#664baf','#7952b8','#8e5bbc','#a762bd','#bf6bb9','#d774b3',
    '#ec83ab','#fa959d','#ffa88a','#ffb982','#ffcd8e','#ffe5af']
  colors.forEach((color, i) => rect(c, color, 0, i * 9, w, 10))
  rect(c, '#ffe5af', 0, 117, w, 63)
  const sx = Math.round(w * .8)
  for (let dy = -34; dy <= 34; dy++) {
    const half = Math.round(Math.sqrt(34 * 34 - dy * dy))
    if (dy > 9 && dy % 7 < 2) continue
    rect(c, dy < 4 ? '#fff2b2' : '#ffdd91', sx - half, 80 + dy, 2 * half, 1)
  }
  for (let i = 0; i < 31; i++) {
    const x = (i * 67 + 11) % w, y = (i * 31 + 4) % 57
    rect(c, '#ffdfc5', x, y, 1, 1)
    if (i % 6 === 0) {
      rect(c, '#ffebce', x, y - 2, 1, 5)
      rect(c, '#ffebce', x - 1, y, 3, 1)
    }
  }
  for (const [x,y] of [[.035, 43], [.87, 26], [.35, 81], [.7, 65], [.08, 72], [.96, 60]]) {
    const a = Math.round(w * x)
    rect(c, '#ffb5ab', a - 21, y, 55, 2)
    rect(c, '#ffb5ab', a - 9, y - 3, 25, 3)
    rect(c, '#ffb5ab', a - 4, y - 5, 12, 2)
    rect(c, '#ffceae', a - 33, y + 2, 58, 1)
    rect(c, '#ffd6ac', a + 32, y + 5, 11, 1)
  }
}

function skyline(c: Context) {
  for (let x = 0; x < tile; x += 10) {
    const y = 89 + (x * 7) % 27
    rect(c, '#ce7191', x, y, 10, 70)
    rect(c, '#ce7191', x + 4, y - 5, 4, 6)
  }
  for (let x = 0; x < tile; x += 16) {
    const y = 98 + x * 17 % 29
    rect(c, '#a45788', x, y, 16, 44)
    rect(c, '#a45788', x + 11, y - 9, 1, 9)
    for (let k = 4; k < 24; k += 6) rect(c, '#ffad97', x + 3, y + k, 7, 2)
  }
  // Stepped glass tower with a spiral cut around the facade.
  const x = 46
  rect(c, '#714276', x, 51, 22, 80)
  rect(c, '#714276', x + 7, 47, 15, 5)
  rect(c, '#894f86', x, 51, 8, 80)
  for (let y = 54; y < 115; y += 4) {
    rect(c, '#b56594', x, y, 21, 1)
    rect(c, '#ffae9b', x + 2, y, y % 3 ? 1 : 5, 1)
    const step = Math.floor((y - 54) / 4)
    if (step < 6) rect(c, '#4c3767', x + 16 - step * 3, y, 6, 5)
    else if (step < 10) rect(c, '#4c3767', x + (step - 6) * 4, y, 7, 5)
  }
  // Temple roofs and pointed spires.
  for (const [center,h] of [[353,31],[379,56],[405,27],[171,24]]) {
    const y = 128 - h
    rect(c, '#824274', center, y - 11, 1, h)
    for (let i = 0; i < 9; i++) {
      const half = Math.round(i * i / 5) + 1
      rect(c, '#824274', center - half, y + i * 4, 2 * half + 1, 5)
      rect(c, '#ec8d83', center - half, y + i * 4, 1, 4)
    }
    rect(c, '#824274', center - 13, y + 35, 27, 32)
    for (let i = -17; i <= 17; i++) rect(c, '#713766', center + i, y + 31 + Math.floor(Math.abs(i) / 3), 1, 3)
  }
}

function midground(c: Context) {
  for (let x = 0; x < tile; x += 24) {
    const y = 110 + (x * 7) % 23
    rect(c, '#463360', x, y, 24, 45)
    rect(c, '#673968', x, y, 7, 45)
    rect(c, '#ff9f85', x, y, 23, 1)
    rect(c, '#463360', x + 12, y - 5, 8, 5)
    for (let row = 4; row < 38; row += 6) {
      for (let col = 2; col < 21; col += 5) {
        const lit = (x * 5 + row + col) % 11 < 5
        rect(c, lit ? '#ffae77' : '#8e5185', x + col, y + row, 3, 2)
      }
    }
  }
  for (let x = 0; x < tile; x += 60) {
    rect(c, '#34274e', x + 4, 131, 7, 24)
    rect(c, '#34274e', x, 132, 15, 3)
  }
  rect(c, '#34274e', 0, 128, tile, 5)
  rect(c, '#99618c', 0, 129, tile, 1)
  for (let i = 0; i < tile; i++) {
    const t = ((i + tile - 23) % 240) / 240
    const sag = Math.floor(4 * t * (1 - t) * 31)
    rect(c, '#392852', i, 76 + sag, 1, 1)
    rect(c, '#392852', i, 82 + Math.floor(sag * .93), 1, 1)
  }
  for (const x of [23,263]) {
    rect(c, '#372853', x, 66, 3, 89)
    for (const y of [75,81]) {
      rect(c, '#372853', x - 7, y, 17, 2)
      for (const dx of [-5,6]) rect(c, '#372853', x + dx, y - 3, 2, 4)
    }
    rect(c, '#372853', x + 3, 87, 4, 9)
    rect(c, '#ff986e', x + 3, 71, 1, 83)
  }
}

function train(c: Context, x: number) {
  for (let i = 0; i < 3; i++) {
    const left = x + i * 36
    rect(c, '#392852', left, 118, 36, 10)
    rect(c, '#ffcbac', left + 1, 117, 34, 8)
    rect(c, '#e65e6e', left + 1, 124, 34, 2)
    for (let j = 3; j < 33; j += 6) rect(c, '#503560', left + j, 119, 4, 3)
    rect(c, '#ffef87', left + 10, 119, 2, 3)
  }
}

function roof(c: Context) {
  rect(c, ink, 0, 152, tile, 28)
  rect(c, '#ffce8d', 0, 152, tile, 2)
  rect(c, '#df7b72', 0, 154, tile, 4)
  rect(c, '#75405e', 0, 158, tile, 2)
  rect(c, '#533052', 0, 162, tile, 18)
  for (let x = 0; x < tile; x += 30) {
    rect(c, '#a45463', x + 1, 153, 1, 5)
    rect(c, '#ffac7c', x + 2, 154, 15, 1)
    for (let j = 0; j < 3; j++) {
      const left = x + j % 2 * 15
      rect(c, '#693754', left, 163 + j * 7, 28, 6)
      rect(c, '#84405a', left, 163 + j * 7, 25, 1)
    }
  }
  for (let x = 33; x < tile; x += 96) {
    rect(c, ink, x, 166, 48, 14)
    for (let j = 0; j < 4; j++) rect(c, j === 2 ? '#b45b69' : '#ff9967', x + 3 + j * 11, 169, 9, 11)
    rect(c, ink, x, 173, 48, 1)
  }
}

let strips: HTMLCanvasElement[] | undefined
let sunset: HTMLCanvasElement | undefined

export function drawCity(c: Context, distance: number, time: number) {
  const w = c.canvas.width
  if (sunset?.width !== w) sunset = layer(w, sky)
  strips ??= [layer(tile, skyline), layer(tile, midground), layer(tile, roof)]
  c.imageSmoothingEnabled = false
  c.drawImage(sunset, 0, 0)
  const speeds = [.12, .4, 1]
  strips.forEach((strip, i) => {
    for (let x = -Math.floor(distance * speeds[i] % tile); x < w; x += tile) c.drawImage(strip, x, 0)
    if (i === 1) train(c, Math.round(w - (time * 24 + distance * .52 + 120) % (w + 125)))
  })
}

const palette: Record<string, string> = {
  '#': ink, f: '#ffa12e', d: '#dc532d', w: '#fff9d9', y: '#ffe452', b: '#297bfe',
  l: '#9deaff', u: '#6157ad', v: '#aba6dc', g: '#37af79', a: '#aaf07b',
}

function sprite(c: Context, x: number, y: number, rows: string[]) {
  rows.forEach((row, dy) => {
    for (let i = 0; i < row.length; i++) {
      const color = palette[row[i]]
      if (color) rect(c, color, x + i, y + dy, 1, 1)
    }
  })
}

const cat = [
  '..........##.......##',
  '..........#f#.....#f#',
  '..........#ff#####ff#',
  '..........#fdffdfdfd#',
  '.........#fffffdfdfff#',
  '.........#fffffffffff#',
  '.........#fff##fff##f#',
  '.........#fff##fff##f#',
  '.........#ddfffwwwffdd#',
  '..........#wwww#wwww#',
  '.........##wwwwwwww#',
  '.......##ff#bbbbbb#',
  '......#fdffd#llll#',
  '.....#ffdffdffwwww#',
  '.....#ffffffffwwww#',
  '.....#dffwwwwwwww#',
  '......#dd########',
]

export function drawCat(c: Context, x: number, y: number, time: number, pose: 'idle'|'run'|'jump'|'fall'|'hurt') {
  const airborne = pose === 'jump' || pose === 'fall'
  const step = pose === 'run' && Math.floor(time * 10) % 2 === 0
  const bob = step || (pose === 'idle' && Math.sin(time * 4) > 0)
  const top = y - 20 + Number(bob)
  sprite(c, x, top + (bob ? 7 : 6), ['.###', '#www#', '#ff#', '#fd#', '.#ff#', '.#dd##', '..#fff#', '...####'])
  sprite(c, x, top, cat)
  sprite(c, x + 5, top + 9, ['.####', '#llbb#', '.##bb#', '...##'])
  if (pose === 'hurt') sprite(c, x + 12, top + 5, ['#.#...#.#', '.#.....#', '#.#...#.#'])
  const legs = airborne || step
    ? ['...#ff##......#fff##', '...#ww#........#www#', '....##..........###']
    : ['......#ff#...#ff#', '......#ww#...#ww#', '......####...####']
  sprite(c, x, y - 3, legs)
}

export function drawObstacle(c: Context, x: number, y: number, kind: 'vent'|'cactus') {
  if (kind === 'vent') {
    rect(c, ink, x, y - 17, 22, 17)
    rect(c, '#f3dcda', x + 1, y - 16, 20, 2)
    rect(c, '#a798d1', x + 2, y - 14, 18, 13)
    rect(c, '#635394', x + 15, y - 14, 5, 13)
    for (let i = 0; i < 3; i++) rect(c, ink, x + 4, y - 12 + i * 4, 10, 2)
    rect(c, '#ff7853', x + 16, y - 12, 2, 3)
  } else {
    sprite(c, x, y - 23, ['......###','.....#aga#','....#aaggg#','....#agggg#','....#agggg#..##',
      '.##.#agggg#.#ag#','#ag##agggg#.#ag#','#ag##agggg##agg#','#ag##agggggggg#',
      '#agggaggggggg#','.##ggggggg###','...##agggg#','....#agggg#','....#ggggg#',
      '.##############','.#yfffffffffff#','.#fddddddddddd#','..############',
      '...#ffdddddd#','...#ffdddddd#','...#fddddddd#','....#dddddd#','....########'])
  }
}

const star = ['.....##.....','....#ww#....','....#wy#....','####wyyy####','#wwyyyyyyyf#',
  '.#wyyyyyyf#.','..#yyyyyf#..','..#yyyyyf#..','..#yyffyf#..','.#yf####ff#.','.#f#....#f#.','..#......#..']

export function drawStar(c: Context, x: number, y: number, time: number) {
  sprite(c, x - 6, y - 6, star)
  if (Math.sin(time * 5 + x / 20) > .3) {
    rect(c, '#fffbd8', x + 5, y - 9, 1, 5)
    rect(c, '#fffbd8', x + 4, y - 7, 3, 1)
  }
}
