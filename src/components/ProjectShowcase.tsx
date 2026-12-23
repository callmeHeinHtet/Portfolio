'use client'

import { useState } from 'react'
import { flushSync } from 'react-dom'
import { FiArrowUpRight, FiGrid, FiList, FiPlus } from 'react-icons/fi'
import { Image } from '@/components/Image'
import type { Project } from '@/data/projects'
import CaseStudyModal from './CaseStudyModal'
import styles from './Work.module.css'

const categories = {
  all: 'All',
  fullstack: 'Full stack',
  ai: 'AI',
  mobile: 'Mobile',
  frontend: 'Frontend',
}
type Category = keyof typeof categories

// Keep each screenshot in motion between the gallery and its index thumbnail.
function changeView(update: () => void) {
  const page = document as Document & { startViewTransition?: (callback: () => void) => void }
  if (!page.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  page.startViewTransition(() => flushSync(update))
}

export default function ProjectShowcase({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState<Category>('all')
  const [isList, setIsList] = useState(false)
  const [selected, setSelected] = useState<Project | null>(null)
  const visible = projects.filter(project => category === 'all' || project.category === category)

  return (
    <>
      <div className={styles.heading}>
        <h2 className="section-title">Selected work</h2>
        <div className={styles.views} role="group" aria-label="Project layout">
          <button type="button" aria-label="Gallery view" title="Gallery view"
            aria-pressed={!isList} onClick={() => changeView(() => setIsList(false))}>
            <FiGrid aria-hidden />
          </button>
          <button type="button" aria-label="List view" title="List view"
            aria-pressed={isList} onClick={() => changeView(() => setIsList(true))}>
            <FiList aria-hidden />
          </button>
        </div>
      </div>
      <div className={styles.filters} role="group" aria-label="Filter projects">
        {(Object.keys(categories) as Category[]).map(key => (
          <button key={key} type="button" aria-pressed={category === key}
            onClick={() => changeView(() => setCategory(key))}>
            {categories[key]}
          </button>
        ))}
      </div>
      <span role="status" className={styles.srOnly}>
        {visible.length} {visible.length === 1 ? 'project' : 'projects'} shown
      </span>
      <ul className={isList ? styles.list : styles.gallery}>
        {visible.map(project => {
          const phone = project.aspect !== 'desktop'
          return (
            <li key={project.title}>
              <button className={styles.project} type="button" aria-haspopup="dialog"
                onClick={() => setSelected(project)}>
                <span className={styles.cover} aria-hidden style={{
                  backgroundColor: project.accent,
                  viewTransitionName: `work-${projects.indexOf(project)}`,
                }}>
                  <span className={phone ? styles.mobile : styles.desktop}>
                    <Image
                      src={project.gallery?.[0]?.src ?? project.image}
                      alt=""
                      fill
                      sizes={isList ? '128px' : phone ? '(max-width: 760px) 30vw, 220px' : '(max-width: 760px) 85vw, 44vw'}
                    />
                  </span>
                </span>
                <span className={styles.caption}>
                  <span className={styles.title}>{project.title}</span>
                  <span className={styles.description}>{project.description}</span>
                </span>
                <span className={styles.category}>{categories[project.category]}</span>
                <span className={styles.open}>
                  <span className={styles.srOnly}>{phone ? 'Open mobile preview' : 'Read case study'}</span>
                  <FiPlus aria-hidden />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <a href="https://github.com/callmeHeinHtet" target="_blank" rel="noopener noreferrer" className={styles.github}>
        More on GitHub <FiArrowUpRight aria-hidden />
      </a>
      {selected && <CaseStudyModal project={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
