'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import dynamic from 'next/dynamic'
import { FiEdit2, FiX } from 'react-icons/fi'
import { TbArrowBarToDown } from 'react-icons/tb'
import Hero from '../Hero'
import Navbar from '../Navbar'
import Contact from '../Contact'
import InkLayer from '../InkLayer'
import Flower from '../Flower'
import type { Point } from './buddyMotion'
import styles from './Playground.module.css'

const Buddy = dynamic(() => import('./Buddy'), { ssr: false })
const Arcade = dynamic(() => import('../Arcade'), { ssr: false })

const tools = [
  ['draw', 'Draw', FiEdit2, 'Draw a ramp, then drop me on it.'],
  ['gravity', 'Gravity', TbArrowBarToDown, 'Tap Gravity again to put everything back.'],
] as const

type Mode = typeof tools[number][0] | 'off'
type Toys = ReturnType<typeof import('./toys').createToys>
type Transition = { ready: Promise<void>; finished: Promise<void> }

let currentShift: Transition | undefined

function shiftTheme(update: () => void) {
  const page = document as Document & { startViewTransition?: (change: () => void) => Transition }
  if (!page.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }

  const root = page.documentElement
  const laptop = page.querySelector('.laptop-target')?.getBoundingClientRect()
  const visible = laptop && laptop.top >= 0 && laptop.top <= innerHeight
  root.dataset.themeShift = visible ? 'laptop' : 'fade'
  if (visible) {
    root.style.setProperty('--laptop-origin', `${100 * laptop.left / root.clientWidth}% ${100 * laptop.top / innerHeight}%`)
  }
  const shift = page.startViewTransition(() => flushSync(update))
  currentShift = shift
  // Escape can interrupt a pending snapshot. Its update still runs.
  shift.ready.catch(() => {})
  shift.finished.finally(() => {
    if (currentShift !== shift) return
    currentShift = undefined
    delete root.dataset.themeShift
    root.style.removeProperty('--laptop-origin')
  })
}

export default function Playground({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>('off')
  const [buddy, setBuddy] = useState<'home' | 'roaming' | 'returning'>('home')
  const awake = buddy !== 'home'
  const returning = buddy === 'returning'
  const land = useCallback(() => shiftTheme(() => setBuddy('home')), [])
  const [message, setMessage] = useState('')
  const [burst, setBurst] = useState<'stars' | 'flowers' | null>(null)
  const [arcade, setArcade] = useState(false)
  const lines = useRef<Point[][]>([])
  const toys = useRef<Toys>()
  const logo = useRef({ count: 0, time: 0 })
  const messageTimer = useRef<number>()
  const hint = useCallback((text: string) => {
    window.clearTimeout(messageTimer.current)
    setMessage(text)
    messageTimer.current = window.setTimeout(() => {
      setMessage('')
      setBurst(null)
    }, 3200)
  }, [])

  useEffect(() => {
    // Load the pixel face before the first reveal, while the sketch is still up.
    document.fonts.load('1em "Jersey 10"').catch(() => {})
    return () => {
      window.clearTimeout(messageTimer.current)
      toys.current?.destroy()
    }
  }, [])

  // Passive browsing, drawing and the sprite never need the rigid-body engine.
  useEffect(() => {
    if (toys.current || mode === 'off' || mode === 'draw') {
      toys.current?.setMode(mode)
      return
    }
    let active = true
    import('./toys').then(({ createToys }) => {
      if (!active) return
      toys.current = createToys()
      toys.current.setMode(mode)
    }).catch(() => {
      if (!active) return
      setMode('off')
      hint('The tools didn’t load. Try again.')
    })
    return () => { active = false }
  }, [mode, hint])

  const finish = useCallback((animate: boolean) => {
    toys.current?.reset()
    logo.current.count = 0
    lines.current = []
    setMode('off')
    setBuddy(animate ? 'returning' : 'home')
    setMessage('')
    setBurst(null)
    window.clearTimeout(messageTimer.current)
    if (!animate) window.dispatchEvent(new Event('playground:reset'))
  }, [])

  function play() {
    if (returning) return
    if (buddy === 'roaming') window.dispatchEvent(new Event('playground:summon'))
    else shiftTheme(() => setBuddy('roaming'))
  }

  function recall() {
    finish(true)
  }

  function select(next: typeof tools[number]) {
    const [key, , , help] = next
    setMode(key === mode ? 'off' : key)
    hint(key === mode ? '' : help)
  }

  const jump = () => window.dispatchEvent(new Event('playground:jump'))
  const shake = useCallback(() => {
    setBurst('stars')
    hint('You shook a secret loose! Type ROOF.')
  }, [hint])

  function tapLogo() {
    const now = performance.now()
    const taps = logo.current
    taps.count = now - taps.time < 700 ? taps.count + 1 : 1
    taps.time = now
    if (taps.count === 5) {
      taps.count = 0
      setBurst('flowers')
      hint('A wild cat is hiding near my photo…')
    }
  }

  useEffect(() => {
    let code = ''
    let time = 0
    function openGame() {
      setMode('off')
      setArcade(true)
    }
    function key(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey ||
        document.querySelector('dialog[open]')) return
      const target = event.target
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable]')) return
      if (event.key === 'Escape') {
        if (buddy === 'home' && !currentShift) finish(false)
        else shiftTheme(() => finish(false))
      } else if (buddy === 'roaming' && event.code === 'Space' && !(target instanceof Element && target.closest('button,a'))) {
        event.preventDefault()
        jump()
      } else if (event.key.length === 1) {
        if (event.timeStamp - time > 1400) code = ''
        time = event.timeStamp
        code = (code + event.key.toLowerCase()).slice(-4)
        if (code === 'roof') openGame()
      }
    }
    window.addEventListener('keydown', key)
    window.addEventListener('playground:arcade', openGame)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('playground:arcade', openGame)
    }
  }, [buddy, finish])

  useEffect(() => {
    if (location.hash === '#arcade') setArcade(true)
  }, [])

  return (
    <div className={awake ? 'portfolio pixel-mode' : 'portfolio'} data-editing={mode !== 'off' || undefined}>
      <a className="skip-link" href="#projects">Skip to work</a>
      <Navbar onLogo={tapLogo} />
      <main>
        <Hero awake={awake} returning={returning} play={play} playing={mode !== 'off'} recall={recall} />
        {children}
      </main>
      <Contact />
      {buddy === 'roaming' && <InkLayer active={mode === 'draw'} lines={lines} close={() => { setMode('off'); setMessage('') }} />}
      {awake && <Buddy lines={lines} onShake={shake} returning={returning} onLand={land} />}

      <div className={styles.dock} id="play-dock" data-play-control="">
        <div role="status" className={styles.hint}>{message}</div>
        {buddy === 'roaming' && (
          <div className={styles.tools} data-platform="" role="group" aria-label="Play with the page">
            {tools.map(tool => {
              const [key, name, Icon] = tool
              return <button key={key} type="button" aria-pressed={key === mode}
                onClick={() => select(tool)}>
                <Icon aria-hidden />{name}
              </button>
            })}
            <button type="button" className={styles.done} onClick={recall} title="End play and return Mini Hein to the laptop">
              <FiX aria-hidden /> Done
            </button>
          </div>
        )}
      </div>
      {burst && <div className={styles.burst} aria-hidden>
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} style={{ left: ((i * 41) % 100) + '%', animationDelay: (i % 7) * .091 + 's' }}>
            {burst === 'stars' ? '★' : <Flower />}
          </span>
        ))}
      </div>}
      {arcade && <Arcade close={() => setArcade(false)} />}
    </div>
  )
}
