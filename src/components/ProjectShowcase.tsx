'use client'

import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiGrid, FiList } from 'react-icons/fi'
import type { Project } from '@/data/projects'
import { githubUrl } from '@/data/contact'
import CaseStudyModal, { projectScreens, ProjectVisual } from './CaseStudyModal'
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
type Selection = { project: Project; index: number }

// Keep each screenshot in motion between the gallery and its index thumbnail.
function changeView(update: () => void) {
  const page = document as Document & { startViewTransition?: (callback: () => void) => void }
  if (!page.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  page.startViewTransition(() => flushSync(update))
}

function ProjectCard({ project, position, list, select }: {
  project: Project
  position: number
  list: boolean
  select: (selection: Selection) => void
}) {
  const [index, setIndex] = useState(0)
  const featured = project.featured
  const screens = featured ? projectScreens(project) : []
  const phone = !project.aspect || project.aspect === 'phone'
  const visual = (
    <ProjectVisual image={screens[index]?.src ?? project.image} alt=""
      sizes={list ? '128px' : phone ? '(max-width: 760px) 30vw, 220px' : '(max-width: 760px) 85vw, 44vw'} />
  )
  const details = phone ? 'Preview app' : 'Read case study'
  const action = project.action ?? (featured ? 'Visit site' : null)

  return (
    <li className={styles.project} data-toy="card" data-theme={featured?.theme}>
      <div className={styles.media}>
        <div className={styles.cover} data-platform="" aria-hidden="true" style={{
          backgroundColor: featured ? undefined : project.accent,
          viewTransitionName: 'work-' + position,
        }}>
          {project.aspect === 'artwork' ? visual : (
            <div className={phone ? styles.mobile : styles.desktop}>
              <div key={index} className={styles.frame}>{visual}</div>
            </div>
          )}
        </div>
        {!list && <ProjectToy title={project.title} />}
        {!list && screens.length > 1 && (
          <div className={styles.pager} data-play-control="" role="group" aria-label={project.title + ' screens'}>
            <button type="button" aria-label={'Previous ' + project.title + ' screen'}
              onClick={() => setIndex(i => (i + screens.length - 1) % screens.length)}>
              <FiArrowLeft aria-hidden />
            </button>
            <span role="status" aria-atomic="true">
              <span className={styles.srOnly}>{screens[index].label}, screen </span>
              {index + 1} / {screens.length}
              <span className={styles.srOnly}>. {screens[index].caption}</span>
            </span>
            <button type="button" aria-label={'Next ' + project.title + ' screen'}
              onClick={() => setIndex(i => (i + 1) % screens.length)}>
              <FiArrowRight aria-hidden />
            </button>
          </div>
        )}
      </div>
      <div className={styles.caption}>
        {featured && !list && (
          <div className={styles.note}>
            <svg viewBox="0 0 39 35" aria-hidden fill="none">
              {featured.theme === 'hotel' ? (
                <path d="M4 8 3 31M4 17Q8 14 34 16L35 31M4 24l31-1M8 15l1-5 9 .4 1 5M23 8l1-4m5 6 5-5m-2 8 5-1"/>
              ) : (
                <path d="M5 4v10q5 5 10-1V3m-5 1v28M30 32V3q-8 4-8 16l8 1"/>
              )}
            </svg>
            {featured.label}
          </div>
        )}
        <h3 className={styles.title}>{project.title}</h3>
        <p className={styles.description}>{project.description}</p>
        {featured && (
          <ul className={styles.highlights}>
            {(list ? featured.highlights.slice(-1) : featured.highlights).map(line => (
              <li key={line}>
                <svg viewBox="0 0 27 24" fill="none" aria-hidden className="ink-trace">
                  <path pathLength="1" d="M3 12q4 2 7 8Q16 9 25 3"/>
                </svg>
                {line}
              </li>
            ))}
          </ul>
        )}
        <div className={styles.actions}>
          <button className={styles.open} type="button" aria-haspopup="dialog" data-play-control=""
            aria-label={details + ' for ' + project.title}
            onClick={() => select({ project, index })}>
            {details} <FiArrowRight aria-hidden />
          </button>
          {action && (
            <a href={project.demo ?? project.link} className={styles.launch} data-play-control=""
              target={project.action ? undefined : '_blank'} rel="noopener noreferrer">
              {action} <span className={styles.srOnly}>for {project.title}</span>
              <FiArrowUpRight aria-hidden />
            </a>
          )}
        </div>
      </div>
      {list && <span className={styles.category}>{categories[project.category]}</span>}
      {!list && featured?.theme === 'hotel' && (
        <svg viewBox="0 0 214 93" className={styles.connection + ' ink-trace'} aria-hidden fill="none">
          <path pathLength="1" d="M5 8c10 31 94 81 113 44 15-30-43-22-19 6 22 25 78 4 107 22m-10-16 11 17-20 5"/>
        </svg>
      )}
    </li>
  )
}

export default function ProjectShowcase({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState<Category>('all')
  const [isList, setIsList] = useState(false)
  const [selected, setSelected] = useState<Selection | null>(null)
  const [toyVersion, setToyVersion] = useState(0)
  const visible = projects.filter(project => category === 'all' || project.category === category)
  const features = visible.filter(project => project.featured)
  const others = visible.filter(project => !project.featured)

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

  function cards(items: Project[], layout: string) {
    return (
      <ul key={layout + toyVersion} className={layout}>
        {items.map(project => (
          <ProjectCard key={project.title} position={projects.indexOf(project)}
            project={project} list={isList} select={setSelected} />
        ))}
      </ul>
    )
  }

  return (
    <>
      <div className={styles.heading}>
        <h2 className="section-title" data-toy="title" data-platform="">
          Selected <span>work<svg viewBox="0 0 240 42" aria-hidden preserveAspectRatio="none">
            <path d="M5 17Q110 2 230 5L237 14L230 19L238 29Q118 25 8 41L3 34L8 29L1 25Z"/>
          </svg></span>
        </h2>
        <div className={styles.filters} role="group" aria-label="Filter projects">
          {(Object.keys(categories) as Category[]).map(key => (
            <button key={key} type="button" aria-pressed={category === key}
              onClick={() => changeView(() => setCategory(key))}>
              {categories[key]}
            </button>
          ))}
        </div>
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
      <span role="status" className={styles.srOnly}>
        {visible.length} {visible.length === 1 ? 'project' : 'projects'} shown
      </span>
      {isList ? cards(visible, styles.list) : (
        <>
          {!!features.length && cards(features, styles.features)}
          {!!features.length && !!others.length && (
            <div className={styles.more}>
              <h3 data-toy="title" data-platform="">More projects</h3>
              <svg className="ink-trace" viewBox="0 0 90 54" fill="none" aria-hidden>
                <path pathLength="1" d="M4 9c24 0 43 36 53 20 9-15-20-18-15 0 4 15 22 18 43 14m-16-8 16 8-13 9"/>
              </svg>
            </div>
          )}
          {!!others.length && cards(others, styles.gallery)}
        </>
      )}
      <a href={githubUrl} target="_blank" rel="noopener noreferrer" className={styles.github}>
        More on GitHub <FiArrowUpRight aria-hidden />
      </a>
      {selected && <CaseStudyModal project={selected.project} initialIndex={selected.index} onClose={() => setSelected(null)} />}
    </>
  )
}
