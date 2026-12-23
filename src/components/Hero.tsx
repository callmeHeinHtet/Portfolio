'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { FiArrowDown, FiCode, FiGithub, FiGlobe, FiLinkedin, FiMail } from 'react-icons/fi'
import Inspector from './Inspector'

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

  return (
    <section id="home" className={pixel ? 'hero pixel-mode' : 'hero'} aria-label="Introduction">
      <div className="wrap hero-inner">
        <div className="hero-stage">
          <div className="hero-copy">
            <p className="hello">
              <svg aria-hidden="true" viewBox="0 0 40 46" fill="none">
                <path d="M29 39 6 34M32 30 8 14M38 22 28 3" stroke="currentColor" strokeWidth="4.3" strokeLinecap="round"/>
              </svg>
              Hey, I’m Hein Htet Soe!
            </p>
            <h1>Full-stack<br /><span>Developer<span className="period">.</span>
              <svg className="swash" aria-hidden="true" viewBox="0 0 476 34" preserveAspectRatio="none">
                <path d="M4 25Q236 -9 469 10C485 12 470 15 449 15Q234 7 37 30Q-11 36 4 25Z" />
                <path d="M93 31Q212 12 395 18L345 20Q191 22 108 33Z"/>
              </svg>
            </span></h1>
            <p className="intro">I build web and mobile apps, from hotel booking systems to AI tools that split the dinner bill.</p>
            <div className="hero-actions">
              <a className="pill primary" href="#skills">Explore skills <FiArrowDown aria-hidden /></a>
              <button type="button" className="inspect" aria-pressed={inspecting} onClick={() => setInspecting(!inspecting)}>
                <FiCode aria-hidden /> Inspect page
              </button>
            </div>
          </div>
          <Character pixel={pixel} toggle={() => setPixel(!pixel)} />
        </div>
        <div className="hero-base">
          <LocalTime />
          <a href="#skills" className="scroll-hint" aria-label="Scroll to skills"><FiArrowDown /></a>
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
