'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { FiArrowDown, FiGithub, FiGlobe, FiLinkedin, FiMail } from 'react-icons/fi'
import { TbDeviceGamepad2 } from 'react-icons/tb'
import { githubUrl, gmailComposeUrl, linkedinUrl } from '@/data/contact'
import KineticTitle, { headline } from './KineticTitle'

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

// The dotted ink and the paper plane follow one curve as the work comes into view.
function PaperPlane() {
  return (
    <svg className="mail-flight" viewBox="0 0 520 108" fill="none" aria-hidden="true">
      <defs>
        <path id="mail-route" pathLength="1" d="M288 32C243 54 212 89 154 79C103 70 118 24 141 39C167 56 94 98 28 82" />
        <mask id="mail-trail">
          <use href="#mail-route" stroke="white" strokeWidth="9" className="mail-ink" />
        </mask>
      </defs>
      <g stroke="var(--blue)" strokeWidth="2.4" strokeDasharray="4 7" strokeLinecap="round">
        <path d="M418 26C391 43 353 3 340 24C325 48 380 25 347 13C335 8 314 19 288 32" />
        <use href="#mail-route" strokeDasharray=".011 .019" mask="url(#mail-trail)" />
      </g>
      <g className="mail-plane" stroke="var(--ink)" strokeLinejoin="round" strokeWidth="2.4">
        <path d="M24 0-19-17-13-2-21 12Z" fill="var(--yellow)" />
        <path d="M24 0-13-2-18 6-7 3Z" fill="white" />
      </g>
    </svg>
  )
}

function Character({ pixel, returning, toggle }: { pixel: boolean; returning: boolean; toggle: () => void }) {
  return (
    <button type="button" className="character" data-toy="art" onClick={toggle}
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
      aria-pressed={pixel} aria-busy={returning} aria-label={pixel ? 'Call mini Hein back' : 'Let mini Hein out'}>
      <span className="art">
        <Image src="/images/hein-sketch-centered.webp" priority unoptimized width={1254} height={1254}
          className="sketch" alt="Hein in a blue hoodie coding on his laptop" />
        <Image src="/images/hein-pixel-centered.webp" loading="eager" unoptimized width={1254} height={1254}
          className="pixel-art" alt="" />
        <span className="laptop-target" aria-hidden />
      </span>
      <span className="art-note">
        {pixel ? 'Come back!' : 'Let me out!'}
        <svg viewBox="0 0 104 76" aria-hidden="true" fill="none">
          <path pathLength="1" d="M8 4C-1 36 50 50 53 25C55 4 14 14 34 44Q52 70 96 57M81 49L99 57 85 70"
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
        <path pathLength="1" d="M4 80C4 70 92 32 58 17C31 6 28 60 65 42Q83 35 87 8" stroke="currentColor"
          strokeWidth="6" strokeLinecap="round" />
      </svg>
    </button>
  )
}

type Props = {
  awake: boolean
  returning: boolean
  playing: boolean
  play: () => void
  recall: () => void
}

export default function Hero({ awake, returning, playing, play, recall }: Props) {
  return (
    <section id="home" className="hero" aria-label="Introduction">
      <div className="wrap hero-inner">
        <div className="hero-stage">
          <div className="hero-copy">
            <h1 aria-label={`Hey, I’m Hein Htet Soe! ${headline.join(' ')}`}>
              <span className="hello" data-toy="label">
                <svg aria-hidden="true" viewBox="0 0 40 46" fill="none">
                  <path d="M29 39 6 34M32 30 8 14M38 22 28 3" stroke="currentColor" strokeWidth="4.3" strokeLinecap="round"/>
                </svg>
                Hey, I’m Hein Htet Soe!
              </span>{' '}
              <KineticTitle playing={playing} />
            </h1>
            <p className="intro">I’m a <strong>full-stack developer</strong> in Bangkok. I built the booking system for Aung Naing Thu Hotel in Myanmar and RestroFlow for the restaurant next door.</p>
            <div className="hero-actions">
              <a className="pill primary work-link" href="#projects">See my work <FiArrowDown aria-hidden /></a>
              <button type="button" className="play-link" onClick={play}>
                <TbDeviceGamepad2 aria-hidden /> {awake ? 'Call Hein here' : 'Play with Hein'}
              </button>
            </div>
          </div>
          <button className="cartridge" data-play-control="" type="button" aria-label="Play the hidden cartridge"
            aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event('playground:arcade'))}>
            <svg viewBox="0 0 34 38" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
              <path d="M2 2h24l6 6v28H2z" fill="#ffe146"/>
              <path d="M9 2h14v8H9zM8 36v-5h18v5" fill="white"/>
              <path d="m17 14 2.4 4.2 5 .8-3.6 3.5.9 4.8-4.7-2.2-4.7 2.2.9-4.8L9.6 19l5-.8Z" fill="#ff7738" strokeWidth="1.5"/>
            </svg>
            Play me!
          </button>
          <Character pixel={awake} returning={returning} toggle={awake ? recall : play} />
        </div>
        <div className="hero-base">
          <LocalTime />
          <PaperPlane />
          <div className="socials">
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FiGithub /></a>
            <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FiLinkedin /></a>
            <a href={gmailComposeUrl} target="_blank" rel="noopener noreferrer"
              aria-label="Email Hein in Gmail (opens in a new tab)" title="Write to Hein in Gmail"><FiMail /></a>
          </div>
        </div>
      </div>
    </section>
  )
}
