'use client'

import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { FiArrowUpRight, FiGrid, FiList, FiPlus } from 'react-icons/fi'
import type { Project } from '@/data/projects'
import CaseStudyModal, { ProjectVisual } from './CaseStudyModal'
import ProjectToy from './ProjectToy'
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
  const [toyVersion, setToyVersion] = useState(0)
  const visible = projects.filter(project => category === 'all' || project.category === category)

  useEffect(() => {
    function reset() {
      setToyVersion(value => value + 1)
      setCategory('all')
      setIsList(false)
      setSelected(null)
    }
    window.addEventListener('playground:reset', reset)
    return () => window.removeEventListener('playground:reset', reset)
  }, [])

  return (
    <>
      <div className={styles.heading}>
        <h2 className="section-title" data-toy="title" data-platform="">Selected work</h2>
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
          const phone = !project.aspect || project.aspect === 'phone'
          const visual = (
            <ProjectVisual image={project.image} alt=""
              sizes={isList ? '128px' : phone ? '(max-width: 760px) 30vw, 220px' : '(max-width: 760px) 85vw, 44vw'} />
          )
          const details = phone ? 'Open mobile preview' : 'Read case study'
          return (
            <li key={project.title} className={styles.project} data-toy="card">
              <span className={styles.cover} data-platform="" aria-hidden style={{
                backgroundColor: project.accent,
                viewTransitionName: `work-${projects.indexOf(project)}`,
              }}>
                {project.aspect === 'artwork' ? visual : (
                  <span className={phone ? styles.mobile : styles.desktop}>{visual}</span>
                )}
              </span>
              {!isList && <ProjectToy key={toyVersion} title={project.title} />}
              <span className={styles.caption}>
                <span className={styles.title}>{project.title}</span>
                <span className={styles.description}>{project.description}</span>
                {project.action && (
                  <a href={project.demo ?? project.link} className={styles.launch} data-play-control="">
                    {project.action} <span className={styles.srOnly}>for {project.title}</span>
                    <FiArrowUpRight aria-hidden />
                  </a>
                )}
              </span>
              <span className={styles.category}>{categories[project.category]}</span>
              <button className={styles.open} type="button" aria-haspopup="dialog" data-play-control=""
                aria-label={details + ' for ' + project.title} title={details}
                onClick={() => setSelected(project)}>
                <FiPlus aria-hidden />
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
