'use client'

import { createContext, useContext, useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { studyPath, type Project } from '@/data/projects'
import CaseStudyModal from './CaseStudyModal'

type Selection = { slug: string; index: number }
const OpenStudy = createContext<((study: Selection) => void) | null>(null)

function closeStudy() {
  // Go back in the portfolio, skipping history entries inside the phone preview.
  const { navigation } = window as Window & { navigation?: { back(): void } }
  if (navigation) navigation.back()
  else history.back()
}

export function StudyLink({ slug, index = 0, ...props }: ComponentProps<'a'> & { slug: string; index?: number }) {
  const open = useContext(OpenStudy)
  return (
    <a {...props} href={studyPath(slug)} aria-haspopup="dialog" onClick={event => {
      if (!open || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const study = { slug, index }
      history.pushState({ study }, '', event.currentTarget.href)
      open(study)
    }} />
  )
}

export default function CaseStudies({ projects, children }: { projects: Project[]; children: ReactNode }) {
  const [selection, select] = useState<Selection | null>(null)
  const project = projects.find(item => item.slug === selection?.slug)

  useEffect(() => {
    function restore(event: PopStateEvent) {
      // On Back, keep the card in place instead of jumping up to the section anchor.
      if (selection && !event.state?.study && location.hash && history.scrollRestoration === 'auto') {
        history.scrollRestoration = 'manual'
        requestAnimationFrame(() => { history.scrollRestoration = 'auto' })
      }
      select(event.state?.study ?? null)
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [selection])

  return (
    <OpenStudy.Provider value={select}>
      {children}
      {project && <CaseStudyModal key={project.slug} project={project} initialIndex={selection?.index}
        onClose={closeStudy} />}
    </OpenStudy.Provider>
  )
}
