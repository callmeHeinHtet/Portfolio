import type { Metadata } from 'next'
import { siteName, siteUrl } from '@/lib/site'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource-variable/caveat/wght.css'
import '@fontsource/jersey-10/latin.css'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  authors: [{ name: siteName, url: siteUrl + '/about' }],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
