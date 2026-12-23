import type { Metadata } from 'next'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource-variable/caveat/wght.css'
import '@fontsource/jersey-10/latin.css'
import './globals.css'

const title = 'Hein Htet Soe | Full-stack Developer in Bangkok'
const description = 'Play a rooftop runner, make a beat and explore the web and mobile apps I build for restaurants, hotels and friends.'

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: 'Hein Htet Soe' }],
  openGraph: { title, description, type: 'website' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
