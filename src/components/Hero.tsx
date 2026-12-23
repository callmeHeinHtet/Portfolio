'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { FiArrowDown, FiCode, FiEdit2, FiGithub, FiGlobe, FiLinkedin, FiMail, FiMove, FiRotateCcw, FiSliders } from 'react-icons/fi'
import { TbMagnet } from 'react-icons/tb'
import Inspector from './Inspector'
import KineticTitle from './KineticTitle'
import InkLayer from './InkLayer'
import StylePanel, { defaultStyle } from './StylePanel'

const tools = [
  { name: 'Move', Icon: FiMove, help: 'Drag a letter and let go' },
  { name: 'Draw', Icon: FiEdit2, help: 'Draw on this page' },
  { name: 'Gravity', Icon: TbMagnet, help: 'Drop the headline' },
  { name: 'Style', Icon: FiSliders, help: 'Edit the live CSS' },
] as const
type Tool = typeof tools[number]['name']

const formatTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', second: '2-digit',
})

function LocalTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const update = () => setTime(formatTime.format(new Date()))
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="local-time">
      <FiGlobe aria-hidden /> Bangkok, TH <span aria-hidden>/</span> <time>{time || 'GMT+7'}</time>
    </span>
  )
}

function Spark({ className }: { className: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 53 63">
      <path d="M25 3Q24 26 3 32Q22 33 27 60Q27 37 50 29Q30 27 25 3Z"
        fill="currentColor" stroke="var(--ink)" strokeWidth="3.3" strokeLinejoin="round" />
    </svg>
  )
}

function Character({ pixel, toggle }: { pixel: boolean; toggle: () => void }) {
  return (
    <button type="button" className="character" onClick={toggle}
      onPointerMove={event => {
        if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const el = event.currentTarget
        const { left, top, width, height } = el.getBoundingClientRect()
        el.style.setProperty('--spark-x', ((event.clientX - left) / width - .5) * 22 + 'px')
        el.style.setProperty('--spark-y', ((event.clientY - top) / height - .5) * 22 + 'px')
      }}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty('--spark-x')
        event.currentTarget.style.removeProperty('--spark-y')
      }}
      aria-pressed={pixel} aria-label="Pixel art mode">
      <span className="art">
        <Image src="/images/hein-sketch.webp" priority unoptimized width={1254} height={1254}
          className="sketch" alt="Hein in a blue hoodie coding on his laptop" />
        <Image src="/images/hein-pixel.webp" loading="eager" unoptimized width={1254} height={1254}
          className="pixel-art" alt="" />
      </span>
      <span className="art-note">
        {pixel ? 'Sketch me!' : 'Pixel me!'}
        <svg viewBox="0 0 104 76" aria-hidden="true" fill="none">
          <path d="M8 4C-1 36 50 50 53 25C55 4 14 14 34 44Q52 70 96 57M81 49L99 57 85 70"
            stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </span>
      {pixel ? (
        <svg className="spark spark-1" aria-hidden="true" viewBox="0 0 11 10" fill="#ff5b35" stroke="none">
          <path d="M1 0h3v1h1v1h1V1h1V0h3v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1Z"/>
        </svg>
      ) : (
        <>
          <Spark className="spark spark-1" />
          <Spark className="spark spark-2" />
          <Spark className="spark spark-3" />
        </>
      )}
      <svg className="whirl" viewBox="0 0 92 86" aria-hidden="true" fill="none">
        <path d="M4 80C4 70 92 32 58 17C31 6 28 60 65 42Q83 35 87 8" stroke="currentColor"
          strokeWidth="6" strokeLinecap="round" />
      </svg>
    </button>
  )
}

