'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { FiArrowUpRight, FiEdit3, FiImage, FiLayers, FiMinus, FiPlus, FiZap } from 'react-icons/fi'
import type { Project } from '@/data/projects'
import CaseStudyModal from './CaseStudyModal'
import styles from './Experience.module.css'

const internshipProjects = [
  {
    title: 'WordPress automation',
    icon: FiZap,
    detail: 'The team used to update plugins site by site. My updater handled the rollout across the network. I also connected a WordPress MCP server and integrated n8n workflows.',
  },
  {
    title: 'AI article publishing',
    icon: FiEdit3,
    detail: 'My article generator creates an outline, writes the draft, adds images and publishes to WordPress. I used Celery and Redis to generate articles for several sites at once.',
  },
  {
    title: 'Ad creation & image editing',
    icon: FiImage,
    detail: 'I built an ad generator with Gemini, Flux, Qwen and Seedream. With the Freepik integration, the team could find photos, icons and vectors, then edit and upscale images in the CRM.',
  },
  {
    title: 'Live tasks & activity tracking',
    icon: FiLayers,
    detail: 'I used Vue.js and WebSockets to show task changes as they happened. I also built an activity log so the team could see who changed what across the platform.',
  },
]

export default function Experience({ projects }: { projects: Project[] }) {
  const [viewing, setViewing] = useState('')
  const [active, setActive] = useState('')
  const [flipped, setFlipped] = useState(false)
  const selected = projects.find(project => project.title === viewing)

  useEffect(() => {
    function reset() {
      setViewing('')
      setActive('')
      setFlipped(false)
    }
    window.addEventListener('playground:reset', reset)
    return () => window.removeEventListener('playground:reset', reset)
  }, [])

  return (
    <section id="experience" className={`chapter ${styles.experience}`} aria-labelledby="experience-title">
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.story}>
          <h2 id="experience-title" className="section-title" data-toy="title" data-platform="">
            <span>Work<svg viewBox="0 0 184 22" className="ink-trace" aria-hidden>
              <path pathLength="1" d="M4 17Q78 -2 180 8Q120 6 45 19" />
            </svg></span> experience
          </h2>
          <h3>Freelance Full-Stack Developer</h3>
          <p className={styles.company}>Aung Naing Thu Hotel <span>1 year</span></p>
          <p className={styles.intro}>I built the booking system for this <strong>47-room hotel</strong> and RestroFlow for the restaurant next door. Waiters can add a meal directly to a guest’s hotel bill.</p>
          <div className={styles.studies} role="group" aria-label="Freelance case studies">
            <button type="button" aria-haspopup="dialog" aria-label="Hotel system case study for Aung Naing Thu Hotel" onClick={() => setViewing('Aung Naing Thu Hotel')}>
              Hotel system <FiArrowUpRight aria-hidden />
            </button>
            <button type="button" aria-haspopup="dialog" aria-label="RestroFlow POS case study" onClick={() => setViewing('RestroFlow')}>
              RestroFlow POS <FiArrowUpRight aria-hidden />
            </button>
          </div>

          <h3>Software Engineering Intern</h3>
          <p className={styles.company}>TBS Marketing <span>Aug – Dec 2025</span></p>
          <p className={styles.intro}>I built publishing and design tools inside the team’s CRM. I also automated plugin updates across <strong>2,000+ WordPress sites</strong>.</p>
          {internshipProjects.map(({ title, icon: Icon, detail }, i) => {
            const open = active === title
            return (
              <div className={styles.project} key={title} data-toy="row">
                <h4 data-platform="">
                  <button type="button" aria-expanded={open} aria-controls={`intern-project-${i}`}
                    onClick={() => setActive(open ? '' : title)}>
                    <Icon aria-hidden />{title}
                    {open ? <FiMinus aria-hidden /> : <FiPlus aria-hidden />}
                  </button>
                </h4>
                <p hidden={!open} id={`intern-project-${i}`}>{detail}</p>
              </div>
            )
          })}
        </div>

        <button type="button" className={styles.badge} aria-pressed={flipped} data-toy="art"
          aria-labelledby="flip-hint" aria-describedby={flipped ? 'intern-tools' : 'intern-face'}
          onClick={() => setFlipped(!flipped)}>
          <span className={styles.card} data-platform="">
            <span id="intern-face" className={styles.front} aria-hidden={flipped}>
              <span className={styles.portrait}>
                <Image src="/images/hein-sketch.webp" alt="" width={1254} height={1254} unoptimized />
                <Image src="/images/hein-pixel.webp" alt="" width={1254} height={1254} unoptimized />
              </span>
              <strong>Hein Htet Soe</strong>
              <span>TBS Marketing · Intern</span>
              <span className={styles.barcode} aria-hidden />
            </span>
            <span id="intern-tools" className={styles.back} aria-hidden={!flipped}>
              <strong>My internship stack</strong>
              <span><b>Frontend</b>Vue.js · Bootstrap 5</span>
              <span><b>Backend</b>Django REST Framework<br />PostgreSQL · WebSockets</span>
              <span><b>Automation</b>Celery · Redis · n8n · Docker</span>
            </span>
          </span>
          <span className={styles.hint} id="flip-hint">
            {flipped ? 'Flip back' : 'Flip for TBS tools'}
            <svg viewBox="0 0 88 58" fill="none" aria-hidden>
              <path d="M4 43C45 68 81 14 53 19 36 22 55 46 82 5M65 10l18-6-1 19" />
            </svg>
          </span>
        </button>
      </div>
      {selected && <CaseStudyModal project={selected} onClose={() => setViewing('')} />}
    </section>
  )
}
