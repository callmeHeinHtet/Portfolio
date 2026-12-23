import Image from 'next/image'
import { FiArrowDown, FiArrowRight, FiArrowUpRight } from 'react-icons/fi'
import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import s from './restaurant.module.css'

type Actions = {
  login: string
  showOrder: () => void
  chooseScreen: (index: number) => void
}

export const areas = ['Dining room', 'Kitchen', 'Dashboard', 'Karaoke']

// The portfolio card uses the same hero at desktop proportions, without nested links.
export function Front({ actions }: { actions?: Actions }) {
  const Frame = actions ? 'div' : 'span'
  const Nav = actions ? 'nav' : 'span'
  const Title = actions ? 'h1' : 'span'
  const signIn = <>Staff sign in <FiArrowUpRight aria-hidden /></>
  const order = <>Try an order <FiArrowRight aria-hidden /></>
  const screens = <>See the app <FiArrowDown aria-hidden /></>

  return (
    <Frame className={actions ? s.landing : s.thumbnail}>
      <Nav className={s.header}>
        <span className={s.logo}>RestroFlow <span>Pyapon</span></span>
        <span className={s.links}>
          {areas.map((area, index) => actions ?
            <a key={area} href="#screens" onClick={() => actions.chooseScreen(index)}>{area}</a> :
            <span key={area}>{area}</span>
          )}
        </span>
        {actions ? <>
          <a href="/#projects" className={s.back}>Portfolio</a>
          <a href={actions.login} target="_blank" rel="noreferrer" className={s.primary}>{signIn}</a>
        </> : <>
          <span className={s.back}>Portfolio</span>
          <span className={s.primary}>{signIn}</span>
        </>}
      </Nav>

      <Frame className={s.layout}>
        <Frame>
          <span className={s.label}>Restaurant &amp; KTV POS</span>
          <Title className={s.title}>From table<br />to room,<br /><em>one bill.</em></Title>
          <span className={s.description}>
            Send orders to the kitchen and charge meals and karaoke to a guest’s room.
          </span>
          <span className={s.actions}>
            {actions ? <>
              <button type="button" className={s.primary} aria-haspopup="dialog" onClick={actions.showOrder}>{order}</button>
              <a href="#screens" className={s.secondary}>{screens}</a>
            </> : <>
              <span className={s.primary}>{order}</span><span className={s.secondary}>{screens}</span>
            </>}
          </span>
        </Frame>
        <span className={s.plate}>
          <span className={s.photo}>
            <Image src="/images/rf-dining.webp" alt={actions ? 'The Aung Naing Thu restaurant in Pyapon' : ''}
              fill priority={!!actions} sizes={actions ? '(max-width: 900px) 92vw, 520px' : '(max-width: 760px) 40vw, 360px'} />
            <span>Aung Naing Thu · Pyapon</span>
          </span>
        </span>
      </Frame>
    </Frame>
  )
}

export default function RestroFlowCover() {
  return <Front />
}
