'use client'

import { useEffect, useRef, useState } from 'react'
import { FiArrowUpRight, FiMail, FiMenu, FiX } from 'react-icons/fi'

const links = [
  ['Work', '#projects'],
  ['About', '#about'],
  ['Résumé', '/resume.pdf'],
]

function Signature() {
  return (
    <svg viewBox="0 0 139 68" aria-hidden="true" fill="currentColor">
      <path d="M21 9C23 5 31 6 29 12Q19 34 14 52C13 57 5 56 6 51Q8 39 21 9ZM49 4C51 1 58 2 56 7C49 22 42 41 40 50C39 55 31 56 32 50C34 38 42 16 49 4Z"/>
      <path d="M3 32Q21 25 54 21C60 20 58 25 54 26C37 29 19 34 6 39Q0 40 3 32Z"/>
      <path d="M51 39C63 36 70 23 60 25C51 27 43 46 54 46Q63 46 75 30L71 42Q70 50 85 35L91 25L84 44C91 33 99 21 105 23C111 26 95 45 108 41Q115 39 125 29"
        stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M78 14C82 12 85 16 82 20C80 23 74 23 74 20C74 18 76 15 78 14Z" />
      <path className="signature-swipe" fill="var(--blue)" d="M24 59Q81 45 132 50Q138 52 132 54Q81 55 28 65C23 66 19 62 24 59Z" />
      <path className="signature-star" d="M121 3Q122 13 133 14Q122 16 120 26Q118 16 109 15Q119 13 121 3Z"
        fill="var(--yellow)" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
    </svg>
  )
}

export default function Navbar({ play, onLogo }: { play: () => void; onLogo: () => void }) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('')
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = header.current!
    const chapters = Array.from(document.querySelectorAll<HTMLElement>('main > section, #contact')).reverse()
    function onScroll() {
      const section = chapters.find(item => item.getBoundingClientRect().top <= window.innerHeight * .36)
      el.classList.toggle('scrolled', window.scrollY > 8)
      setCurrent(section ? '#' + section.id : '')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])

  return (
    <header ref={header} className="site-header">
      <div className="wrap nav-row">
        <a href="#home" className="wordmark" aria-label="Hein Htet Soe, home" onClick={() => { setOpen(false); onLogo() }}>
          <Signature />
        </a>
        <a className="pill talk" href="#contact" aria-current={current === '#contact' ? 'location' : undefined} onClick={() => setOpen(false)}>
          <FiMail aria-hidden /> Contact
        </a>
        <button ref={toggle} type="button" className="menu-toggle" aria-controls="main-nav"
          aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <FiX /> : <FiMenu />}
        </button>
        <nav id="main-nav" aria-label="Main" className={open ? 'is-open' : ''}>
          <button type="button" onClick={() => { setOpen(false); play() }}>Play</button>
          {links.map(([label, href]) => {
            const pdf = href.endsWith('.pdf')
            return (
              <a key={href} href={href} onClick={() => setOpen(false)}
                aria-current={current === href ? 'location' : undefined}
                target={pdf ? '_blank' : undefined} rel={pdf ? 'noopener noreferrer' : undefined}>
                {label}{pdf && <FiArrowUpRight aria-hidden />}
              </a>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
