import Image from 'next/image'
import { FiArrowUpRight, FiDownload } from 'react-icons/fi'
import Timeline from './Timeline'
import styles from './Profile.module.css'

const skills = [
  ['Frontend', 'React, Next.js, TypeScript, Tailwind CSS, Framer Motion'],
  ['Backend', 'Node.js, Python, Django, REST APIs, PostgreSQL'],
  ['Mobile & design', 'Flutter, Dart, Figma, UI design'],
  ['Tools', 'Git, Docker, Firebase, Vercel, AI integration'],
]

export default function About() {
  return (
    <section id="about" className={`chapter ${styles.about}`}>
      <div className="wrap">
        <div className={styles.profile}>
          <div className={styles.photo}>
            <Image src="/images/profile.webp" alt="Hein Htet Soe" width={800} height={1071}
              sizes="(max-width: 760px) 70vw, 400px" />
            <span>Hein, off screen</span>
          </div>
          <div>
            <h2 className="section-title">About me</h2>
            <p className={styles.bio}>I’m Hein Htet Soe, a full-stack developer in Bangkok studying ICT at Rangsit University.</p>
            <p>I started coding in 2022. These days I work on problems like keeping restaurant orders intact when the Wi-Fi drops, or getting a hotel bill right when the nightly rate changes halfway through a stay.</p>
            <p>I like seeing what a browser can do with sound and graphics. Try making a loop in <a href="/beat-deck">Beat Deck</a> or turning your photo into pixel art in <a href="/pixel-press">Pixel Press</a>.</p>
            <div className={styles.links}>
              <a href="/resume.pdf" download>Download résumé <FiDownload /></a>
              <a href="https://www.testdome.com/certificates/66c7baf2df5441a7b5fddd4e9aa33411" target="_blank" rel="noopener noreferrer">Certificate <FiArrowUpRight /></a>
            </div>
          </div>
        </div>
        <div className={styles.more}>
          <div>
            <h3>My toolkit</h3>
            <dl>{skills.map(([field, tech]) => (
              <div key={field}><dt>{field}</dt><dd>{tech}</dd></div>
            ))}</dl>
          </div>
          <Timeline />
        </div>
      </div>
    </section>
  )
}
