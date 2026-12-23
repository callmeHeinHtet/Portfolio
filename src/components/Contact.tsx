'use client'

import { useState, type FormEvent } from 'react'
import { FiArrowUp, FiArrowUpRight, FiSend } from 'react-icons/fi'
import { contactEmail, gmailComposeUrl } from '@/data/contact'
import Flower from './Flower'
import styles from './Profile.module.css'

const social = [
  ['GitHub', 'https://github.com/callmeHeinHtet'],
  ['LinkedIn', 'https://www.linkedin.com/in/hein-htet-soe-2015b334b/'],
  ['LINE', 'https://line.me/ti/p/~callmeero81'],
]

export default function Contact() {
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
    <footer id="contact" className={styles.contact}>
      <div className="wrap">
        <div className={`chapter ${styles.connect}`}>
          <div>
            <h2 className="section-title" data-platform="" data-toy="title">Let’s talk<Flower /></h2>
            <p data-toy="label">Based in Bangkok. Available for remote work worldwide.</p>
            <a className={styles.email} href={gmailComposeUrl} target="_blank" rel="noopener noreferrer"
              title="Write to Hein in Gmail">{contactEmail}</a>
            <div className={styles.links}>
              {social.map(([label, url]) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer">{label} <FiArrowUpRight /></a>
              ))}
            </div>
          </div>
          <form onSubmit={submit} aria-label="Contact Hein">
            <fieldset disabled={sending}>
              <label>Your name<input name="name" required autoComplete="name" maxLength={100} /></label>
              <label>Your email<input name="email" required type="email" autoComplete="email" maxLength={200} /></label>
              <label>Message<textarea name="message" required rows={3} maxLength={5000} /></label>
              <button type="submit" className="pill">{sending ? 'Sending…' : 'Send message'} <FiSend aria-hidden /></button>
            </fieldset>
            <div role="status">{status}</div>
          </form>
        </div>
        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} Hein Htet Soe</span>
          <a href="#home">Back to top <FiArrowUp /></a>
        </div>
      </div>
    </footer>
  )
}
