import Playground from '@/components/play/Playground'
import ProjectShowcase from '@/components/ProjectShowcase'
import About from '@/components/About'
import { projects } from '@/data/projects'

export default function Home() {
  return (
    <Playground>
      <section id="projects" className="chapter">
        <div className="wrap">
          <ProjectShowcase projects={projects} />
        </div>
      </section>
      <About projects={projects} />
    </Playground>
  )
}
