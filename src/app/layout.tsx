import type { Metadata } from 'next'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource-variable/caveat/wght.css'
import '@fontsource/jersey-10/latin.css'
import './globals.css'
import Navbar from '@/components/Navbar'

const title = 'Hein Htet Soe | Full-stack Developer in Bangkok'
const description = 'Try interactive demos of my frontend, backend and AI work, then explore the web and mobile apps I build.'

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: 'Hein Htet Soe' }],
  openGraph: { title, description, type: 'website' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#skills">Skip to skills</a>
        <Navbar />
        {children}
      </body>
    </html>
  )
}
