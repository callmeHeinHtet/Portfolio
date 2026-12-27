import type { MetadataRoute } from 'next'
import { projects, studyPath } from '@/data/projects'
import { siteUrl } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/about', '/restroflow', '/beat-deck', ...projects.map(project => studyPath(project.slug))]
  return pages.map(path => ({ url: siteUrl + path }))
}
