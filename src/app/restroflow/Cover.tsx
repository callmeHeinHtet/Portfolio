import Image from 'next/image'
import { FiArrowDown, FiArrowRight, FiArrowUpRight, FiRotateCcw } from 'react-icons/fi'
import { PiBellRinging, PiCallBell } from 'react-icons/pi'
import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import s from './restaurant.module.css'

const service = [
  ['Table 08', 'New order', 'Try an order', ''],
  ['Kitchen • 08', 'Cooking', 'Mark ready', 'A waiter sent table 8’s ticket to the kitchen. The chef can mark it ready for service.'],
  ['Table 08', 'Ready', 'Charge room 204', 'The meal is ready. The guest would like to pay for it at hotel checkout.'],
  ['Room 204', 'On room', 'Settle at checkout', 'The hotel now has the charge on room 204. The table is free for the next party.'],
  ['Room 204', 'Paid', 'Start again', 'Checkout settled the open bill. Both the restaurant and the hotel show it as paid.'],
]

export const steps = service.length

// The thumbnail and full-size page use identical markup and the same type scale.
export function Front({ step, advance, login }: { step: number; advance?: () => void; login?: string }) {
  const [table, stamp, action, text] = service[step]
  const title = <>One bill,<br />from table<br /><em>to room.</em></>
  const icon = step === steps - 1 ? <FiRotateCcw /> : <FiArrowRight />
  return (
    <span className={advance ? s.landing : s.thumbnail}>
      <span className={s.hero}>
        <span className={s.header}>
          <span className={s.logo}><PiCallBell aria-hidden />RestroFlow</span>
          {advance ? <>
            <a href="#screens">App screens</a>
            <a href="/#projects">Portfolio</a>
            <a href={login} target="_blank" rel="noreferrer" className={s.login}>Staff sign in <FiArrowUpRight /></a>
          </> : <>
            <span>App screens</span><span>Portfolio</span>
            <span className={s.login}>Staff sign in <FiArrowUpRight /></span>
          </>}
        </span>
        <span className={s.layout}>
          <span className={s.copy}>
            <span className={s.type}>Restaurant &amp; KTV POS</span>
            {advance ? <h1 className={s.headline}>{title}</h1> : <span className={s.headline}>{title}</span>}
            <span className={s.description} aria-live="polite">
              {text || 'Take orders, run the kitchen and add meals or karaoke to a guest’s hotel bill.'}
            </span>
            <span className={s.actions}>
              {advance ? <>
                <button type="button" className={s.action} onClick={advance}>{action} {icon}</button>
                {step ? <span className={s.hint}>Sample only · No charges</span>
                  : <a href="#screens">See the app <FiArrowDown /></a>}
              </> : <>
                <span className={s.action}>{action} {icon}</span><span>See the app <FiArrowDown /></span>
              </>}
            </span>
          </span>
          <span className={s.picture}>
            <Image src="/images/rf-dining.webp" alt={advance ? 'Aung Naing Thu restaurant dining room in Pyapon' : ''}
              priority={!!advance} fill sizes={advance ? '(max-width: 700px) 82vw, 44vw' : '360px'} />
            <span key={step} className={s.receipt}>
              <span className={s.receiptTitle}>{table} <PiBellRinging /></span>
              <span>2 × Shan noodles <b>10,000</b></span>
              <span>1 × Tea leaf salad <b>4,000</b></span>
              <span>1 × Lime soda <b>2,000</b></span>
              <strong>Total <b>16,000 Ks</b></strong>
              <span className={s.stamp}>{stamp}</span>
            </span>
          </span>
        </span>
      </span>
    </span>
  )
}

export default function RestroFlowCover() {
  return <Front step={0} />
}
