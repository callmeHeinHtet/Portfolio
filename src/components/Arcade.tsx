'use client'

import { useEffect, useRef, useState } from 'react'
import { FiBox, FiPause, FiPlay, FiVolume2, FiVolumeX, FiX } from 'react-icons/fi'
import { drawCity, drawCat, drawObstacle, drawStar } from './rooftops/art'
import { advance, catBox, ground, jump, newRun, obstacleBox, type Run } from './rooftops/game'
import styles from './Arcade.module.css'

type Phase = 'ready' | 'running' | 'paused' | 'over'
type Action = 'start' | 'jump' | 'pause' | 'sound' | 'boxes'
const bestKey = 'rooftop-rush-best'
const digits = (n: number) => String(n).padStart(4, '0')

function paint(ctx: CanvasRenderingContext2D, run: Run, phase: Phase, boxes: boolean) {
  const width = ctx.canvas.width
  const x = Math.round(width * .16)
  const time = run.time
  const idle = phase === 'ready'
  drawCity(ctx, run.distance, time)
  const objects = idle ? [{ kind: 'vent' as const, x: Math.round(width * .77) - x }] : run.obstacles
  const stars = idle ? [
    { x: width * .27 - x, y: 125 }, { x: width * .34 - x, y: 117 }, { x: width * .41 - x, y: 125 },
    { x: width * .79 - x, y: 109 },
  ] : run.coins

  for (const item of objects) drawObstacle(ctx, x + Math.round(item.x), ground, item.kind)
  for (const star of stars) drawStar(ctx, x + Math.round(star.x), star.y, time)
  for (const dot of run.particles) {
    const size = dot.life < .12 ? 1 : 2
    ctx.fillStyle = dot.color
    ctx.fillRect(x + Math.round(dot.x), Math.round(dot.y), size, size)
  }
  const pose = idle ? 'idle' : phase === 'over' ? 'hurt' : !run.jumps ? 'run' : run.vy < 0 ? 'jump' : 'fall'
  drawCat(ctx, x, Math.round(run.y), time, pose)
  if (boxes) {
    const targets = [catBox(run.y), ...objects.map(obstacleBox)]
    targets.forEach((box, i) => {
      ctx.fillStyle = i ? '#ff383660' : '#0affdb60'
      ctx.strokeStyle = i ? '#ff2954' : '#00ffdf'
      const left = x + Math.round(box.x)
      const top = Math.round(box.y)
      ctx.fillRect(left, top, box.width, box.height)
      ctx.lineWidth = 1
      ctx.strokeRect(left + .5, top + .5, box.width - 1, box.height - 1)
    })
  }
}

