'use client'

import { useEffect, useRef, useState } from 'react'
import { FiArrowUpRight, FiMail, FiMenu, FiX } from 'react-icons/fi'
import Signature from './Signature'

const links = [
  ['Work', '#projects'],
  ['Experience', '#experience'],
  ['About', '#about'],
  ['Résumé', '/resume.pdf'],
]

export default function Navbar({ onLogo }: { onLogo: () => void }) {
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
