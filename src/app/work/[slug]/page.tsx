import { notFound } from 'next/navigation'
import { CaseStudy } from '@/components/CaseStudyModal'
import { CaseStudyData } from '@/components/StructuredData'
import { SampleStay } from '@/components/Room204'
import { projects, studyPath } from '@/data/projects'
import { pageMetadata, siteName } from '@/lib/site'

type Props = { params: { slug: string } }

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

function getProject(slug: string) {
  return projects.find(project => project.slug === slug) ?? notFound()
}

export function generateMetadata({ params }: Props) {
  const project = getProject(params.slug)
  return pageMetadata(studyPath(project.slug), `${project.title} | ${siteName}`, project.description)
}

export default function ProjectPage({ params }: Props) {
  const project = getProject(params.slug)
  return (
    <main>
      <CaseStudyData project={project} />
      <SampleStay>
        <CaseStudy project={project} />
      </SampleStay>
    </main>
  )
}
