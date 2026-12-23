import Hero from '@/components/Hero'
import Skills from '@/components/Skills'
import ProjectShowcase from '@/components/ProjectShowcase'
import About from '@/components/About'
import Contact from '@/components/Contact'
import { projects } from '@/data/projects'

export default function Home() {
  return (
    <main>
      <Hero />
      <Skills />
      <section id="projects" className="chapter">
        <div className="wrap">
          <ProjectShowcase projects={projects} />
        </div>
      </section>
      <About />
      <Contact />
    </main>
  )
}
