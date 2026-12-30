import Image from 'next/image'
import { FiArrowUpRight, FiArrowRight, FiDownload, FiMail, FiMapPin } from 'react-icons/fi'
import Flower from '@/components/Flower'
import Signature from '@/components/Signature'
import { ProfileData } from '@/components/StructuredData'
import { badges, googleSkillsProfile } from '@/data/badges'
import { githubUrl, himalayasUrl, linkedinUrl } from '@/data/contact'
import { studyPath } from '@/data/projects'
import { pageMetadata, portrait, siteName } from '@/lib/site'
import styles from './page.module.css'

export const metadata = pageMetadata(
  '/about',
  'About Hein Htet Soe | Full-stack Developer in Bangkok',
  'Meet Hein Htet Soe, a Rangsit University graduate and full-stack developer in Bangkok who built RestroFlow and the booking system for Aung Naing Thu Hotel.',
)

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <ProfileData path="/about" />
      <header className={styles.header}>
        <a className="wordmark" href="/" aria-label="Hein Htet Soe, home"><Signature /></a>
        <nav aria-label="Portfolio">
          <a href="/#projects">Work</a>
          <a href="/about" aria-current="page">About</a>
          <a className="pill" href="/#contact"><FiMail aria-hidden /> Contact</a>
        </nav>
      </header>
      <main>
        <section className={styles.hero} aria-labelledby="name">
          <div>
            <p className={styles.hello}>Hello, I’m</p>
            <h1 id="name">Hein Htet <span>Soe<svg viewBox="0 0 160 20" aria-hidden>
              <path d="M4 15Q62 1 155 7Q88 9 53 17" />
            </svg></span></h1>
            <p className={styles.lead}>I’m a <strong>full-stack developer</strong> based in Bangkok, Thailand. I build web and mobile apps for hotel and restaurant teams.</p>
            <p>At <a href="https://aungnaingthuhotel.com/">Aung Naing Thu Hotel</a> in Myanmar, a guest can order lunch next door and pay for it at checkout. I built the hotel’s booking system and RestroFlow, the restaurant’s point-of-sale system, to make that work.</p>
            <div className={styles.actions}>
              <a className="pill primary" href="/resume.pdf" download>Download résumé <FiDownload aria-hidden /></a>
              <a href="/#projects">See my work <FiArrowRight aria-hidden /></a>
            </div>
          </div>
          <figure className={styles.photo}>
            <Image {...portrait} alt={siteName} unoptimized priority />
            <figcaption><FiMapPin aria-hidden /> Bangkok, Thailand</figcaption>
            <Flower className={styles.flower} />
          </figure>
        </section>

        <section className={styles.chapter}>
          <h2>Experience</h2>
          <div>
            <h3>Freelance full-stack developer</h3>
            <p className={styles.place}>Aung Naing Thu Hotel · Pyapon, Myanmar</p>
            <p>One of the hardest parts of connecting a 47-room hotel to a restaurant was deciding what to do when the Wi-Fi dropped. A waiter might tap again after a charge had already reached reception. I made it safe to retry without adding a second charge to the room.</p>
            <div className={styles.links}>
              <a href={studyPath('aung-naing-thu-hotel')}>Hotel booking system <FiArrowRight aria-hidden /></a>
              <a href={studyPath('restroflow')}>RestroFlow <FiArrowRight aria-hidden /></a>
            </div>
            <h3>Software engineering intern</h3>
            <p className={styles.place}>TBS Marketing · August to December 2025</p>
            <p>I built tools that let the team draft articles, edit images and publish to WordPress from their CRM. I also automated plugin updates across more than 2,000 WordPress sites.</p>
          </div>
        </section>

        <section className={styles.chapter}>
          <h2>Education</h2>
          <div>
            <h3>Rangsit University</h3>
            <p className={styles.place}>Bachelor’s degree in Information and Communication Technology · 2026</p>
            <p>My <a href={studyPath('rsu-library')}>RSU Library project</a> helps students ask questions in Thai or English. The assistant remembers the previous question, so students can follow up without starting over.</p>
            <h3>AWS and Google Cloud badges</h3>
            <ul className={styles.badges}>
              {badges.map(badge => (
                <li key={badge.url}>
                  <a href={badge.url} aria-label={badge.detailsOnly ? `${badge.title} (badge details)` : undefined}>
                    {badge.sticker && <Image src={badge.sticker} alt="" width={46} height={46} unoptimized />}
                    {badge.title} <FiArrowUpRight aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <footer className={styles.chapter}>
        <h2>Find me</h2>
        <div className={styles.links}>
          <a href={githubUrl}>GitHub <FiArrowUpRight aria-hidden /></a>
          <a href={linkedinUrl}>LinkedIn <FiArrowUpRight aria-hidden /></a>
          <a href={googleSkillsProfile}>Google Skills <FiArrowUpRight aria-hidden /></a>
          <a href={himalayasUrl}>Himalayas <FiArrowUpRight aria-hidden /></a>
        </div>
      </footer>
    </div>
  )
}
