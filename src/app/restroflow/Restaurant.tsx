'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { FiArrowLeft, FiArrowRight, FiRotateCcw, FiX } from 'react-icons/fi'
import type { ProjectShot } from '@/data/projects'
import { areas, Front } from './Cover'
import s from './restaurant.module.css'

const captions = [
  'Check which tables are free and open an order with a tap.',
  'See how long each table has been waiting and mark dishes ready for pickup.',
  'Check sales by hour, count orders and see which dishes sold best.',
  'Guests can open their karaoke tab with a room PIN and order from the room.',
]

const service = [
  ['Table 08', 'New order', 'Send to kitchen', 'The guests have ordered lunch. Check the ticket before sending it to the kitchen.'],
  ['Table 08', 'Cooking', 'Mark ready', 'The kitchen has the ticket. Mark the dishes ready when the chef finishes cooking.'],
  ['Table 08', 'Ready', 'Charge room 204', 'Lunch is ready. The guests would like to pay for it at hotel checkout.'],
  ['Room 204', 'Room charge', 'Settle at checkout', 'The meal is on the hotel bill. Table 8 is free for the next party.'],
  ['Room 204', 'Paid', 'Start again', 'The guests have checked out. Both the restaurant and the hotel show the bill as paid.'],
]

export default function Restaurant({ login, screens }: { login: string; screens: ProjectShot[] }) {
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState(0)
  const ticket = useRef<HTMLDialogElement>(null)
  const [place, status, action, detail] = service[step]
  const last = step === service.length - 1

  return (
    <main className={s.page}>
      <Front actions={{ login, chooseScreen: setSelected, showOrder: () => ticket.current?.showModal() }} />

      <section id="screens" className={s.screens}>
        <h2>Inside <em>RestroFlow.</em></h2>
        <div role="group" aria-label="App screens" className={s.choices}>
          {screens.map(({ label }, i) => (
            <button type="button" key={label} aria-pressed={i === selected}
              onClick={() => setSelected(i)}>{areas[i]}</button>
          ))}
        </div>
        <figure>
          <figcaption aria-live="polite">{captions[selected]}</figcaption>
          <div className={s.plate}>
            <Image src={'/' + screens[selected].src} width={1440} height={900}
              alt={screens[selected].label + ' screen with sample data'} sizes="(max-width: 1100px) 90vw, 1000px" />
          </div>
        </figure>
        <a href="/#projects"><FiArrowLeft aria-hidden /> Back to Hein’s portfolio</a>
      </section>

      <dialog className={s.ticket} ref={ticket} aria-labelledby="order-title"
        onClick={event => { if (event.currentTarget === event.target) ticket.current?.close() }}
        onClose={() => setStep(0)}>
        <article>
          <header>
            <h2 id="order-title">Sample order</h2>
            <button type="button" aria-label="Close sample order" onClick={() => ticket.current?.close()}><FiX /></button>
          </header>
          <div aria-live="polite" aria-atomic="true">
            <h3>{place} <em>{status}</em></h3>
            <p>{detail}</p>
          </div>
          <dl>
            <div><dt>2 × Shan noodles</dt><dd>10,000</dd></div>
            <div><dt>1 × Tea leaf salad</dt><dd>4,000</dd></div>
            <div><dt>1 × Lime soda</dt><dd>2,000</dd></div>
            <div><dt>Total</dt><dd>16,000 Ks</dd></div>
          </dl>
          <button type="button" className={s.primary} onClick={() => setStep(last ? 0 : step + 1)}>
            {action} {last ? <FiRotateCcw aria-hidden /> : <FiArrowRight aria-hidden />}
          </button>
          <small>This demo sends no orders or charges.</small>
        </article>
      </dialog>
    </main>
  )
}
