'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { FiChevronDown, FiEdit2, FiMove, FiRotateCcw } from 'react-icons/fi'
import { TbArrowBigUpLines, TbDeviceGamepad2, TbEraser, TbArrowBarToDown, TbMagnet } from 'react-icons/tb'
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
  ['move', 'Move', FiMove, 'Drag a letter, picture or project.'],
  ['draw', 'Draw', FiEdit2, 'Draw a ramp. Drop mini Hein on it.'],
  ['gravity', 'Gravity', TbArrowBarToDown, 'Catch something and throw it!'],
  ['magnet', 'Magnet', TbMagnet, 'Move your pointer to pull things in.'],
  ['erase', 'Erase', TbEraser, 'Rub out a line, letter or picture.'],
] as const

type Mode = typeof tools[number][0] | 'off'
type Toys = ReturnType<typeof import('./toys').createToys>

export default function Playground({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>('off')
  const [editing, setEditing] = useState(false)
  const [buddy, setBuddy] = useState<'home' | 'roaming' | 'returning'>('home')
  const awake = buddy !== 'home'
  const returning = buddy === 'returning'
  const land = useCallback(() => setBuddy('home'), [])
  const [dock, setDock] = useState<'auto' | 'open' | 'hidden'>('auto')
  const [scrolled, setScrolled] = useState(false)
  const collapsed = dock === 'hidden' || (dock === 'auto' && scrolled)
  const [inkKey, setInkKey] = useState(0)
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

  useEffect(() => () => {
    window.clearTimeout(messageTimer.current)
    toys.current?.destroy()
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
      setEditing(false)
      hint('The tools didn’t load. Try again.')
    })
    return () => { active = false }
  }, [mode, hint])

  const restore = useCallback(() => {
    toys.current?.reset()
    logo.current.count = 0
    lines.current = []
    setMode('off')
    setEditing(false)
    setDock('auto')
    setInkKey(n => n + 1)
    setBuddy('home')
    setMessage('')
    setBurst(null)
    window.clearTimeout(messageTimer.current)
    window.dispatchEvent(new Event('playground:reset'))
  }, [])

  // Keep a small launcher by the work until someone actually starts playing.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 120)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  function play() {
    setDock('open')
    setBuddy('roaming')
    if (buddy === 'roaming') window.dispatchEvent(new Event('playground:summon'))
    hint('Drag me, toss me or draw me a bridge!')
  }

  function recall() {
    setMessage('')
    if (mode === 'off') setDock('auto')
    setBuddy('returning')
  }

  function select(next: typeof tools[number]) {
    setDock('open')
    setEditing(true)
    const [key, , , help] = next
    if (key === 'draw') setBuddy('roaming')
    setMode(key === mode ? 'off' : key)
    if (key === mode) hint('Tool off. You can scroll freely.')
    else if (key === 'draw' && matchMedia('(pointer: coarse)').matches) hint('Draw a ramp. Tap Draw again to scroll.')
    else hint(help)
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
        restore()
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
  }, [buddy, restore])

  useEffect(() => {
    if (location.hash === '#arcade') setArcade(true)
  }, [])

  return (
    <div className={awake ? 'portfolio pixel-mode' : 'portfolio'} data-editing={editing || undefined}>
      <a className="skip-link" href="#projects">Skip to work</a>
      <Navbar play={play} onLogo={tapLogo} />
      <main>
        <Hero awake={awake} returning={returning} play={play} playing={editing} recall={recall} />
        {children}
      </main>
      <Contact />
      <InkLayer key={inkKey} active={mode === 'draw'} erasing={mode === 'erase'}
        lines={lines} close={() => setMode('off')} />
      {awake && <Buddy lines={lines} onShake={shake} returning={returning} onLand={land} />}

      <div className={styles.dock} id="play-dock" data-play-control="" data-compact={collapsed}>
        <div role="status" className={styles.hint}>{message}</div>
        {collapsed ? (
          <button type="button" className={styles.launcher} aria-label="Open play tools"
            onClick={() => setDock('open')}>
            <TbDeviceGamepad2 aria-hidden /> Play
          </button>
        ) : (
          <div className={styles.tools} data-platform="" role="group" aria-label="Play with the page">
            <button type="button" className={styles.call} onClick={awake ? jump : play} disabled={returning} aria-label="Jump" title={awake ? 'Jump (Space)' : 'Let mini Hein out'}>
              <TbArrowBigUpLines aria-hidden /><span>Jump</span>
            </button>
            {tools.map(tool => {
              const [key, name, Icon] = tool
              return <button key={key} type="button" aria-pressed={key === mode}
                onClick={() => select(tool)} title={name} aria-label={name}>
                <Icon aria-hidden /><span>{name}</span>
              </button>
            })}
            <button type="button" aria-label="Restore page" title="Restore page (Esc)" onClick={restore}>
              <FiRotateCcw aria-hidden /><span>Restore</span>
            </button>
            <button type="button" className={styles.hide} aria-label="Hide play tools" title="Hide play tools"
              onClick={() => { setMode('off'); setMessage(''); setDock('hidden') }}><FiChevronDown aria-hidden /></button>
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
