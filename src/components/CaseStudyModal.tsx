'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FiArrowLeft, FiArrowUpRight, FiCheck, FiGithub, FiLink, FiX } from 'react-icons/fi'
import BeatDeckCover from '@/app/beat-deck/Cover'
import RestroFlowCover from '@/app/restroflow/Cover'
import { Image } from '@/components/Image'
import { studyPath, type Project } from '@/data/projects'
import { siteName } from '@/lib/site'
import PhonePreview from './PhonePreviewModal'
import Room204, { Room204Code } from './Room204'
import work from './Work.module.css'
import styles from './CaseStudyModal.module.css'

interface Props {
  project: Project
  initialIndex?: number
  onClose?: () => void
}

const covers = {
  'beat-deck': BeatDeckCover,
  restroflow: RestroFlowCover,
}

export function ProjectVisual({ image, alt, sizes }: { image: Project['image']; alt: string; sizes: string }) {
  if (typeof image === 'string') {
    return <Image src={image} alt={alt} fill sizes={sizes} className={work.screen} />
  }
  const Cover = covers[image.cover]
  return <Cover />
}

export function projectScreens(project: Project) {
  const screens = project.gallery ?? []
  if (project.demo !== '/restroflow') return screens
  return [
    {
      src: project.image,
      label: 'Landing',
      caption: 'Follow a sample order from the table to the kitchen and onto a hotel bill. The demo uses fictional data.',
    },
    ...screens,
  ]
}

function CopyStudyLink({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState('')
  useEffect(() => {
    if (!copied) return
    const timeout = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(timeout)
  }, [copied])

  async function copy() {
    const url = location.origin + studyPath(slug)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      setManual(url)
    }
  }

  if (manual) return (
    <input className={styles.manual} readOnly aria-label="Case study link to copy" value={manual}
      autoFocus onFocus={event => event.currentTarget.select()} onBlur={() => setManual('')} />
  )
  return (
    <button type="button" className={styles.copy} onClick={copy} aria-label="Copy link" title="Copy link">
      {copied ? <FiCheck aria-hidden /> : <FiLink aria-hidden />}
      <span role="status">{copied ? 'Copied!' : 'Copy link'}</span>
    </button>
  )
}

export default function CaseStudyModal({ project, initialIndex, onClose }: Props & { onClose: () => void }) {
  const panel = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = panel.current!
    const title = document.title
    document.title = `${project.title} | ${siteName}`
    // Browser modal semantics keep background controls inert and restore focus on close.
    dialog.showModal()
    return () => {
      dialog.close()
      document.title = title
    }
  }, [project.title])

  function dismiss() {
    const dialog = panel.current!
    if (dialog.dataset.closing) return
    dialog.dataset.closing = 'true'
    // Keep native focus containment and scroll lock until the exit finishes.
    const exit = dialog.getAnimations?.() ?? []
    if (!exit.length) return onClose()
    Promise.allSettled(exit.map(animation => animation.finished)).then(() => {
      if (dialog.isConnected) onClose()
    })
  }

  return (
    <dialog ref={panel} className={styles.dialog} aria-labelledby="work-title"
      onCancel={event => { event.preventDefault(); dismiss() }}
      onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
      <CaseStudy project={project} initialIndex={initialIndex} onClose={dismiss} />
    </dialog>
  )
}

export function CaseStudy({ project, initialIndex = 0, onClose }: Props) {
  const gallery = projectScreens(project)
  const [index, setIndex] = useState(gallery[initialIndex] ? initialIndex : 0)
  const phone = !project.aspect || project.aspect === 'phone'
  const shot = gallery[index]
  const slides = gallery.length ? gallery : [{ src: project.image, label: project.title }]
  const url = project.demo || project.link

  return (
    <article className={onClose ? undefined : styles.page}>
      <header className={styles.bar}>
        {onClose ? <h2 id="work-title">{project.title}</h2> : (
          <a href="/#projects"><FiArrowLeft aria-hidden /> Hein’s portfolio</a>
        )}
        <CopyStudyLink slug={project.slug} />
        {onClose && <button className={styles.close} type="button" onClick={onClose} aria-label="Close project"><FiX aria-hidden /></button>}
      </header>
      <div className={styles.detail}>
        {!onClose && <>
          <h1>{project.title}</h1>
          <p className={styles.byline}>By <a href="/#about" rel="author">{siteName}</a></p>
        </>}
        <div className={styles.intro}>
          <div>
            <p>{project.longDescription}</p>
            <div className={styles.links}>
              <a href={url} className="pill primary" target={project.action ? undefined : '_blank'} rel="noopener noreferrer">
                {project.action ?? (phone ? 'Open in new tab' : 'Visit site')} <FiArrowUpRight aria-hidden />
              </a>
              {project.featured && <Room204Code />}
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer">
                  <FiGithub aria-hidden /> GitHub
                </a>
              )}
            </div>
          </div>
          {project.metrics && (
            <dl className={styles.stats}>
              {project.metrics.map(metric => (
                <div key={metric.label}>
                  <dt>{metric.label}</dt>
                  <dd>{metric.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {project.featured && <Room204 start={project.featured.theme} />}
        </div>
        <div className={phone ? styles.phoneStory : styles.story}>
          {phone ? (
            <PhonePreview url={url} title={project.title} />
          ) : (
            <figure>
              {gallery.length > 1 && (
                <div className={styles.screens} role="group" aria-label="Screenshots">
                  {gallery.map((item, i) => (
                    <button type="button" key={item.label} onClick={() => setIndex(i)} aria-pressed={i === index}>
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
              <div className={styles.shot}>
                {slides.map((slide, i) => (
                  <div key={slide.label} className={styles.slide} aria-hidden={i !== index}>
                    <ProjectVisual image={slide.src} alt={shot ? `${project.title} — ${slide.label}` : project.title}
                      sizes="(max-width: 960px) 92vw, 880px" />
                  </div>
                ))}
              </div>
              {shot && <figcaption aria-live="polite">{shot.caption}</figcaption>}
            </figure>
          )}
          <div>
            <section>
              <h3>Engineering decisions</h3>
              <dl className={styles.decisions}>
                {project.features.map(feature => (
                  <div key={feature.title}>
                    <dt>{feature.title}</dt>
                    <dd>{feature.detail}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section>
              <h3>Built with</h3>
              <ul className={styles.tools}>
                {project.technologies.map(tech => <li key={tech}>{tech}</li>)}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </article>
  )
}
