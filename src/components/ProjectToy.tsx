'use client'

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { FiBookOpen, FiKey, FiLock, FiPlay, FiPrinter, FiSquare, FiUnlock, FiX } from 'react-icons/fi'
import { TbCoins } from 'react-icons/tb'
import { makeKit, playStep } from '@/app/beat-deck/audio'
import { grooves, steps, stepTime } from '@/app/beat-deck/kit'
import { menu } from '@/app/restroflow/Cover'
import styles from './ProjectToy.module.css'

function Keepsake({ children, label }: { children: ReactNode; label: string }) {
  const grab = useRef<{ id: number; x: number; y: number } | null>(null)

  function move(el: HTMLElement, dx: number, dy: number) {
    const area = el.parentElement!.getBoundingClientRect()
    const box = el.getBoundingClientRect()
    // Let the key and ticket travel off their covers while keeping a handle in reach.
    const x = Math.max(8, Math.min(document.documentElement.clientWidth - box.width - 8, box.left + dx))
    const y = Math.max(document.querySelector('header')?.offsetHeight ?? 0, Math.min(innerHeight - 100, box.top + dy))
    el.style.left = (x - area.left) / area.width * 100 + '%'
    el.style.top = (y - area.top) / area.height * 100 + '%'
  }

  return (
    <span role="group" tabIndex={0} aria-label={label + '. Drag or use the arrow keys to move.'}
      className={styles.keepsake}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        grab.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
      }}
      onPointerMove={event => {
        const point = grab.current
        if (point?.id !== event.pointerId) return
        move(event.currentTarget, event.clientX - point.x, event.clientY - point.y)
        point.x = event.clientX
        point.y = event.clientY
      }}
      onLostPointerCapture={() => { grab.current = null }}
      onKeyDown={event => {
        const direction: Record<string, number[]> = {
          ArrowUp: [0, -12], ArrowLeft: [-12, 0], ArrowDown: [0, 12], ArrowRight: [12, 0],
        }
        const delta = direction[event.key]
        if (!delta) return
        event.preventDefault()
        move(event.currentTarget, delta[0], delta[1])
      }}>
      {children}
    </span>
  )
}

const format = new Intl.NumberFormat('en-US')
const total = menu.reduce((sum, item) => sum + item.price * item.quantity, 0)

function Ticket() {
  return (
    <Keepsake label="Sample restaurant ticket">
      <span className={styles.ticket}>
        <strong>RestroFlow</strong>
        <span>Table 08 · Sample</span>
        {menu.map(({ name, quantity, price }) => (
          <span key={name}>{quantity}× {name}<b>{format.format(quantity * price)}</b></span>
        ))}
        <span>Total<b>{format.format(total)} Ks</b></span>
        <i aria-hidden />
      </span>
    </Keepsake>
  )
}

function RoomKey() {
  return (
    <Keepsake label="Brass key for room 204">
      <svg className={styles.key} viewBox="0 0 148 177" aria-hidden color="#ffc75e" stroke="#241d18" strokeWidth="2.5" strokeLinejoin="round">
        <path fill="#ad762d" d="M92 49a22 22 0 1 1 16 17v24l8 7-8 7v10h14v12h-10v6h11v15H95V70Z"/>
        <path fill="currentColor" d="M92 62a21 21 0 1 1 14 0v26l6 6-6 6v11h14v11h-11v6h11v14H92Z"/>
        <circle cx="99" cy="40" r="8" fill="#fff9ee"/>
        <path d="M97 72v65" stroke="#b57820" strokeLinecap="round" />
        <g transform="rotate(19 57 50)">
          <path fill="currentColor" d="M48 28h18l23 47v48l-24 46H47l-23-46V75Z" />
          <path fill="#151311" d="M51 32h12l22 44v46l-22 42H50l-22-42V76Z"/>
          <circle cx="57" cy="49" r="4" fill="currentColor" stroke="none" />
          <g fill="currentColor" fontFamily="Georgia,serif" stroke="none" textAnchor="middle">
            <text x="57" y="89" fontSize="11" fill="#fff9ee">ROOM</text>
            <text x="57" y="113" fontSize="26" fontWeight="bold">204</text>
            <path fill="#ff534a" d="m57 124 3 6 5 2-5 2-3 7-3-7-5-2 5-2Z"/>
          </g>
        </g>
        <path d="M55 48C23 0 106-14 99 40" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M55 48C23 0 106-14 99 40" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
    </Keepsake>
  )
}

function LoanCard() {
  return (
    <span className={styles.book}>
      <strong>RSU Library</strong>
      <span>The Time Machine</span>
      <small>H. G. Wells</small>
      <b>On loan</b>
    </span>
  )
}

function DigitalKey() {
  return (
    <span className={styles.pass}>
      <strong>STAY<span>/</span></strong>
      <b>204</b>
      <span><FiUnlock aria-hidden /> Unlocked</span>
    </span>
  )
}

