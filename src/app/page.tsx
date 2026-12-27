import Playground from '@/components/play/Playground'
import CaseStudies from '@/components/CaseStudies'
import ProjectShowcase from '@/components/ProjectShowcase'
import { SampleStay } from '@/components/Room204'
import Experience from '@/components/Experience'
import About from '@/components/About'
import { projects } from '@/data/projects'
import { bio, ProfileData } from '@/components/StructuredData'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata(
  '/',
  'Hein Htet Soe | Full-stack Developer in Bangkok',
  bio,
)

export default function Home() {
  return (
    <Playground>
      <ProfileData />
      <SampleStay>
        <CaseStudies projects={projects}>
          <section id="projects" className="chapter">
            <div className="wrap">
              <ProjectShowcase projects={projects} />
            </div>
          </section>
          <Experience />
          <About projects={projects} />
        </CaseStudies>
      </SampleStay>
    </Playground>
  )
}
