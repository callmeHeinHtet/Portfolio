import type { Metadata } from 'next'

export const siteUrl = 'https://heinhtetsoe.cc'
export const siteName = 'Hein Htet Soe'

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = siteUrl + path
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName, type: 'website' },
  }
}
