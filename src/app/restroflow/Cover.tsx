import Image from 'next/image'
import { FiArrowDown, FiArrowRight, FiArrowUpRight, FiMinus, FiPlus, FiRotateCcw } from 'react-icons/fi'
import '@fontsource-variable/fraunces/full.css'
import s from './restaurant.module.css'

export const menu = [
  { name: 'Shan noodles', price: 5000, quantity: 2, drawing: 'noodles' },
  { name: 'Tea leaf salad', price: 4000, quantity: 1 },
  { name: 'Lime soda', price: 2000, quantity: 1, drawing: 'soda' },
]

export const stages = [
  { status: 'Sample order', note: 'Lunch for two at Aung Naing Thu Hotel.', next: 'Send to kitchen' },
  { status: 'Cooking', note: 'The kitchen has your ticket. Mark it ready when the dishes are done.', next: 'Mark ready' },
  { status: 'Ready to serve', note: 'Lunch is ready. The guests want to pay at hotel checkout.', next: 'Charge room 204' },
  { status: 'On the hotel bill', note: 'Table 08 is free. The meal is on the guest’s room bill.', next: 'Settle at checkout' },
  { status: 'Paid', note: 'Checkout complete. The hotel and restaurant both show the bill as paid.', next: 'Start again' },
]

type Order = {
  login: string
  step: number
  quantities: number[]
  change: (index: number, delta: number) => void
  advance: () => void
}

const format = new Intl.NumberFormat('en-US')
export const maxQuantity = 9

function Mark() {
  return (
    <svg viewBox="0 0 52 36" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
      <path d="M12 25a17 17 0 1 1 34 0M5 25h44l-4 6H10zM28 7V4m-2-1h5M19 19q1-4 5-5M3 18h4m-1-6h5" />
    </svg>
  )
}

// The gallery uses the same receipt, with plain text in place of interactive controls.
export function Front({ order }: { order?: Order }) {
  const Frame = order ? 'div' : 'span'
  const Nav = order ? 'nav' : 'span'
  const Title = order ? 'h1' : 'span'
  const quantities = order?.quantities ?? menu.map(item => item.quantity)
  const step = order?.step ?? 0
  const { status, note, next } = stages[step]
  const last = step === stages.length - 1
  const total = menu.reduce((sum, item, i) => sum + item.price * quantities[i], 0)
  const login = <>Staff sign in <FiArrowUpRight aria-hidden /></>
  const tour = <>App tour <FiArrowDown aria-hidden /></>
  const action = <>{next} {last ? <FiRotateCcw aria-hidden /> : <FiArrowRight aria-hidden />}</>

  return (
    <Frame className={order ? s.landing : s.thumbnail}>
      <Nav className={s.header}>
        <span className={s.logo}><Mark />RestroFlow</span>
        <span className={s.tag}>Restaurant &amp; KTV POS</span>
        {order ? <>
          <a href="#screens">{tour}</a>
          <a className={s.back} href="/#projects">Portfolio</a>
          <a className={s.login} href={order.login} target="_blank" rel="noreferrer">{login}</a>
        </> : <>
          <span>{tour}</span><span>Portfolio</span><span className={s.login}>{login}</span>
        </>}
      </Nav>
      <Frame className={s.table}>
        {menu.map(({ drawing, name }, i) => {
          if (!drawing) return null
          const art = <>
            <Image src={'/images/rf-' + drawing + '.svg'} unoptimized priority={!!order}
              width={drawing === 'noodles' ? 360 : 300} height={360} alt="" />
            <span>{name} {!step && <FiPlus aria-hidden />}</span>
          </>
          const className = s.dish + ' ' + (drawing === 'noodles' ? s.noodles : s.soda)
          return order && !step ? (
            <button key={name} type="button" className={className} aria-label={'Add ' + name}
              disabled={quantities[i] === maxQuantity} onClick={() => order.change(i, 1)}>{art}</button>
          ) : <span key={name} className={className} aria-hidden>{art}</span>
        })}
        <Frame className={s.paper}>
          <Frame className={s.ticket}>
            <Frame aria-live={order ? 'polite' : undefined} aria-atomic="true">
              <span key={step} className={s.status} data-paid={last}>{status}</span>
              <Title className={s.heading}>
                {step < 3 ? 'Table ' : 'Room '}
                <span>{step < 3 ? '08' : '204'}
                  <svg aria-hidden viewBox="0 0 140 100" preserveAspectRatio="none">
                    <path d="M106 9C60 2 -2 27 5 64C10 91 67 102 109 80C151 58 142 17 103 11C78 7 40 16 23 33" />
                  </svg>
                </span>
              </Title>
              <span className={s.note}>{note}</span>
            </Frame>
            <span className={s.items}>
              {menu.map(({ name, price }, i) => {
                const qty = quantities[i]
                if (step && !qty) return null
                return (
                  <span key={name} className={s.line}>
                    {step ? <span>{qty} ×</span> : (
                      <span className={s.quantity}>
                        {order ? <button type="button" aria-label={'Decrease ' + name} disabled={!qty}
                          onClick={() => order.change(i, -1)}><FiMinus /></button> : <span><FiMinus /></span>}
                        {qty}
                        {order ? <button type="button" aria-label={'Increase ' + name} disabled={qty === maxQuantity}
                          onClick={() => order.change(i, 1)}><FiPlus /></button> : <span><FiPlus /></span>}
                      </span>
                    )}
                    <span>{name}</span>
                    <span>{format.format(qty * price)}</span>
                  </span>
                )
              })}
            </span>
            <span className={s.total} aria-live={order ? 'polite' : undefined} aria-atomic="true">
              <span>Total</span>
              <span>{format.format(total)} Ks</span>
            </span>
            {order ? <button type="button" className={s.submit} disabled={!total}
              onClick={order.advance}>{total ? action : 'Add an item to continue'}</button>
              : <span className={s.submit}>{action}</span>}
            <span className={s.bottom}>
              <span className={s.barcode} aria-hidden />
              <span>Demo only<br />No real charges</span>
            </span>
          </Frame>
        </Frame>
      </Frame>
    </Frame>
  )
}

export default function RestroFlowCover() {
  return <Front />
}
