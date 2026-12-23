import Hero from '@/components/Hero'
import Navbar from '@/components/Navbar'
import Arcade from '@/components/Arcade'
import ProjectShowcase from '@/components/ProjectShowcase'
import About from '@/components/About'
import Contact from '@/components/Contact'
import { projects } from '@/data/projects'

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#projects">Skip to work</a>
      <Navbar />
      <main>
        <Hero />
        <Arcade />
        <section id="projects" className="chapter">
          <div className="wrap">
            <ProjectShowcase projects={projects} />
          </div>
        </section>
        <About />
        <Contact />
      </main>
    </>
  )
}
