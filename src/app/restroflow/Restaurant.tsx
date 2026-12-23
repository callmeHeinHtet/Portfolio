'use client'

import { useState } from 'react'
import Image from 'next/image'
import { FiArrowLeft } from 'react-icons/fi'
import { Front, steps } from './Cover'
import { ProjectShot } from '@/data/projects'
import s from './restaurant.module.css'

const captions = [
  'Waiters can see which tables are free and open an order with a tap.',
  'The kitchen gets a timed ticket for each table and marks dishes ready for pickup.',
  'Managers can check sales by hour, order volume and which dishes sold best.',
  'Guests can open their karaoke tab with a room PIN and order from the room.',
]

export default function Restaurant({ login, screens }: { login: string; screens: ProjectShot[] }) {
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState(0)
  return (
    <main className={s.page}>
      <Front login={login} step={step} advance={() => setStep((step + 1) % steps)} />
      <section id="screens" className={s.screens}>
        <h2>Inside RestroFlow</h2>
        <div role="group" aria-label="App screens">
          {screens.map(({ label }, i) => (
            <button type="button" key={label} aria-pressed={i === selected}
              onClick={() => setSelected(i)}>{label}</button>
          ))}
        </div>
        <figure>
          <figcaption aria-live="polite">{captions[selected]}</figcaption>
          <Image src={'/' + screens[selected].src} width={1440} height={900}
            alt={screens[selected].label + ' screen with sample data'} sizes="(max-width: 1100px) 90vw, 1000px" />
        </figure>
        <a href="/#projects"><FiArrowLeft /> Back to Hein’s portfolio</a>
      </section>
    </main>
  )
}
