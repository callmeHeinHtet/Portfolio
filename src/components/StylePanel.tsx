import { useEffect, useId, useRef, useState } from 'react'
import { FiCheck, FiChevronDown, FiCode, FiCopy, FiItalic, FiRotateCcw, FiX } from 'react-icons/fi'
import styles from './StylePanel.module.css'

export const defaultStyle = {
  '--blue': '#2946f6',
  '--paper': '#faf9f3',
  '--title-weight': 800,
  '--title-slant': 'normal',
}

const palettes = [
  { label: 'Accent', key: '--blue', colors: {
    Cobalt: defaultStyle['--blue'], Berry: '#b61c5c', Pine: '#007253', Violet: '#7341ce', Rust: '#b63c10',
  } },
  { label: 'Paper', key: '--paper', colors: {
    Ivory: defaultStyle['--paper'], Blush: '#ffe7ed', Mint: '#e3f9ed', Lilac: '#efe9ff', Butter: '#fff3c4',
  } },
] as const

type Props = {
  value: typeof defaultStyle
  onChange: (next: typeof defaultStyle) => void
  close: () => void
}

export default function StylePanel({ value, onChange, close }: Props) {
  const id = useId()
  const dismiss = useRef<HTMLButtonElement>(null)
  const [feedback, setFeedback] = useState('')
  const italic = value['--title-slant'] === 'italic'
  const css = [':root {', ...Object.entries(value).map(([key, val]) => `  ${key}: ${val};`), '}'].join('\n')

  useEffect(() => { dismiss.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 2400)
    return () => clearTimeout(timer)
  }, [feedback])

  function update(changes: Partial<typeof defaultStyle>) {
    setFeedback('')
    onChange({ ...value, ...changes })
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(css)
      setFeedback('Copied!')
    } catch {
      setFeedback('Select and copy the code manually')
    }
  }

  return (
    <div className={styles.panel} role="dialog" aria-label="Live CSS">
      <div className={styles.bar}>
        <strong><FiCode aria-hidden /> Live CSS</strong>
        <button type="button" onClick={() => { setFeedback(''); onChange(defaultStyle) }}>
          <FiRotateCcw aria-hidden /> Reset
        </button>
        <button type="button" ref={dismiss} aria-label="Close live CSS" onClick={close}>
          <FiX size={20} aria-hidden />
        </button>
      </div>

      {palettes.map(({ label, key, colors }) => (
        <div className={styles.row} role="radiogroup" aria-label={label} key={key}>
          <span>{label}</span>
          {Object.entries(colors).map(([name, color]) => (
            <label className={styles.swatch} key={name} title={name}>
              <input type="radio" name={id + key} aria-label={name} value={color}
                checked={value[key] === color} onChange={() => update({ [key]: color })} />
              <span style={{ backgroundColor: color, color: key === '--blue' ? 'white' : 'var(--ink)' }}>
                <FiCheck aria-hidden />
              </span>
            </label>
          ))}
        </div>
      ))}

      <div className={styles.row}>
        <label htmlFor={id}>Weight</label>
        <input id={id} type="range" min={400} max={800} step={50} value={value['--title-weight']}
          onChange={e => update({ '--title-weight': e.currentTarget.valueAsNumber })} />
        <output htmlFor={id}>{value['--title-weight']}</output>
        <button type="button" aria-label="Italic title" title="Italic title" aria-pressed={italic}
          onClick={() => update({ '--title-slant': italic ? 'normal' : 'italic' })}>
          <FiItalic size={17} aria-hidden />
        </button>
      </div>

      <details className={styles.source}>
        <summary>View CSS <FiChevronDown aria-hidden /></summary>
        <pre>{css}</pre>
        <button type="button" onClick={copy} aria-live="polite">
          <FiCopy aria-hidden /> {feedback || 'Copy CSS'}
        </button>
      </details>
    </div>
  )
}
