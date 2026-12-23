'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { FiEdit2, FiGrid, FiRefreshCw, FiX } from 'react-icons/fi'
import styles from './DigitDemo.module.css'

type Stroke = [number, number][]
type Prediction = { digit: number; score: number }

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

function rank(logits: Float32Array): Prediction[] {
  // Subtract the maximum before exponentiating so large logits don't overflow.
  const values = Array.from(logits)
  const max = Math.max(...values)
  const exps = values.map(value => Math.exp(value - max))
  const total = exps.reduce((sum, value) => sum + value, 0)
  return exps.map((value, digit) => ({ digit, score: value / total }))
    .sort((a, b) => b.score - a.score).slice(0, 3)
}

function scoreLabel(score: number) {
  if (score < .001) return '<0.1%'
  if (score > .999) return '>99.9%'
  return (score * 100).toFixed(1) + '%'
}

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
  ctx.clearRect(-8, -8, 16, 16)
  if (span < 8) return []

  ctx.lineWidth = 2
  ctx.strokeStyle = '#2946f6'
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
  return rank(layer(features, 10, (inputs + 1) * hidden))
}

export default function DigitDemo() {
  const [model, setModel] = useState<Float32Array | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [top, setTop] = useState<Prediction[]>([])
  const [inspect, setInspect] = useState(false)
  const detailsId = useId()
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
    setTop(classify(strokes, model, ctx))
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
    <div className={styles.demo} data-inspect={inspect}>
      <div className={styles.stage}>
        <div className={styles.pad}>
          {!strokes.length && (
            <span aria-hidden="true"><FiEdit2 />Draw here!<em>One digit, 0–9</em></span>
          )}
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
        <div className={styles.readout}>
          {failed ? (
            <button type="button" className={styles.retry} onClick={() => { setFailed(false); setAttempt(attempt + 1) }}>
              Reload model
            </button>
          ) : (
            <output className={styles.result} aria-live="polite" aria-atomic="true">
              {model ? 'My guess' : 'Loading…'} <strong>{top[0]?.digit ?? '?'}</strong>
            </output>
          )}
          <div className={styles.inside} hidden={!inspect} id={detailsId}>
            <figure>
              <figcaption>16 × 16 input</figcaption>
              <canvas ref={input} width={16} height={16} aria-label="Ink in each cell of the model input" />
            </figure>
            <div className={styles.scores}>
              Top scores
              {top.length ? (
                <ol>
                  {top.map(({ digit, score }) => (
                    <li key={digit}>
                      <b>{digit}</b>
                      <span aria-hidden="true"><i style={{ width: (score * 100) + '%' }} /></span>
                      {scoreLabel(score)}
                    </li>
                  ))}
                </ol>
              ) : <p>Start drawing to see live scores.</p>}
            </div>
          </div>
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" onClick={() => {
          activePointer.current = null
          isSample.current = true
          setStrokes(samples[sampleIndex.current++ % samples.length])
        }}><FiRefreshCw aria-hidden="true" /> Try sample</button>
        <button type="button" className={styles.clear} disabled={!strokes.length} onClick={() => {
          activePointer.current = null
          setStrokes([])
        }}>
          <FiX aria-hidden="true" /> Clear
        </button>
        <button type="button" className={styles.toggle} aria-expanded={inspect} aria-controls={detailsId}
          onClick={() => setInspect(!inspect)}>
          <FiGrid aria-hidden="true" /> {inspect ? 'Hide details' : 'See inside'}
        </button>
      </div>
      <small>Trained on <a href="https://doi.org/10.24432/C5MG6K" target="_blank" rel="noreferrer"
        title="Pen-Based Recognition of Handwritten Digits by E. Alpaydin and F. Alimoglu">UCI PenDigits</a>
        {' '}(<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>)</small>
    </div>
  )
}
