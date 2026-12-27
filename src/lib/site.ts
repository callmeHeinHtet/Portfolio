import type { Metadata } from 'next'

export const siteUrl = 'https://heinhtetsoe.cc'
export const siteName = 'Hein Htet Soe'
export const portrait = { src: '/images/profile.webp', width: 800, height: 1071 }
export const portraitUrl = siteUrl + portrait.src

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = siteUrl + path
  const isProfile = path === '/' || path === '/about'
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, siteName, type: 'website',
      images: isProfile ? [{
        url: portraitUrl, width: portrait.width, height: portrait.height, alt: siteName,
      }] : undefined,
    },
  }
}
