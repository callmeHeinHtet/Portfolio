'use client'

import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { FiRefreshCw, FiX } from 'react-icons/fi'
import styles from './DigitDemo.module.css'

type Stroke = [number, number][]

// Samples pass through exactly the same classifier as drawings.
const samples: Stroke[][] = [
  [[[51, 42], [152, 42], [80, 171]]],
  [[[80, 40], [48, 119], [159, 119]], [[130, 41], [130, 168]]],
  [[[55, 75], [78, 42], [108, 35], [135, 43], [149, 70], [146, 87], [55, 165], [165, 165]]],
  [[[134, 40], [94, 56], [67, 81], [56, 122], [58, 139], [80, 164], [116, 173], [139, 162], [152, 125], [130, 106], [102, 97], [78, 101], [56, 112]]],
]

const inputs = 16 * 16
const hidden = 96
const weightCount = (inputs + 1) * hidden + (hidden + 1) * 10

function classify(strokes: Stroke[], weights: Float32Array, ctx: CanvasRenderingContext2D) {
  // Normalizing the paths before rasterizing keeps small and large digits comparable.
  let left = 200, top = 200, right = 0, bottom = 0
  for (const path of strokes) {
    for (const [x, y] of path) {
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
  }
  const span = Math.max(right - left, bottom - top)
  if (span < 8) return null

  ctx.clearRect(-8, -8, 16, 16)
  ctx.lineWidth = 2
  ctx.lineCap = ctx.lineJoin = 'round'
  for (const path of strokes) {
    ctx.beginPath()
    for (const [x, y] of path) {
      ctx.lineTo((x - (left + right) / 2) * 12 / span, (y - (top + bottom) / 2) * 12 / span)
    }
    ctx.stroke()
  }
  const pixels = ctx.getImageData(0, 0, 16, 16).data
  const ink = Float32Array.from({ length: inputs }, (_, i) => pixels[i * 4 + 3] / 255)

  // The two layers are stored row-major, each followed by its biases. See tools/train_digits.py.
  function layer(values: Float32Array, count: number, start: number) {
    const biases = start + count * values.length
    return Float32Array.from({ length: count }, (_, i) => {
      let sum = weights[biases + i]
      for (let j = 0; j < values.length; j++) {
        sum += values[j] * weights[start + i * values.length + j]
      }
      return sum
    })
  }
  const features = layer(ink, hidden, 0).map(x => Math.max(0, x))
  const scores = layer(features, 10, (inputs + 1) * hidden)
  return scores.reduce((best, value, i) => value > scores[best] ? i : best, 0)
}

export default function DigitDemo() {
  const [model, setModel] = useState<Float32Array | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [guess, setGuess] = useState<number | null>(null)
  const input = useRef<HTMLCanvasElement>(null)
  const sampleIndex = useRef(0)
  const isSample = useRef(false)
  const activePointer = useRef<number | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/pendigits.bin', { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw Error('Model unavailable')
        const weights = new Float32Array(await response.arrayBuffer())
        if (weights.length !== weightCount) throw Error('Model incomplete')
        setModel(weights)
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    const ctx = input.current?.getContext('2d', { willReadFrequently: true })
    if (!ctx || !model) return
    ctx.setTransform(1, 0, 0, 1, 8, 8)
    setGuess(classify(strokes, model, ctx))
  }, [strokes, model])

  function draw(event: PointerEvent<SVGSVGElement>) {
    const start = event.type === 'pointerdown'
    if (start) {
      if (event.button !== 0 || activePointer.current !== null) return
      event.currentTarget.setPointerCapture(event.pointerId)
      activePointer.current = event.pointerId
    }
    if (activePointer.current !== event.pointerId) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const clamp = (n: number) => Math.max(0, Math.min(200, Math.round(n)))
    const point: [number, number] = [
      clamp(200 * (event.clientX - bounds.left) / bounds.width),
      clamp(200 * (event.clientY - bounds.top) / bounds.height),
    ]
    if (start) {
      setStrokes([...(isSample.current ? [] : strokes), [point, point]])
      isSample.current = false
    } else {
      setStrokes(previous => {
        const last = previous[previous.length - 1]
        if (!last || last[last.length - 1].every((v, i) => v === point[i])) return previous
        return [...previous.slice(0, -1), [...last, point]]
      })
    }
  }

  return (
    <div className={styles.demo}>
      <canvas hidden ref={input} width={16} height={16} />
      <div className={styles.stage}>
        <div className={styles.pad}>
          {!strokes.length && <span>Draw a digit<br />0–9</span>}
          <svg
            viewBox="0 0 200 200"
            aria-label="Draw one digit with a mouse, pen or finger, or use Try sample below."
            role="img"
            onPointerDown={draw}
            onPointerMove={draw}
            onLostPointerCapture={event => {
              if (activePointer.current === event.pointerId) activePointer.current = null
            }}
          >
            {strokes.map((stroke, i) => (
              <polyline key={i} points={stroke.join(' ')} stroke="currentColor" strokeWidth={12}
                strokeLinecap="round" strokeLinejoin="round" fill="none" />
            ))}
          </svg>
        </div>
        <svg className={styles.arrow} viewBox="0 0 70 40" aria-hidden="true">
          <path d="M3 29Q26 1 65 22M51 6L66 22 46 29" fill="none" stroke="currentColor"
            strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {failed ? (
          <button type="button" className={styles.retry} onClick={() => { setFailed(false); setAttempt(attempt + 1) }}>
            Reload model
          </button>
        ) : (
          <output className={styles.result} aria-live="polite" aria-atomic="true">
            {model ? 'My guess' : 'Loading…'} <strong>{guess ?? '?'}</strong>
          </output>
        )}
      </div>
      <div className={styles.actions}>
        <button type="button" onClick={() => {
          activePointer.current = null
          isSample.current = true
          setStrokes(samples[sampleIndex.current++ % samples.length])
        }}><FiRefreshCw aria-hidden="true" /> Try sample</button>
        <button type="button" disabled={!strokes.length} onClick={() => {
          activePointer.current = null
          setStrokes([])
        }}>
          <FiX aria-hidden="true" /> Clear
        </button>
      </div>
      <small>Trained on <a href="https://doi.org/10.24432/C5MG6K" target="_blank" rel="noreferrer"
        title="Pen-Based Recognition of Handwritten Digits by E. Alpaydin and F. Alimoglu">UCI PenDigits</a>
        {' '}(<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>)</small>
    </div>
  )
}
