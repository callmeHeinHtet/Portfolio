'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { FiArrowRight, FiArrowUpRight, FiCheck, FiGithub, FiMinus, FiPlus, FiRefreshCw, FiRotateCcw, FiWifi, FiWifiOff } from 'react-icons/fi'
import { menu } from '@/app/restroflow/Cover'
import { githubUrl } from '@/data/contact'
import type { Project } from '@/data/projects'
import s from './Room204.module.css'

type Side = NonNullable<Project['featured']>['theme']
type Bill = { sunday: number; attempts: number; charges: Record<string, number> }
const weekday = 50_000
const step = 5_000
const lunch = { id: 'RF-08', amount: menu.reduce((sum, item) => sum + item.quantity * item.price, 0) }
const format = new Intl.NumberFormat('en-US')
const price = (amount: number) => format.format(amount) + ' Ks'
const initial: Bill = { sunday: 60_000, attempts: 0, charges: {} }

const Stay = createContext<{ bill: Bill; update: (next: Bill) => void } | null>(null)

export function Room204Code() {
  return (
    <a className={s.source} href={`${githubUrl}/room-204`} target="_blank" rel="noopener noreferrer" data-play-control="">
      <FiGithub aria-hidden /> Room 204 code &amp; 7 tests <FiArrowUpRight aria-hidden />
    </a>
  )
}

// The two case studies share one bill for the lifetime of this page.
export function SampleStay({ children }: { children: ReactNode }) {
  const [bill, update] = useState(initial)
  return <Stay.Provider value={{ bill, update }}>{children}</Stay.Provider>
}

export default function Room204({ start, inline = false }: { start: Side; inline?: boolean }) {
  const [side, setSide] = useState(start)
  const stay = useContext(Stay)
  if (!stay) throw new Error('Room 204 needs a sample stay')
  const { bill, update } = stay
  const hotel = side === 'hotel'
  const { sunday, attempts, charges } = bill
  const meal = charges[lunch.id]
  const total = weekday * 2 + sunday + (meal ?? 0)

  function sendLunch() {
    // The first request reaches the hotel but its reply is lost. A retry uses the same ID.
    update({
      ...bill,
      attempts: attempts + 1,
      charges: meal === undefined ? { ...charges, [lunch.id]: lunch.amount } : charges,
    })
  }

  const reset = (
    <button type="button" className={s.reset} aria-label="Reset Room 204 demo" onClick={() => update(initial)}>
      <FiRotateCcw aria-hidden /> Reset
    </button>
  )
  const rate = (
    <div className={s.rate}>
      <button type="button" aria-label="Decrease Sunday rate by 5,000 Ks" disabled={sunday <= step}
        onClick={() => update({ ...bill, sunday: sunday - step })}><FiMinus aria-hidden /></button>
      <span>{price(sunday)}</span>
      <button type="button" aria-label="Increase Sunday rate by 5,000 Ks" disabled={sunday >= 100_000}
        onClick={() => update({ ...bill, sunday: sunday + step })}><FiPlus aria-hidden /></button>
    </div>
  )
  const send = (
    <button type="button" className={s.send} onClick={sendLunch}>
      {!attempts ? <>Charge room 204 <FiArrowRight aria-hidden /></>
        : <>{attempts === 1 ? 'Reconnect & retry' : 'Retry same order'} <FiRefreshCw aria-hidden /></>}
    </button>
  )

  if (inline) return (
    <div className={s.slip} data-play-control="" role="group"
      aria-label={hotel ? 'Try a nightly rate change' : 'Try a Wi-Fi drop'}>
      <div className={s.stub}>
        <span>Room 204</span> Sample bill {reset}
      </div>
      {hotel ? (
        <>
          <div className={s.item}>Friday &amp; Saturday <span>{price(weekday)} each</span></div>
          <div className={s.item}>Sunday {rate}</div>
          {meal && <div className={s.item}>Lunch · {lunch.id} <span>{price(meal)}</span></div>}
        </>
      ) : (
        <>
          <div className={s.outcome} role="status" aria-atomic="true">
            {!attempts ? <><FiWifi aria-hidden /> Send a {price(lunch.amount)} lunch to the hotel and see what happens when Wi-Fi drops.</>
              : attempts === 1 ? <><FiWifiOff aria-hidden /> Wi-Fi dropped. The hotel added lunch to the bill, but the till missed the reply.</>
              : <><FiCheck aria-hidden /> {attempts} attempts, one {price(meal)} charge. The hotel recognized order {lunch.id}.</>}
          </div>
          {send}
        </>
      )}
      <div className={s.balance} aria-live={hotel ? 'polite' : 'off'} aria-atomic="true">
        {meal ? '3 nights + lunch' : '3 nights'} <strong key={total}>{price(total)}</strong>
      </div>
    </div>
  )

  return (
    <section className={s.demo} data-side={side} aria-label="Room 204 billing demo">
      <div className={s.controls}>
        <div className={s.switcher} role="group" aria-label="Room 204 demo controls">
          <button type="button" aria-pressed={hotel} onClick={() => setSide('hotel')}>Hotel</button>
          <button type="button" aria-pressed={!hotel} onClick={() => setSide('restaurant')}>RestroFlow</button>
          {reset}
        </div>

        {hotel ? (
          <>
            <h4>Change Sunday’s rate</h4>
            <div className={s.note}>Friday and Saturday stay at {price(weekday)} each.</div>
            {rate}
          </>
        ) : (
          <>
            <div role="status" aria-atomic="true">
              <h4>
                {!attempts ? <><FiWifi aria-hidden /> Table 08</>
                  : attempts === 1 ? <><FiWifiOff aria-hidden /> Wi-Fi dropped</>
                  : <><FiCheck aria-hidden /> One charge</>}
              </h4>
              <div className={s.note}>
                {!attempts ? <>Send a {price(lunch.amount)} lunch to Room 204. Wi-Fi will cut out before the reply.</>
                  : attempts === 1 ? <>The hotel posted {lunch.id}, but the till missed the confirmation.</>
                  : <>{attempts} attempts. The hotel recognized {lunch.id} and billed lunch just once.</>}
              </div>
            </div>
            {send}
          </>
        )}
      </div>
      <div className={s.paper}>
        <div className={s.receipt}>
          <div className={s.room}>Room 204 <span>Sample bill</span></div>
          <dl className={s.lines} aria-live="polite" aria-atomic="true">
            <div><dt>Friday</dt><dd>{price(weekday)}</dd></div>
            <div><dt>Saturday</dt><dd>{price(weekday)}</dd></div>
            <div data-current={hotel}><dt>Sunday</dt><dd>{price(sunday)}</dd></div>
            <div data-current={!hotel}><dt>Lunch · {lunch.id}</dt><dd>{meal ? price(meal) : '—'}</dd></div>
            <div className={s.total}><dt>Total</dt><dd key={total}>{price(total)}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}
