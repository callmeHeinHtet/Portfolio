import Playground from '@/components/play/Playground'
import CaseStudies from '@/components/CaseStudies'
import ProjectShowcase from '@/components/ProjectShowcase'
import { SampleStay } from '@/components/Room204'
import Experience from '@/components/Experience'
import About from '@/components/About'
import { projects } from '@/data/projects'
import { githubUrl, linkedinUrl } from '@/data/contact'
import { pageMetadata, siteName, siteUrl } from '@/lib/site'

export const metadata = pageMetadata(
  '/',
  'Hein Htet Soe | Full-stack Developer in Bangkok',
  'Hein Htet Soe is a full-stack developer in Bangkok building web and mobile apps. Explore his hotel booking system, restaurant POS and interactive demos.',
)

const profile = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: siteName, url: siteUrl },
    {
      '@type': 'ProfilePage',
      url: siteUrl,
      name: siteName,
      mainEntity: {
        '@type': 'Person',
        name: siteName,
        url: siteUrl,
        jobTitle: 'Full-stack Developer',
        image: siteUrl + '/images/profile.webp',
        sameAs: [githubUrl, linkedinUrl],
      },
    },
  ],
}

export default function Home() {
  return (
    <Playground>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profile).replace(/</g, '\\u003c') }} />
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
