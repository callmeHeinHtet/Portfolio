// Indexed artwork shared by the editor and the static gallery print.
export const sunset = ['#1d1537', '#3e255d', '#67387a', '#91518c', '#ce628c',
  '#f87875', '#ff9a60', '#ffbc74', '#ffdf94', '#fff6c0']
export const width = 160
export const height = 104

function landscape() {
  const pixels = new Uint8Array(width * height)
  let seed = 710
  function random(n: number) {
    seed = seed * 16807 % 2147483647
    return Math.floor(n * seed / 2147483647)
  }
  function box(x: number, y: number, w: number, h: number, ink: number) {
    const left = Math.max(0, Math.round(x))
    const right = Math.min(width, Math.round(x + w))
    if (left >= right) return
    for (let j = Math.max(0, Math.round(y)); j < Math.min(height, Math.round(y + h)); j++) {
      pixels.fill(ink, j * width + left, j * width + right)
    }
  }
  function pine(x: number, bottom: number, size: number, ink: number) {
    box(x, bottom - size, 1, size, ink)
    for (let y = 2; y < size - 1; y++) {
      const spread = Math.floor(y * .22 + y % 4 * .39)
      box(x - spread, bottom - size + y, spread * 2 + 1, 1, ink)
    }
  }
  function ridge(points: number[], ink: number, bottom = 74) {
    for (let x = 0; x < width; x++) {
      const step = x / width * (points.length - 1)
      const i = Math.floor(step)
      const y = Math.floor(points[i] + (points[i + 1] - points[i]) * (step - i)) + random(2)
      box(x, y, 1, bottom - y, ink)
    }
  }

  for (let y = 0; y < 74; y++) box(0, y, width, 1, 3 + Math.min(5, Math.floor((y + 8) / 12)))
  for (let y = -19; y <= 19; y++) {
    const radius = Math.round(Math.sqrt(361 - y * y))
    box(109 - radius, 48 + y, radius * 2 + 1, 1, 9)
  }
  for (let i = 0; i < 27; i++) {
    const x = random(width)
    const y = random(44)
    const ink = y < 20 ? 4 : 6
    box(x - 9, y, 18 + random(18), 1, ink + 1)
    box(x - 5, y - 1, 12 + random(8), 1, ink)
    box(x, y - 2, 8, 1, ink)
  }
  for (const [x, y] of [[74, 32], [82, 28], [89, 34], [126, 23]]) {
    box(x, y, 2, 1, 1)
    box(x + 2, y + 1, 1, 1, 1)
    box(x + 3, y, 2, 1, 1)
  }

  ridge([30, 44, 48, 39, 53, 48, 43, 52, 46, 54, 57, 52, 47, 51, 43, 36, 41], 4)
  ridge([44, 39, 53, 58, 50, 57, 55, 61, 59, 54, 60, 54, 52, 45, 47], 3)
  ridge([40, 50, 54, 62, 65, 68, 63, 61, 57, 50], 2)
  ridge([54, 56, 67, 69, 71, 70, 68, 63, 60], 1)

  box(0, 73, width, 32, 4)
  for (let y = 73; y < height; y++) {
    const span = 16 - random(11)
    box(108 - span, y, span * 2, 1, 7 + random(3))
    for (let i = 0; i < 10; i++) box(random(width), y, 1 + random(13), 1, 3 + random(4))
  }
  ridge([60, 66, 67, 71, 76, 85, 90, 96, 93, 83, 77], 1, height)
  for (let x = 0; x < width; x += 3) {
    if (x < 78) pine(x, 68 + x * .28, 5 + random(10), 1)
    if (x > 128) pine(x, 88 - (x - 128) * .32, 6 + random(12), 1)
  }

  // Lookout cabin, roof, balcony and braced timber supports.
  for (let y = 0; y < 23; y++) {
    for (const x of [32 - y * .14, 46 + y * .14, 32 + y * .76, 46 - y * .76]) box(x, 54 + y, 2, 1, 0)
  }
  box(35, 25, 1, 17, 0)
  box(36, 26, 6, 3, 0)
  box(36, 26, 5, 2, 5)
  box(29, 42, 21, 12, 0)
  for (let i = 0; i < 7; i++) box(39 - 2 * i, 36 + i, 2 + 4 * i, 1, 0)
  for (let i = 0; i < 5; i++) {
    box(30 + 4 * i, 44, 3, 5, i < 2 ? 6 : 8)
    box(30 + 4 * i, 44, 3, 1, 5)
  }
  box(26, 50, 28, 1, 0)
  box(26, 54, 28, 2, 0)
  for (let x = 26; x < 54; x += 3) box(x, 51, 1, 3, 0)
  ridge([68, 71, 73, 80, 91, 97, 101, 99, 91, 87], 0, height)
  for (const [x, y, size] of [[1, 74, 48], [11, 76, 37], [19, 75, 24], [25, 78, 14],
    [53, 86, 17], [62, 90, 29], [70, 96, 15], [132, 97, 14], [142, 94, 28],
    [151, 93, 22], [158, 92, 44]]) pine(x, y, size, 0)
  return pixels
}

export const lookout = landscape()
