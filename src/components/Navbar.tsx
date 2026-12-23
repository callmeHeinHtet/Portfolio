'use client'

import { useEffect, useRef, useState } from 'react'
import { FiArrowUpRight, FiMenu, FiX } from 'react-icons/fi'
import Flower from './Flower'

const links = [
  ['Work', '#projects'],
  ['About', '#about'],
  ['Résumé', '/resume.pdf'],
]

export default function Navbar({ play, onLogo }: { play: () => void; onLogo: () => void }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = header.current!
    function onScroll() {
      el.classList.toggle('scrolled', window.scrollY > 8)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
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
          <Flower />Hein.
        </a>
        <a className="pill talk" href="#contact" onClick={() => setOpen(false)}>
          Let’s talk <FiArrowUpRight aria-hidden />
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