function BeatPreview() {
  const button = useRef<HTMLButtonElement>(null)
  const audio = useRef<AudioContext | null>(null)
  const [step, setStep] = useState(-1)
  const [failed, setFailed] = useState(false)
  const playing = step >= 0

  function stop() {
    void audio.current?.close()
    audio.current = null
    setStep(-1)
  }

  function play() {
    setFailed(false)
    try {
      const ctx = new AudioContext()
      audio.current = ctx
      const kit = makeKit(ctx)
      const { rows, bpm } = grooves[0]
      const length = stepTime(bpm)
      const start = ctx.currentTime + .018
      // A two-bar preview runs entirely on the audio clock. The animation only follows it.
      for (let i = 0; i < 2 * steps; i++) playStep(kit, rows, i % steps, start + i * length)
      const update = () => {
        if (audio.current !== ctx) return
        const index = Math.max(0, Math.floor((ctx.currentTime - start) / length))
        if (index >= steps * 2) return stop()
        setStep(index % steps)
        requestAnimationFrame(update)
      }
      void ctx.resume().catch(() => {
        if (audio.current === ctx) { stop(); setFailed(true) }
      })
      update()
    } catch {
      stop()
      setFailed(true)
    }
  }

  useEffect(() => {
    const hidden = () => { if (document.hidden) stop() }
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop() })
    observer.observe(button.current!)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', hidden)
      void audio.current?.close()
      audio.current = null
    }
  }, [])

  return (
    <>
      {playing && (
        <span aria-hidden className={styles.beat} data-playing="">
          <span style={{ left: 20.5 + step * 4.25 + '%' }} />
        </span>
      )}
      <button type="button" ref={button} className={styles.trigger} onClick={playing ? stop : play}>
        {playing ? <FiSquare aria-hidden /> : <FiPlay aria-hidden />}
        {playing ? 'Stop beat' : 'Play beat'}
      </button>
      {failed && <span className={styles.error} role="status">Audio unavailable</span>}
    </>
  )
}

const names = ['Mia', 'Kai']

function SplitCoins() {
  const [owners, setOwners] = useState([0, 0, 0, 0, 1, 1])
  const grab = useRef<{ x: number; y: number; id: number } | null>(null)
  const counts = [0, 0]

  function transfer(index: number) {
    setOwners(previous => previous.map((owner, i) => i === index ? 1 - owner : owner))
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    grab.current = null
    event.currentTarget.style.translate = ''
    event.currentTarget.style.zIndex = ''
  }

  return (
    <span className={styles.split}>
      <strong>Drag or tap a ฿10 coin</strong>
      <span className={styles.board}>
        {names.map((name, owner) => (
          <span className={styles.tray} key={name} aria-live="polite">
            {name} <b>฿{owners.filter(i => i === owner).length * 10}</b>
          </span>
        ))}
        {owners.map((owner, index) => {
          const slot = counts[owner]++
          return (
            <button key={index} type="button" className={styles.coin}
              aria-label={`Move ฿10 from ${names[owner]} to ${names[1 - owner]}`}
              style={{ left: `${owner * 50 + (slot % 3 + .5) * 50 / 3}%`, top: slot < 3 ? '28%' : '63%' }}
              onClick={event => { if (!event.detail) transfer(index) }}
              onPointerDown={event => {
                if (event.button !== 0 || !event.isPrimary) return
                event.currentTarget.setPointerCapture(event.pointerId)
                grab.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
              }}
              onPointerMove={event => {
                const point = grab.current
                if (point?.id !== event.pointerId) return
                event.currentTarget.style.translate = `${event.clientX - point.x}px ${event.clientY - point.y}px`
                event.currentTarget.style.zIndex = '2'
              }}
              onPointerUp={event => {
                const point = grab.current
                if (point?.id !== event.pointerId) return
                const board = event.currentTarget.parentElement!.getBoundingClientRect()
                const tap = Math.hypot(event.clientX - point.x, event.clientY - point.y) < 6
                const inside = event.clientX >= board.left && event.clientX <= board.right &&
                  event.clientY >= board.top && event.clientY <= board.bottom
                const receiver = event.clientX < board.left + board.width / 2 ? 0 : 1
                if (tap || (inside && receiver !== owner)) transfer(index)
                release(event)
              }}
              onLostPointerCapture={release}>
              ฿
            </button>
          )
        })}
      </span>
    </span>
  )
}

const actions = {
  'Aung Naing Thu Hotel': { Icon: FiKey, open: 'Get room key', close: 'Return key', Toy: RoomKey },
  RestroFlow: { Icon: FiPrinter, open: 'Print ticket', close: 'Clear ticket', Toy: Ticket },
  'RSU Library': { Icon: FiBookOpen, open: 'Borrow book', close: 'Return book', Toy: LoanCard },
  'STAY/': { Icon: FiLock, open: 'Unlock room', close: 'Lock room', Toy: DigitalKey },
  Splitr: { Icon: TbCoins, open: 'Split ฿60', close: 'Close split', Toy: SplitCoins },
}

export default function ProjectToy({ title }: { title: string }) {
  const [open, setOpen] = useState(false)
  if (title === 'Beat Deck') {
    return <span className={styles.stage} data-play-control=""><BeatPreview /></span>
  }
  const action = actions[title as keyof typeof actions]
  if (!action) return null
  const { Icon, Toy } = action
  return (
    <span className={styles.stage} data-play-control="">
      <button type="button" className={styles.trigger} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <FiX aria-hidden /> : <Icon aria-hidden />}{open ? action.close : action.open}
      </button>
      {open && <Toy />}
    </span>
  )
}
