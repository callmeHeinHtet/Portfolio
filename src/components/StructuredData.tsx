import { googleSkillsProfile } from '@/data/badges'
import { githubUrl, himalayasUrl, linkedinUrl } from '@/data/contact'
import { studyPath, type Project } from '@/data/projects'
import { portraitUrl, siteName, siteUrl } from '@/lib/site'

export const bio = 'Hein Htet Soe is a full-stack developer in Bangkok, Thailand. He built the booking system for Aung Naing Thu Hotel and the RestroFlow restaurant POS in Myanmar.'

const person = {
  '@type': 'Person',
  '@id': siteUrl + '/#person',
  name: siteName,
  url: siteUrl + '/about',
  jobTitle: 'Full-stack Developer',
  description: bio,
  image: portraitUrl,
  homeLocation: { '@type': 'City', name: 'Bangkok', containedInPlace: { '@type': 'Country', name: 'Thailand' } },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Rangsit University' },
  sameAs: [githubUrl, linkedinUrl, googleSkillsProfile, himalayasUrl],
}

function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

export function ProfileData({ path = '/' }: { path?: '/' | '/about' }) {
  return <JsonLd data={{
    '@graph': [
      { '@type': 'WebSite', name: siteName, url: siteUrl, author: { '@id': person['@id'] } },
      {
        '@type': 'ProfilePage', name: siteName, url: siteUrl + path,
        primaryImageOfPage: portraitUrl, mainEntity: person,
      },
    ],
  }} />
}

export function CaseStudyData({ project }: { project: Project }) {
  return <JsonLd data={{
    '@type': 'CreativeWork',
    name: project.title,
    url: siteUrl + studyPath(project.slug),
    description: project.longDescription,
    author: person,
  }} />
}
