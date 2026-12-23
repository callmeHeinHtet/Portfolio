'use client'

import { useEffect, useRef } from 'react'
import { drawCat } from '../rooftops/art'
import styles from '../Profile.module.css'

export default function HiddenCat() {
  const cat = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const context = cat.current?.getContext('2d')
    if (context) drawCat(context, 0, 21, 0, 'idle')
  }, [])

  return (
    <button className={styles.cat} type="button" aria-label="Play Rooftop Rush" aria-haspopup="dialog"
      data-play-control="" onClick={() => window.dispatchEvent(new Event('playground:arcade'))}>
      <canvas ref={cat} width="25" height="22" aria-hidden />
    </button>
  )
}
