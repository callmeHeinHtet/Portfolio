'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { FiArrowRight, FiArrowUpRight, FiAward, FiX } from 'react-icons/fi'
import { badges, googleSkillsProfile, type Badge } from '@/data/badges'
import modal from './CaseStudyModal.module.css'
import styles from './SkillBadges.module.css'

const featured = badges.slice(0, 5)
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

function EarnedDate({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
}

function Sticker({ badge }: { badge: Badge }) {
  return badge.sticker
    ? <Image className={styles.sticker} src={badge.sticker} width={100} height={100} alt="" unoptimized />
    : <FiAward className={styles.sticker} aria-hidden />
}

function GoogleSkillsLink() {
  return (
    <a href={googleSkillsProfile} target="_blank" rel="noopener noreferrer">
      Google Skills <FiArrowUpRight aria-hidden />
    </a>
  )
}

function BadgeList({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])

  return (
    <dialog ref={dialog} className={modal.dialog} aria-labelledby="all-badges-title" onClose={onClose}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
      <div className={modal.bar}>
        <h2 id="all-badges-title">Skill badges</h2>
        <GoogleSkillsLink />
        <button type="button" className={modal.close} aria-label="Close badges"
          onClick={() => dialog.current?.close()}><FiX aria-hidden /></button>
      </div>
      <ul className={styles.list}>
        {badges.map(badge => (
          <li key={badge.url}>
            <a href={badge.url} target="_blank" rel="noopener noreferrer">
              <Sticker badge={badge} />
              <strong>{badge.title}</strong>
              <EarnedDate date={badge.earned} />
              <FiArrowUpRight aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </dialog>
  )
}

export default function SkillBadges() {
  const [selected, setSelected] = useState(featured[0])
  const [showAll, setShowAll] = useState(false)
  if (!selected) return null
  const action = selected.detailsOnly ? 'Badge details' : 'Verify badge'

  return (
    <section id="badges" className={`wrap ${styles.badges}`} aria-labelledby="badges-title">
      <div className={styles.heading}>
        <h3 id="badges-title" data-platform="">Skill badges</h3>
        {badges.length > featured.length ? (
          <button type="button" aria-haspopup="dialog" onClick={() => setShowAll(true)}>
            View all {badges.length} <FiArrowRight aria-hidden />
          </button>
        ) : <GoogleSkillsLink />}
      </div>
      <div className={styles.showcase}>
        <div className={styles.choices} role="radiogroup" aria-label="Choose a skill badge">
          {featured.map(badge => (
            <label key={badge.url}>
              <input type="radio" name="skill-badge" value={badge.name}
                checked={selected === badge} onChange={() => setSelected(badge)} />
              <Sticker badge={badge} />
              <span>{badge.name}</span>
            </label>
          ))}
        </div>
        <a className={styles.award} href={selected.url} target="_blank" rel="noopener noreferrer"
          tabIndex={-1} data-platform="">
          <Image key={selected.image} src={selected.image} width={1000} height={666} alt={selected.title} unoptimized />
        </a>
        <div className={styles.info} aria-live="polite" aria-atomic="true">
          <p>{selected.description}</p>
          <div className={styles.actions}>
            <a className="pill primary" href={selected.url} target="_blank" rel="noopener noreferrer"
              aria-label={`${action} for ${selected.title}`}>
              {action} <FiArrowUpRight aria-hidden />
            </a>
            <span>Earned <EarnedDate date={selected.earned} /></span>
          </div>
        </div>
      </div>
      {showAll && <BadgeList onClose={() => setShowAll(false)} />}
    </section>
  )
}
