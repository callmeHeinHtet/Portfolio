'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FiArrowUp, FiArrowUpRight, FiCheck, FiCopy, FiSend } from 'react-icons/fi'
import { contactEmail, gmailComposeUrl } from '@/data/contact'
import { drawBuddy } from './play/buddyArt'
import { drawCat } from './rooftops/art'
import styles from './Contact.module.css'

const social = [
  ['GitHub', 'https://github.com/callmeHeinHtet'],
  ['LinkedIn', 'https://www.linkedin.com/in/hein-htet-soe-2015b334b/'],
  ['LINE', 'https://line.me/ti/p/~callmeero81'],
]

function Postage() {
  const [cat, setCat] = useState(false)
  const stamp = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const ctx = stamp.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, 32, 34)
    if (cat) drawCat(ctx, 3, 30, 0, 'idle')
    else drawBuddy(ctx, 'wave', 1, 1, false)
  }, [cat])

  return (
    <div className={styles.postage}>
      <svg aria-hidden="true" viewBox="0 0 192 104" className={styles.postmark} fill="none" stroke="currentColor">
        <circle cx="52" cy="52" r="48" strokeWidth="2" />
        <circle cx="52" cy="52" r="44" />
        <circle cx="52" cy="52" r="29" strokeWidth="1.5" />
        <path stroke="none" id="stamp-top" d="M20 52a32 32 0 0 1 64 0" />
        <path stroke="none" id="stamp-bottom" d="M12 52a40 40 0 0 0 80 0" />
        <g stroke="none" fill="currentColor" textAnchor="middle">
          <text><textPath href="#stamp-top" startOffset="50%">BANGKOK</textPath></text>
          <text><textPath href="#stamp-bottom" startOffset="50%">THAILAND</textPath></text>
          <path d="M32 52 73 35 61 69 49 58 42 64 42 56Z" />
          <path d="M42 56 68 39 48 58 44 61Z" fill="var(--paper)" />
          <circle cx="15" cy="52" r="2.5" /><circle cx="89" cy="52" r="2.5" />
        </g>
        {[0, 10, 20, 30].map(y => <path key={y} transform={`translate(0 ${y})`}
          d="M103 39c29-17 52 16 86-2" strokeWidth="2" />)}
      </svg>
      <button type="button" onClick={() => setCat(!cat)} className={styles.stamp} data-play-control=""
        aria-label={cat ? 'Switch to the Mini Hein stamp' : 'Switch to the cat stamp'}>
        <span key={String(cat)} className={cat ? styles.cat : undefined}>
          <canvas ref={stamp} width={32} height={34} aria-hidden />
          <span aria-hidden="true">THAILAND</span>
        </span>
      </button>
    </div>
  )
}

function Address() {
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(() => setNotice(''), 2300)
    return () => window.clearTimeout(id)
  }, [notice])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setNotice('Copied!')
    } catch {
      setNotice('Select the email to copy it')
    }
  }

  return (
    <div className={styles.address}>
      <p className={styles.name} data-toy="label">To <strong>Hein Htet Soe</strong></p>
      <div className={styles.email}>
        <a href={gmailComposeUrl} target="_blank" rel="noopener noreferrer" title="Write to Hein in Gmail">
          {contactEmail} <FiArrowUpRight aria-hidden />
        </a>
        <button type="button" className={styles.copy} onClick={copyEmail} title="Copy email address" aria-label="Copy email address">
          {notice === 'Copied!' ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
          <span role="status">{notice}</span>
        </button>
      </div>
      <p className={styles.location}>Bangkok, Thailand · Available for remote work</p>
      <div className={styles.links}>
        {social.map(([label, url]) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">{label} <FiArrowUpRight aria-hidden /></a>
        ))}
      </div>
    </div>
  )
}

function MessageForm() {
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    setSending(true)
    setStatus('')
    try {
      const result = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(fields)),
      })
      if (!result.ok) {
        const data = await result.json().catch(() => null)
        setStatus(data?.error || 'Couldn’t send your message. Please email me directly.')
        return
      }
      setStatus('Message sent. Thanks for getting in touch!')
      form.reset()
    } catch {
      setStatus('Couldn’t connect. Please try again or email me directly.')
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={submit} className={styles.message} aria-label="Contact Hein">
      <fieldset disabled={sending}>
        <label>Your name<input name="name" required autoComplete="name" maxLength={100} /></label>
        <label>Your email<input name="email" required type="email" autoComplete="email" maxLength={200} /></label>
        <label>Message<textarea name="message" required rows={3} maxLength={5000} /></label>
        <button type="submit" className="pill primary">{sending ? 'Sending…' : 'Send message'} <FiSend aria-hidden /></button>
      </fieldset>
      <div role="status">{status}</div>
    </form>
  )
}

export default function Contact() {
  return (
    <footer id="contact" className={styles.contact}>
      <div className={`wrap ${styles.wrap}`}>
        <div className={styles.postcard}>
          <h2 className="section-title" data-platform="" data-toy="title">
            Say <span>hello!
              <svg aria-hidden="true" viewBox="0 0 195 23">
                <path d="M4 18Q72-2 190 7Q194 8 191 10Q79 8 5 22Z" fill="var(--blue)" />
              </svg>
            </span>
          </h2>
          <Postage />
          <MessageForm />
          <Address />
        </div>
        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} Hein Htet Soe</span>
          <a href="#home">Back to top <FiArrowUp aria-hidden /></a>
        </div>
      </div>
    </footer>
  )
}
