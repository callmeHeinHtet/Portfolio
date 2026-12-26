'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { FiArrowRight, FiArrowUpRight, FiDownload, FiPlus, FiX } from 'react-icons/fi'
import { badges, googleSkillsProfile } from '@/data/badges'
import type { Project } from '@/data/projects'
import { ProjectVisual } from './CaseStudyModal'
import { StudyLink } from './CaseStudies'
import HiddenCat from './play/HiddenCat'
import Flower from './Flower'
import modal from './CaseStudyModal.module.css'
import styles from './Profile.module.css'

function SkillBadges() {
  const [showAll, setShowAll] = useState(false)
  const gallery = useRef<HTMLDialogElement>(null)
  const preview = badges.slice(0, 2)
  useEffect(() => {
    if (showAll) gallery.current?.showModal()
  }, [showAll])

  const profile = (
    <a href={googleSkillsProfile} target="_blank" rel="noopener noreferrer">
      Google Skills <FiArrowUpRight aria-hidden />
    </a>
  )

  function badgeLink({ name, title, image, url }: typeof badges[number]) {
    return (
      <a key={url} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Verify ${title}`}>
        <Image src={image} alt="" width={1000} height={666} unoptimized />
        {name} <FiArrowUpRight aria-hidden />
      </a>
    )
  }

  return (
    <section id="badges" className={styles.badges} aria-labelledby="badges-title">
      <div className={styles.badgeHeading}>
        <h3 id="badges-title">Skill badges</h3>
        {badges.length > preview.length ? (
          <button type="button" aria-haspopup="dialog" onClick={() => setShowAll(true)}>
            View all {badges.length} <FiArrowRight aria-hidden />
          </button>
        ) : profile}
      </div>
      <div className={styles.badgeGrid} data-platform="">{preview.map(badgeLink)}</div>
      {showAll && (
        <dialog ref={gallery} className={modal.dialog} aria-labelledby="all-badges-title" onClose={() => setShowAll(false)}
          onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
          <div className={modal.bar}>
            <h2 id="all-badges-title">Skill badges</h2>
            {profile}
            <button type="button" className={modal.close} aria-label="Close badges"
              onClick={() => gallery.current?.close()}><FiX aria-hidden /></button>
          </div>
          <div className={`${styles.badgeGrid} ${modal.detail}`}>{badges.map(badgeLink)}</div>
        </dialog>
      )}
    </section>
  )
}

const services = [
  {
    name: 'Frontend',
    tools: 'TypeScript, React, Next.js, Tailwind CSS',
    description: 'I built a booking flow where guests can compare rooms and reserve up to six in one go.',
    project: 'Aung Naing Thu Hotel',
    drawing: 'M4 7Q15 5 33 6L32 29L4 30Z M4 13L33 12M9 10h.4m4-.3h.4M15 17l-5 4 5 4m7-8 5 4-5 4',
  },
  {
    name: 'Backend & databases',
    tools: 'Node.js, Python, Django, Prisma, PostgreSQL',
    description: 'I connected the restaurant to the hotel’s billing system so retrying an order can’t charge a guest twice.',
    project: 'RestroFlow',
    drawing: 'M5 9C5 2 31 1 31 9S5 16 5 9ZM5 9v18c0 7 26 8 26 0V9M5 18c0 7 26 7 26 0M10 18v.2m0 8v.2',
  },
  {
    name: 'Mobile apps',
    tools: 'Flutter, Dart, Firebase Auth, Firestore',
    description: 'I built a hotel app demo where you can book a room, try a digital key and track room service charges.',
    project: 'STAY/',
    drawing: 'M13 3L26 4Q30 4 29 9L26 31Q26 34 22 33L9 32Q6 32 7 27L10 6Q10 3 13 3ZM17 7l5 .4M15 29l4 .3M29 14l4-2M30 18l4 1',
  },
  {
    name: 'AI integration',
    tools: 'Gemini API, Gemini Vision, Qwen',
    description: 'I built a library chatbot that answers follow-up questions in Thai and English, and a bill splitter that reads prices from receipt photos.',
    project: 'RSU Library',
    drawing: 'M22 7C3 2-3 24 9 27l-1 6 9-5Q32 28 31 17M11 17v1m6-1v1m6-1v1M29 2q-1 6-6 7 5 1 6 6 1-5 6-6-5-1-6-7Z',
  },
]

export default function About({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<string | null>(null)
  const example = projects.find(project => project.title === active)

  useEffect(() => {
    function reset() {
      setActive(null)
    }
    window.addEventListener('playground:reset', reset)
    return () => window.removeEventListener('playground:reset', reset)
  }, [])

  return (
    <section id="about" className={`chapter ${styles.about}`} aria-labelledby="about-title">
      <div className={`wrap ${styles.profile}`}>
        <div className={styles.intro}>
          <h2 id="about-title" className="section-title" data-toy="title" data-platform="">
            About <span>me<svg className="ink-trace" viewBox="0 0 132 92" fill="none" aria-hidden>
              <path pathLength="1" d="M112 12C72-4 3 18 5 56s91 40 116 2C144 23 101 3 61 11" />
            </svg></span>
          </h2>
          <p>I’m <strong>Hein Htet Soe</strong>, a full-stack developer based in Bangkok. I studied ICT at Rangsit University.</p>
          <p>I like building web and mobile apps for busy teams. I share a working prototype early and watch where people pause. I’ll happily spend an afternoon turning <span className={styles.taps}>three taps into one<svg className="ink-trace" viewBox="0 0 174 12" preserveAspectRatio="none" aria-hidden>
            <path pathLength="1" d="M3 8Q74-2 170 5L109 9" />
          </svg></span>.</p>
        </div>

        <div className={styles.stack} data-toy="art" data-platform="">
          <div className={styles.photo}>
            <HiddenCat />
            <Image src="/images/profile.webp" alt="Hein Htet Soe" width={800} height={1071}
              sizes="(max-width: 760px) 62vw, 385px" />
            <span className={styles.signature}>Hein Htet Soe</span>
            <Flower className={styles.sticker} />
            <svg className={styles.rays} viewBox="0 0 70 74" fill="none" aria-hidden>
              <path d="M36 62 7 56m39-12L17 18m44 11L57 5" />
            </svg>
          </div>
          {example && <StudyLink key={example.slug} slug={example.slug} className={styles.sample} data-play-control=""
            aria-label={`View ${example.title} project`}>
            <span className={styles.preview} style={{ backgroundColor: example.panelBg }}>
              <ProjectVisual image={example.image} alt="" sizes="260px" />
            </span>
            {example.title} <FiArrowUpRight aria-hidden />
          </StudyLink>}
        </div>

        <section id="tech-stack" className={styles.skills} aria-labelledby="tech-stack-title">
          <h3 id="tech-stack-title">My tech stack</h3>
          {services.map(({ name, tools, description, drawing, project }, i) => {
            const open = active === project
            return (
              <div key={project} className={styles.service} data-toy="row">
                <h4 data-platform="">
                  <button type="button" aria-expanded={open} aria-controls={`service-${i}`}
                    onClick={() => setActive(open ? null : project)}>
                    <svg viewBox="0 0 37 37" className={styles.sketch} fill="none" aria-hidden><path d={drawing} /></svg>
                    <span>{name}<span className={styles.tools}>{tools}</span></span>
                    <FiPlus aria-hidden />
                  </button>
                </h4>
                <div id={`service-${i}`} aria-hidden={!open} className={styles.fold}>
                  <div className={styles.details}>
                    <p>{description}</p>
                    {open && example && <StudyLink slug={example.slug}>
                      See {project} <FiArrowUpRight aria-hidden />
                    </StudyLink>}
                  </div>
                </div>
              </div>
            )
          })}
          <div className={styles.credentials}>
            <a href="/resume.pdf" download className="pill primary">Download résumé <FiDownload /></a>
            <a href="https://www.testdome.com/certificates/66c7baf2df5441a7b5fddd4e9aa33411" target="_blank" rel="noopener noreferrer">Certificate <FiArrowUpRight /></a>
          </div>
        </section>

        <SkillBadges />
      </div>
    </section>
  )
}
