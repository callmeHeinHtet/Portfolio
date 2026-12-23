'use client'

import { useEffect, useRef, useState } from 'react'
import { FiArrowLeft, FiCheck, FiDownload, FiLock, FiRotateCcw, FiUpload } from 'react-icons/fi'
import { download, palettes, render, sample } from './print'
import styles from './press.module.css'

export default function Editor() {
  const input = useRef<HTMLInputElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [source, setSource] = useState<{ image: HTMLImageElement, name: string }>()
  const [palette, setPalette] = useState(0)
  const [detail, setDetail] = useState(128)
  const [dither, setDither] = useState(false)
  const [scale, setScale] = useState(8)
  const [[w, h], setSize] = useState([128, 83])
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setSize(render(canvas.current!, source?.image ?? sample(), detail, palette, dither))
  }, [source, palette, detail, dither])

  async function open(file?: File) {
    if (!file || busy) return
    if (!/^image\/(png|jpeg|webp|avif|gif)$/.test(file.type) || file.size > 25 * 1024 * 1024) {
      setError('Choose a PNG, JPG, WebP, AVIF or GIF up to 25 MB.')
      return
    }
    setBusy(true)
    setError('')
    const image = new Image()
    const url = URL.createObjectURL(file)
    try {
      image.src = url
      await image.decode()
      if (image.naturalWidth * image.naturalHeight > 50000000) {
        setError('This image is too large. Try one under 50 megapixels.')
      } else {
        setSource({ image, name: file.name })
      }
    } catch {
      setError('Couldn’t read that image. Try another photo.')
    } finally {
      URL.revokeObjectURL(url)
      setBusy(false)
    }
  }

  async function save() {
    setSaving(true)
    setError('')
    try {
      await download(canvas.current!, scale, palette)
    } catch {
      setError('Unable to export this PNG. Try a smaller print size.')
    } finally {
      setSaving(false)
    }
  }

  function reset() {
    setDither(false)
    setPalette(0)
    setDetail(128)
    setScale(8)
    setError('')
  }

  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <div className={styles.top}>
          <a href="/#projects"><FiArrowLeft aria-hidden /> Hein’s portfolio</a>
          <span><FiLock aria-hidden /> Images stay on your device</span>
        </div>
        <header className={styles.brand}>
          <h1><svg aria-hidden viewBox="0 0 20 18" fill="currentColor">
            <path d="M3 0h14v5h3v9h-3v4H3v-4H0V5h3Z"/>
            <path fill="#fff5cc" d="M5 1h10v4H5zm0 10h10v6H5z"/>
            <path fill="#ff6639" d="M1 6h18v6h-2v-2H3v2H1z"/>
            <path d="M3 7h2v2H3zm4 5h6v1H7zm0 2h4v1H7z"/>
          </svg>Pixel Press</h1>
          <input type="file" hidden ref={input} accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            onChange={event => { open(event.target.files?.[0]); event.target.value = '' }} />
          <button type="button" className={styles.action} disabled={busy} onClick={() => input.current?.click()}>
            <FiUpload aria-hidden /> {busy ? 'Opening…' : 'Open photo'}
          </button>
        </header>

        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.studio}>
          <section aria-label="Pixel preview" className={styles.frame}
            onDragOver={event => { event.preventDefault(); setDrag(true) }}
            onDragLeave={event => {
              if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setDrag(false)
            }}
            onDrop={event => { event.preventDefault(); setDrag(false); open(event.dataTransfer.files[0]) }}>
            <div className={styles.mat}>
              <canvas ref={canvas} role="img" aria-label={source ? 'Pixel art preview of ' + source.name : 'Pixel art of a fire lookout at sunset'} />
              {drag && <strong>Drop your photo here</strong>}
            </div>
            <div className={styles.caption}>
              <b>{source?.name ?? 'Sunset Ridge'}</b>
              <span>{w} × {h} px</span>
            </div>
            <div className={styles.stripe} aria-hidden>
              {palettes[palette].colors.map(color => <i key={color} style={{ background: color }} />)}
            </div>
            <div className={styles.hint}>
              {source ? <button type="button" disabled={busy} onClick={() => { setSource(undefined); setError('') }}>Use sample image</button>
                : 'Open a photo or drop it on the print'}
            </div>
          </section>

          <section aria-label="Image settings" className={styles.settings}>
            <div className={styles.heading}>
              <h2>Palette</h2>
              <button type="button" onClick={reset}><FiRotateCcw aria-hidden /> Reset</button>
            </div>
            <div className={styles.choices}>
              {palettes.map(({ name, colors }, index) => (
                <button type="button" aria-pressed={palette === index} key={name} onClick={() => setPalette(index)}>
                  <span className={styles.stripe} aria-hidden>
                    {colors.map(color => <i key={color} style={{ background: color }} />)}
                  </span>
                  {name} {palette === index && <FiCheck aria-hidden />}
                </button>
              ))}
            </div>
            <div className={styles.heading}>
              <label htmlFor="detail">Resolution</label>
              <output htmlFor="detail">{detail} px</output>
            </div>
            <input id="detail" type="range" min={32} max={256} step={8} value={detail}
              onChange={event => setDetail(event.target.valueAsNumber)} />
            <label className={styles.switch}>
              Dithering
              <input type="checkbox" checked={dither} onChange={event => setDither(event.target.checked)} />
            </label>
            <div className={styles.scale}>
              <label htmlFor="scale">Print size</label>
              <select id="scale" value={scale} onChange={event => setScale(Number(event.target.value))}>
                {[1, 2, 4, 8, 12].map(s => <option value={s} key={s}>{s}× · {w * s} × {h * s} px</option>)}
              </select>
            </div>
            <button type="button" className={styles.action} disabled={busy || saving} onClick={save}>
              <FiDownload aria-hidden /> {saving ? 'Saving…' : 'Download PNG'}
            </button>
          </section>
        </div>
      </div>
    </main>
  )
}
