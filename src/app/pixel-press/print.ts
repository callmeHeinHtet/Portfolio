import { height, lookout, sunset, width } from './landscape'

export const palettes = [
  { name: 'Sunset', colors: sunset },
  { name: 'Arcade', colors: ['#181435', '#4238a2', '#1383ea', '#00cdda', '#62f890', '#fa347b', '#ff9149', '#fff88f', '#fff6ef'] },
  { name: 'Matcha', colors: ['#183a2e', '#437052', '#98ba55', '#e2f68b'] },
  { name: 'Candy', colors: ['#392657', '#8f60a4', '#c189fa', '#ed67a2', '#ffa8b9', '#75dbdf', '#fce9a5', '#fff5ed'] },
  { name: 'Cobalt', colors: ['#102890', '#ffedc2'] },
  { name: 'Newsprint', colors: ['#171421', '#64606b', '#acabb2', '#f9f5e9'] },
]

function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}

export function sample() {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(width, height)
  const colors = sunset.map(color => [...rgb(color), 255])
  lookout.forEach((color, i) => image.data.set(colors[color], i * 4))
  ctx.putImageData(image, 0, 0)
  return canvas
}

export function render(canvas: HTMLCanvasElement, source: HTMLCanvasElement | HTMLImageElement,
  detail: number, palette: number, dither: boolean): [number, number] {
  const scale = detail / Math.max(source.width, source.height)
  const w = canvas.width = Math.max(1, Math.round(source.width * scale))
  const h = canvas.height = Math.max(1, Math.round(source.height * scale))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingEnabled = scale < 1
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, w, h)
  const image = ctx.getImageData(0, 0, w, h)
  const data = image.data
  const colors = palettes[palette].colors.map(rgb)
  const errors = new Float32Array(data.length)
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue
    const r = data[i] + errors[i]
    const g = data[i + 1] + errors[i + 1]
    const b = data[i + 2] + errors[i + 2]
    let best = colors[0]
    let score = Infinity
    for (const color of colors) {
      const distance = 3 * (r - color[0]) ** 2 + 5 * (g - color[1]) ** 2 + 2 * (b - color[2]) ** 2
      if (distance < score) {
        best = color
        score = distance
      }
    }
    for (let c = 0; c < 3; c++) {
      const p = i + c
      if (dither) {
        // Floyd–Steinberg diffusion, stopping at the left and right edges.
        const x = i / 4 % w
        const error = (data[p] + errors[p] - best[c]) / 16
        const below = p + w * 4
        if (x < w - 1) errors[p + 4] += error * 7
        if (below < data.length) {
          if (x) errors[below - 4] += error * 3
          errors[below] += error * 5
          if (x < w - 1) errors[below + 4] += error
        }
      }
      data[p] = best[c]
    }
  }
  ctx.putImageData(image, 0, 0)
  return [w, h]
}

export async function download(source: HTMLCanvasElement, scale: number, palette: number) {
  const output = document.createElement('canvas')
  output.width = source.width * scale
  output.height = source.height * scale
  const ctx = output.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(source, 0, 0, output.width, output.height)
  const file = await new Promise<Blob | null>(resolve => output.toBlob(resolve, 'image/png'))
  if (!file) throw new Error('PNG encoding failed')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = `pixel-press-${palettes[palette].name.toLowerCase()}.png`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