export default function Arcade({ close }: { close: () => void }) {
  const panel = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const play = useRef<HTMLButtonElement>(null)
  const command = useRef<(action: Action) => void>(() => {})
  const [phase, setPhase] = useState<Phase>('ready')
  const [sound, setSound] = useState(false)
  const [boxes, setBoxes] = useState(false)
  const [best, setBest] = useState(0)
  const [score, setScore] = useState(0)

  useEffect(() => {
    const dialog = panel.current!
    dialog.showModal()
    play.current?.focus()
    return () => dialog.close()
  }, [])

  useEffect(() => {
    if (phase !== 'running' && document.activeElement === canvas.current) {
      play.current?.focus({ preventScroll: true })
    }
  }, [phase])

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')!
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let run = newRun()
    let mode: Phase = 'ready'
    let high = 0
    let debug = false
    let audible = false
    let audio: AudioContext | undefined
    let visible = false
    let frame = 0
    let previous = 0
    try {
      high = Number(localStorage.getItem(bestKey)) || 0
      setBest(high)
    } catch { /* Private browsing can disable storage. */ }

    function chirp(from: number, to: number, duration = .11) {
      if (!audible || !audio) return
      const tone = audio.createOscillator()
      const gain = audio.createGain()
      const start = audio.currentTime
      tone.type = 'square'
      tone.frequency.setValueAtTime(from, start)
      tone.frequency.exponentialRampToValueAtTime(to, start + duration)
      gain.gain.setValueAtTime(.038, start)
      gain.gain.exponentialRampToValueAtTime(.001, start + duration)
      tone.connect(gain).connect(audio.destination)
      tone.start()
      tone.stop(start + duration)
    }

    function changeMode(next: Phase) {
      mode = next
      setPhase(next)
      if (next === 'over') {
        chirp(280, 55, .32)
        if (run.score > high) {
          high = run.score
          setBest(high)
          try { localStorage.setItem(bestKey, String(high)) } catch { /* Keep this session's best. */ }
        }
      }
    }

    function tick(now: number) {
      frame = 0
      const dt = previous ? Math.max(0, Math.min(.05, (now - previous) / 1000)) : 0
      previous = now
      if (mode === 'running') {
        const stars = run.stars
        const was = run.score
        const steps = Math.ceil(dt * 120)
        for (let i = 0; i < steps; i++) {
          if (!advance(run, dt / steps, el.width * .84)) {
            changeMode('over')
            break
          }
        }
        if (was !== run.score) setScore(run.score)
        if (stars !== run.stars) chirp(910, 1680, .09)
      } else if (mode === 'ready' && !motion.matches) {
        run.time += dt
        run.distance += dt * 9
      }
      paint(ctx, run, mode, debug)
      if (visible && !document.hidden && (mode === 'running' || (mode === 'ready' && !motion.matches))) {
        frame = requestAnimationFrame(tick)
      }
    }

    function redraw() {
      cancelAnimationFrame(frame)
      previous = 0
      if ((!visible || document.hidden) && mode === 'running') {
        if (!visible) el.blur()
        changeMode('paused')
      }
      tick(performance.now())
    }

    function resize() {
      if (!el.clientHeight) return
      const width = Math.round(180 * el.clientWidth / el.clientHeight)
      el.width = Math.max(215, Math.min(width, 620))
      ctx.imageSmoothingEnabled = false
      redraw()
    }

    command.current = action => {
      if (action === 'jump') {
        if (mode === 'running' && jump(run)) chirp(run.jumps === 1 ? 340 : 530, run.jumps === 1 ? 760 : 1080)
        return
      }
      if (action === 'start') {
        if (mode !== 'paused') {
          run = newRun()
          setScore(0)
          chirp(460, 920)
        }
        changeMode('running')
      }
      if (action === 'pause' && mode === 'running') changeMode('paused')
      if (action === 'boxes') {
        debug = !debug
        setBoxes(debug)
      }
      if (action === 'sound') {
        if (!audio && window.AudioContext) audio = new AudioContext()
        audible = !audible && !!audio
        setSound(audible)
        if (audible) {
          void audio?.resume()
          chirp(620, 930)
        }
      }
      if (mode === 'running') el.focus({ preventScroll: true })
      redraw()
    }

    const size = new ResizeObserver(resize)
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .4
      redraw()
    }, { threshold: .4 })
    resize()
    size.observe(el)
    viewport.observe(el)
    document.addEventListener('visibilitychange', redraw)
    motion.addEventListener('change', redraw)
    return () => {
      cancelAnimationFrame(frame)
      viewport.disconnect()
      size.disconnect()
      motion.removeEventListener('change', redraw)
      document.removeEventListener('visibilitychange', redraw)
      void audio?.close()
    }
  }, [])

  const paused = phase === 'paused'
  const playing = phase === 'running'
  return (
    <dialog className={styles.chapter} ref={panel} aria-label="Secret arcade" onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div>
        <div className={styles.header}>
          <h2>Secret arcade</h2>
          <div className={styles.controls} role="group" aria-label="Game settings">
            <button type="button" aria-pressed={boxes} onClick={() => command.current('boxes')}>
              <FiBox aria-hidden /> Hitboxes
            </button>
            <button type="button" title={sound ? 'Mute sound' : 'Enable sound'} aria-label="Sound"
              aria-pressed={sound} onClick={() => command.current('sound')}>
              {sound ? <FiVolume2 aria-hidden /> : <FiVolumeX aria-hidden />}
            </button>
            <button type="button" title={paused ? 'Resume' : 'Pause'} aria-label={paused ? 'Resume' : 'Pause'}
              disabled={!playing && !paused} onClick={() => command.current(paused ? 'start' : 'pause')}>
              {paused ? <FiPlay aria-hidden /> : <FiPause aria-hidden />}
            </button>
            <button type="button" aria-label="Close game" onClick={close}><FiX aria-hidden /></button>
          </div>
        </div>
        <div className={styles.frame}>
          <canvas ref={canvas} width={468} height={180} tabIndex={playing ? 0 : -1}
            className={styles.game} data-playing={playing} role={playing ? 'button' : 'img'}
            aria-label="Rooftop Rush. Press Space to jump or double jump, Escape to pause."
            onPointerDown={event => {
              if (event.button === 0 && event.isPrimary) command.current('jump')
            }}
            onKeyDown={event => {
              if (!playing || !['Space', 'ArrowUp', 'Enter', 'Escape'].includes(event.code)) return
              event.preventDefault()
              if (!event.repeat) command.current(event.code === 'Escape' ? 'pause' : 'jump')
            }} />
          <div className={styles.hud}>
            {phase !== 'ready' && <span>Score {digits(score)}</span>}
            <span className={styles.best}>
              <svg viewBox="0 0 13 11" fill="#ffdc3c" aria-hidden>
                <path fillRule="evenodd" d="M3 0h7v1h3v4h-2v1H9v1H8v2h2v2H3V9h2V7H4V6H2V5H0V1h3zM1 2v2h2V2zm9 0v2h2V2z" />
              </svg>
              Best {digits(best)}
            </span>
          </div>
          {!playing && (
            <div className={styles.menu}>
              <h3 aria-live="polite">{paused ? 'Paused' : phase === 'over' ? 'Game over' : 'Rooftop Rush'}</h3>
              <button ref={play} type="button" onClick={() => command.current('start')}>
                <svg viewBox="0 0 7 9" aria-hidden><path fill="currentColor" d="M0 0h1v1h2v1h1v1h2v1h1v1H6v1H4v1H3v1H1v1H0z"/></svg>
                {paused ? 'Resume' : phase === 'over' ? 'Try again' : 'Start run'}
              </button>
            </div>
          )}
        </div>
        <p className={styles.help}>
          <span>Tap or press <kbd>Space</kbd> to jump. Jump again in midair.</span>
          <span><svg viewBox="0 0 16 16" fill="var(--yellow)" stroke="currentColor" strokeLinejoin="round" aria-hidden>
            <path d="M8 1 10 6 15 6 11 9 12 15 8 12 4 15 5 9 1 6 6 6Z" />
          </svg>10 points per star</span>
        </p>
      </div>
    </dialog>
  )
}
