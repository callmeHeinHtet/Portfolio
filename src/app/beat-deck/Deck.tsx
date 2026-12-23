'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { FiArrowLeft, FiDownload, FiPlay, FiSquare, FiRotateCcw, FiTrash2 } from 'react-icons/fi'
import { makeKit, playStep, saveLoop } from './audio'
import { grooves, steps, stepTime, voices } from './kit'
import styles from './deck.module.css'

function createEngine() {
  const ctx = new AudioContext()
  return { ctx, kit: makeKit(ctx) }
}

export default function Deck() {
  const [rows, setRows] = useState(grooves[0].rows)
  const [bpm, setBpm] = useState(grooves[0].bpm)
  const [step, setStep] = useState(-1)
  const [focusedPad, setFocusedPad] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [undo, setUndo] = useState<string[] | null>(null)
  const audio = useRef<ReturnType<typeof createEngine> | null>(null)
  const pattern = useRef({ rows, bpm })
  const pads = useRef<(HTMLButtonElement | null)[]>([])
  const empty = !rows.some(row => row.includes('x'))

  useEffect(() => { pattern.current = { rows, bpm } }, [rows, bpm])

  function stop() {
    setPlaying(false)
    setStep(-1)
    void audio.current?.ctx.close()
    audio.current = null
  }

  const start = useCallback((voice?: number) => {
    setError('')
    try {
      const engine = audio.current ??= createEngine()
      const { ctx, kit } = engine
      void ctx.resume().catch(() => {
        if (audio.current === engine) {
          stop()
          setError('Could not start audio. Check your browser’s sound settings.')
        }
      })
      if (voice === undefined) setPlaying(true)
      else kit[voice](ctx.currentTime)
    } catch {
      setError('This browser could not start Web Audio.')
    }
  }, [])

  useEffect(() => {
    if (!playing || !audio.current) return
    const { ctx, kit } = audio.current
    let next = ctx.currentTime + .025
    let index = 0
    const pending = new Set<number>()
    // Schedule on the audio clock. UI timers only move the position lights.
    function schedule() {
      const { rows, bpm } = pattern.current
      const now = ctx.currentTime
      if (next < now) next = now
      while (next < now + .075) {
        const current = index
        playStep(kit, rows, current, next)
        const id = window.setTimeout(() => {
          setStep(current)
          pending.delete(id)
        }, (next - now) * 1000)
        pending.add(id)
        index = (index + 1) % steps
        next += stepTime(bpm)
      }
    }
    schedule()
    const timer = window.setInterval(schedule, 20)
    return () => {
      window.clearInterval(timer)
      pending.forEach(id => window.clearTimeout(id))
    }
  }, [playing])

  useEffect(() => {
    function hide() { if (document.hidden) stop() }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      void audio.current?.ctx.close()
    }
  }, [])

  useEffect(() => {
    function press(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.altKey || event.ctrlKey || event.target instanceof HTMLSelectElement) return
      const voice = voices.findIndex(v => v.key === event.key.toUpperCase())
      if (voice >= 0) start(voice)
      if (event.code === 'Space' && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault()
        if (playing) stop()
        else start()
      }
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [playing, start])

  function toggle(row: number, col: number) {
    const on = rows[row][col] === 'x'
    if (!playing && !on) start(row)
    setUndo(null)
    setRows(rows.map((line, i) =>
      i === row ? line.slice(0, col) + (on ? '.' : 'x') + line.slice(col + 1) : line))
  }

  async function render() {
    setError('')
    setSaving(true)
    try { await saveLoop(rows, bpm) }
    catch { setError('WAV export failed. Try a browser with offline audio support.') }
    finally { setSaving(false) }
  }

  return (
    <main className={styles.desk}>
      <a href="/#projects"><FiArrowLeft aria-hidden /> Hein’s portfolio</a>
      <div className={styles.machine}>
        <header className={styles.brand}>
          <i aria-hidden />
          <h1>Beat Deck</h1>
          <span>BD-16</span>
          <div aria-hidden />
        </header>
        <div className={styles.controls}>
          <button type="button" className={styles.play} onClick={() => playing ? stop() : start()}>
            {playing ? <FiSquare aria-hidden /> : <FiPlay aria-hidden />} {playing ? 'Stop' : 'Play'}
          </button>
          <label className={styles.tempo}>
            <span>{bpm} <small>BPM</small></span>
            <input aria-label="Tempo in BPM" type="range" min="60" max="190" value={bpm}
              onChange={e => setBpm(Number(e.target.value))} />
          </label>
          <select aria-label="Drum preset" value={grooves.findIndex(g => g.rows === rows)}
            onChange={e => {
              const preset = grooves[Number(e.target.value)]
              setRows(preset.rows)
              setBpm(preset.bpm)
              setUndo(null)
            }}>
            <option value="-1" disabled>Custom</option>
            {grooves.map((g, i) => <option key={g.name} value={i}>{g.name}</option>)}
          </select>
          <button type="button" disabled={empty && !undo} onClick={() => {
            if (undo) { setRows(undo); setUndo(null) }
            else { setUndo(rows); setRows(voices.map(() => '.'.repeat(steps))) }
          }}>
            {undo ? <><FiRotateCcw /> Undo</> : <><FiTrash2 /> Clear</>}
          </button>
          <button type="button" className={styles.save} onClick={render} disabled={saving || empty}>
            <FiDownload /> {saving ? 'Saving…' : 'Save WAV'}
          </button>
        </div>
        <div className={styles.board} role="group" aria-label="Step sequencer. Move with arrow keys and press Enter to toggle.">
          {[0, 8].map(offset => (
            <div key={offset} className={styles.bank}>
              <div className={styles.row} aria-hidden>
                <small>Voice</small>
                {Array.from({ length: 8 }, (_, i) => (
                  <span key={i} data-current={step === i + offset}>{i + offset + 1}</span>
                ))}
              </div>
              {voices.map(({ name, key, color }, v) => (
                <div className={styles.row} key={name} style={{ '--pad': color } as React.CSSProperties}>
                  <button className={styles.voice} type="button" aria-label={'Play ' + name}
                    aria-keyshortcuts={key} onClick={() => start(v)}>{name}<kbd>{key}</kbd></button>
                  {rows[v].slice(offset, offset + 8).split('').map((cell, i) => {
                    const col = i + offset
                    const id = v * steps + col
                    return (
                      <button type="button" key={i} ref={el => { pads.current[id] = el }}
                        tabIndex={focusedPad === id ? 0 : -1} onFocus={() => setFocusedPad(id)}
                        className={styles.pad} aria-pressed={cell === 'x'} data-current={step === col}
                        aria-label={name + ' step ' + (col + 1)} onClick={() => toggle(v, col)}
                        onKeyDown={e => {
                          const moves: Record<string, number> = {
                            ArrowLeft: -1, ArrowRight: 1, ArrowUp: -steps, ArrowDown: steps,
                          }
                          if (moves[e.key]) {
                            e.preventDefault()
                            pads.current[(id + moves[e.key] + pads.current.length) % pads.current.length]?.focus()
                          }
                        }} />
                    )
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
        <footer><span>Tap a pad to add a hit. Tap a voice to hear it.</span><span>Arrow keys move · Enter toggles a pad</span></footer>
        {error && <p role="alert">{error}</p>}
      </div>
    </main>
  )
}
