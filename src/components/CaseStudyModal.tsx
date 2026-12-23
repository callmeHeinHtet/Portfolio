'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { FiArrowUpRight, FiGithub, FiX } from 'react-icons/fi'
import BeatDeckCover from '@/app/beat-deck/Cover'
import PixelPressCover from '@/app/pixel-press/Cover'
import RestroFlowCover from '@/app/restroflow/Cover'
import { Image } from '@/components/Image'
import type { Project } from '@/data/projects'
import PhonePreview from './PhonePreviewModal'
import styles from './Work.module.css'

interface Props {
  project: Project
  onClose: () => void
}

const covers = {
  'beat-deck': BeatDeckCover,
  'pixel-press': PixelPressCover,
  restroflow: RestroFlowCover,
}

export function ProjectVisual({ image, alt, sizes }: { image: Project['image']; alt: string; sizes: string }) {
  if (typeof image === 'string') {
    return <Image src={image} alt={alt} fill sizes={sizes} className={styles.screen} />
  }
  const Cover = covers[image.cover]
  return <Cover />
}

export default function CaseStudyModal({ project, onClose }: Props) {
  const panel = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const phone = !project.aspect || project.aspect === 'phone'
  const gallery = project.demo === '/restroflow' ? [
    {
      src: project.image,
      label: 'Landing',
      caption: 'Follow a sample order from the restaurant to the kitchen and onto a hotel room bill. The demo uses fictional data.',
    },
    ...(project.gallery ?? []),
  ] : project.gallery ?? []
  const shot = gallery[index]
  const url = project.demo || project.link

  useLayoutEffect(() => {
    const dialog = panel.current!
    // Browser modal semantics keep background controls inert and restore focus on close.
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={panel} className={styles.dialog} aria-labelledby="work-title"
      onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <article>
        <header className={styles.bar}>
          <h2 id="work-title">{project.title}</h2>
          <button type="button" onClick={onClose} aria-label="Close project"><FiX aria-hidden /></button>
        </header>
        <div className={styles.detail}>
          <div className={styles.links}>
            <a href={url} target={project.action ? undefined : '_blank'} rel="noopener noreferrer">
              {project.action ?? (phone ? 'Open in new tab' : 'Visit site')} <FiArrowUpRight aria-hidden />
            </a>
            {project.github && (
              <a href={project.github} target="_blank" rel="noopener noreferrer">
                <FiGithub aria-hidden /> GitHub
              </a>
            )}
          </div>
          <div className={phone ? styles.phoneStory : styles.story}>
            {phone ? (
              <PhonePreview url={url} title={project.title} />
            ) : (
              <figure>
                {gallery.length > 1 && (
                  <div className={styles.filters} role="group" aria-label="Screenshots">
                    {gallery.map((item, i) => (
                      <button type="button" key={item.label} onClick={() => setIndex(i)} aria-pressed={i === index}>
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
                <div className={styles.shot}>
                  <ProjectVisual image={shot?.src ?? project.image} alt={shot?.label ?? project.title}
                    sizes="(max-width: 960px) 92vw, 880px" />
                </div>
                {shot && <figcaption aria-live="polite">{shot.caption}</figcaption>}
              </figure>
            )}
            <div>
              <p>{project.longDescription || project.description}</p>
              {project.metrics && (
                <dl className={styles.stats}>
                  {project.metrics.filter(metric => metric.value !== '∞').map(metric => (
                    <div key={metric.label}>
                      <dt>{metric.label.toLowerCase()}</dt>
                      <dd>{metric.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
          <section>
            <h3>Engineering decisions</h3>
            <ul className={styles.decisions}>
              {project.features.map(feature => <li key={feature}>{feature}</li>)}
            </ul>
          </section>
          <section>
            <h3>Built with</h3>
            <ul className={styles.tools}>
              {project.technologies.map(tech => <li key={tech}>{tech}</li>)}
            </ul>
          </section>
        </div>
      </article>
    </dialog>
  )
}