export default function Hero() {
  const [pixel, setPixel] = useState(false)
  const [inspecting, setInspecting] = useState(false)
  const [tool, setTool] = useState<Tool>('Move')
  const [style, setStyle] = useState(defaultStyle)
  const [hasInk, setHasInk] = useState(false)
  const [inkVersion, setInkVersion] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const canReset = hasInk || pixel || tool !== 'Move' || style !== defaultStyle

  useEffect(() => {
    const root = document.documentElement.style
    for (const [key, value] of Object.entries(style)) root.setProperty(key, String(value))
    return () => Object.keys(style).forEach(key => root.removeProperty(key))
  }, [style])

  const leaveTool = useCallback(() => {
    dock.current?.querySelector<HTMLButtonElement>('.tools [aria-pressed="true"]')?.focus({ preventScroll: true })
    setTool('Move')
  }, [])

  useEffect(() => {
    if (tool === 'Move') return
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') leaveTool()
    }
    function outside(event: PointerEvent) {
      if (tool === 'Style' && !dock.current?.contains(event.target as Node)) setTool('Move')
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setTool('Move')
    })
    observer.observe(stage.current!)
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', outside)
    return () => {
      observer.disconnect()
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', outside)
    }
  }, [tool, leaveTool])

  function select(next: Tool) {
    setInspecting(false)
    if (next === 'Style') setPixel(false)
    // Bring the interaction back into view when the toolbar was reached by scrolling.
    if (window.scrollY > 4 && (next !== tool || next === 'Move')) {
      stage.current?.scrollIntoView({ block: 'start' })
    }
    setTool(next === tool ? 'Move' : next)
    if (next === 'Move' && tool === 'Move' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stage.current?.querySelectorAll('[data-letter]').forEach((el, i) => {
        el.animate([{ transform: 'none' }, { transform: 'translateY(-.17em) rotate(8deg)' }, { transform: 'none' }],
          { duration: 340, delay: i * 30 })
      })
    }
  }

  function reset() {
    setTool('Move')
    setPixel(false)
    setInspecting(false)
    setStyle(defaultStyle)
    setInkVersion(v => v + 1)
  }

  return (
    <section id="home" data-tool={tool} className={pixel ? 'hero pixel-mode' : 'hero'} aria-label="Introduction">
      <div className="wrap hero-inner">
        <div className="hero-stage" ref={stage}>
          <div className="hero-copy">
            <p className="hello">
              <svg aria-hidden="true" viewBox="0 0 40 46" fill="none">
                <path d="M29 39 6 34M32 30 8 14M38 22 28 3" stroke="currentColor" strokeWidth="4.3" strokeLinecap="round"/>
              </svg>
              Hey, I’m Hein Htet Soe!
            </p>
            <KineticTitle stage={stage} gravity={tool === 'Gravity'} exit={leaveTool} />
            <p className="intro">I build web and mobile apps, from hotel booking systems to AI tools that split the dinner bill.</p>
            <div className="hero-actions">
              <a className="pill primary" href="#skills">Explore skills <FiArrowDown aria-hidden /></a>
              <button type="button" className="inspect" aria-pressed={inspecting} onClick={() => {
                setTool('Move')
                setInspecting(!inspecting)
              }}>
                <FiCode aria-hidden /> Inspect page
              </button>
            </div>
          </div>
          <Character pixel={pixel} toggle={() => {
            setTool('Move')
            setPixel(!pixel)
          }} />
          <InkLayer key={inkVersion} active={tool === 'Draw'} onChange={setHasInk} close={leaveTool} />
        </div>
        <div className="hero-base">
          <LocalTime />
          <div className="desk" ref={dock}>
            {tool === 'Style' && <div className="style-popup">
              <StylePanel value={style} onChange={setStyle} close={leaveTool} />
            </div>}
            <div className="tools" role="group" aria-label="Play with the homepage">
              {tools.map(({ name, Icon, help }) => (
                <button type="button" key={name}
                  onClick={() => select(name)} aria-pressed={tool === name} aria-label={name} data-hint={help}>
                  <Icon aria-hidden /> {name}
                </button>
              ))}
              <button className="reset" type="button" disabled={!canReset && !inspecting}
                onClick={reset} title="Reset the page" aria-label="Reset the page"><FiRotateCcw /></button>
            </div>
          </div>
          <div className="socials">
            <a href="https://github.com/callmeHeinHtet" aria-label="GitHub" target="_blank" rel="noopener noreferrer"><FiGithub /></a>
            <a href="https://www.linkedin.com/in/hein-htet-soe-2015b334b/" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer"><FiLinkedin /></a>
            <a href="mailto:heinhtetsoe1821@gmail.com" aria-label="Email Hein"><FiMail /></a>
          </div>
        </div>
      </div>
      {inspecting && <Inspector close={() => setInspecting(false)} />}
    </section>
  )
}
