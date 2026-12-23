'use client'

import Image from 'next/image'
import { useState } from 'react'
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi'
import type { ProjectShot } from '@/data/projects'
import { Front, maxQuantity, menu, stages } from './Cover'
import s from './restaurant.module.css'

const areas = [
  ['Dining room', 'Pick a free table and take an order. If the Wi-Fi drops, the waiter’s device saves the ticket until it reconnects.'],
  ['Kitchen', 'The kitchen sees each table’s dishes and wait time. When a cook marks a dish ready, the waiter gets the signal.'],
  ['Dashboard', 'The owner can follow hourly sales and see which dishes are selling during the lunch rush.'],
  ['Karaoke', 'Guests enter their room PIN to order drinks and snacks. The cashier can add their karaoke time to the same bill.'],
]

const initial = menu.map(item => item.quantity)

export default function Restaurant({ login, screens }: { login: string; screens: ProjectShot[] }) {
  const [step, setStep] = useState(0)
  const [quantities, setQuantities] = useState(initial)
  const [selected, setSelected] = useState(0)

  function change(index: number, delta: number) {
    setQuantities(current => current.map((qty, i) =>
      i === index ? Math.max(0, Math.min(maxQuantity, qty + delta)) : qty
    ))
  }

  function advance() {
    if (step === stages.length - 1) {
      setQuantities(initial)
      setStep(0)
    } else {
      setStep(step + 1)
    }
  }

  return (
    <main className={s.page}>
      <Front order={{ login, step, quantities, change, advance }} />
      <section id="screens" className={s.screens}>
        <div>
          <h2>Inside RestroFlow</h2>
          <p>At Aung Naing Thu Hotel in Pyapon, guests can put lunch and karaoke on their room bill and pay at checkout.</p>
        </div>
        <div role="group" aria-label="App screens" className={s.choices}>
          {screens.map(({ label }, i) => (
            <button type="button" key={label} aria-pressed={i === selected} onClick={() => setSelected(i)}>
              <span>0{i + 1}</span> {areas[i][0]} <FiArrowRight aria-hidden />
            </button>
          ))}
        </div>
        <figure>
          <Image src={'/' + screens[selected].src} width={1440} height={900}
            alt={screens[selected].label + ' screen with sample data'} sizes="(max-width: 900px) 94vw, 790px" />
          <figcaption aria-live="polite">{areas[selected][1]}</figcaption>
        </figure>
        <a href="/#projects"><FiArrowLeft aria-hidden /> Back to Hein’s portfolio</a>
      </section>
    </main>
  )
}
