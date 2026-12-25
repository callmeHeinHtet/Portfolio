import type { ReactNode } from 'react'
import styles from './ProjectArtwork.module.css'

function Studio() {
  return (
    <>
      <g className={styles.record}>
        <circle r="139" cy="6" fill="#10251f" />
        <circle r="139" fill="#151817" stroke="#111" strokeWidth="2" />
        {[56, 63, 68, 76, 83, 88, 100, 105, 113, 120, 128, 135].map(r =>
          <circle key={r} r={r} fill="none" stroke="#414440" strokeWidth="1.6" />)}
        <path d="M0 0l135 21-12 40ZM0 0l57 125-42 11Z" fill="#dfefda" opacity=".13" />
        <circle r="47" fill="#ff6533" />
        <circle r="39" stroke="#24241e" strokeWidth="2" />
        <path d="M-24 24h48m-41 6h34" stroke="#25251e" strokeWidth="3" />
        <circle r="6" fill="#151817" />
      </g>
      <g fill="none" strokeWidth="10">
        <path d="M622 49C505 125 664 272 558 352Q503 391 448 375" stroke="#162926" strokeWidth="15" />
        <path d="M622 47C505 123 664 270 558 350Q503 389 448 373" stroke="#ff6b39" />
        <path d="M621 45C504 121 663 268 557 348Q502 387 447 371" stroke="#ffb35a" strokeWidth="2" />
      </g>
      <g transform="translate(445 373) rotate(-2)" stroke="#121917" strokeWidth="2.6" strokeLinejoin="round">
        <path d="M-59-5h-41l-5 2-9-1-5 4 5 4 9-1 5 2h41Z" fill="#ffce5f" />
        <path d="M-101-5v10M-81-5v10M-67-5v10" strokeWidth="4" />
        <path d="M-61-11H-6V-7H12V7H-6V11H-61Z" fill="#232522" />
        <path d="M-57-6h46M-49 2v7m7-7v7m7-7v7m7-7v7m7-7v7" stroke="#777769" />
        <path d="M-55-10v21" stroke="#ff6533" strokeWidth="5" />
      </g>
    </>
  )
}

function Library() {
  return (
    <>
      <g transform="translate(-28 107) rotate(-21)" stroke="#251c24" strokeWidth="3">
        <rect width="327" height="302" fill="#fffbde" rx="5" />
        <path d="M0 46H327M0 53H327M52 0V302" stroke="#d93974" strokeWidth="2" />
        {[84, 117, 150, 183, 216, 249, 282].map(y =>
          <path key={y} d={`M0 ${y}H327`} stroke="#4098b0" strokeWidth="1.5" />)}
        <path d="M20 14v21m6-21v21m10-21v21m6-21v21m22-21v21m17-21v21m14-21v21m8-21v21m15-21v21" />
        <path d="M31 14v21m41-21v21m16-21v21m22-21v21" strokeWidth="6" />
      </g>
      <g stroke="#16191c" strokeWidth="3" strokeLinejoin="round" transform="rotate(-15 508 257)">
        <path d="M304 244h272v116H304Z" fill="#222" />
        <path d="M304 265h258q-11 31 0 78H304Z" fill="#fff8e9" />
        <path d="M304 254h269q16 0 16-17v-67H304Z" fill="#ffce28" />
        <path d="M315 276H550m-194 10h194m-200 32h202m-63 12h61" strokeWidth="1.5" />
        <path className={styles.ribbon} d="M459 300h37v85l-19-16-18 16Z" fill="#fa3283" />
      </g>
      <g transform="translate(559 47) rotate(19) scale(.83)" stroke="#251c24" strokeWidth="3" strokeLinejoin="round">
        <circle r="48" fill="#ffe526" />
        <circle r="40" strokeDasharray="3 3" />
        <path d="M-27-12Q-12-14 0-7 13-14 27-12v29Q10 14 0 20-14 13-27 17Z" fill="#00c8e7" />
        <path d="M-22-21Q-9-21 0-13 9-21 22-21V10Q10 8 0 17-10 8-22 10ZM0-13v30" fill="#fffdf1" />
      </g>
    </>
  )
}

function Postcard() {
  return (
    <>
      <g transform="translate(52 56) rotate(8)">
        <rect width="325" height="243" x="5" y="7" fill="#5f2417" opacity=".4" />
        <rect width="325" height="243" fill="#fff3db" />
        <rect x="13" y="13" width="299" height="210" fill="#fbcd8c" />
        <circle cx="88" cy="79" r="45" fill="#f4582c" />
        <path fill="#886248" d="M13 84l37 38 66-39 36 14 83-42v104H13Z" />
        <path fill="#283735" d="M13 99l44 40 34-14 30 1 22-14 78-6v54H13Z" />
        <path fill="#759e91" d="M13 156h235v67H13Z" />
        <path stroke="#f8d6a0" strokeWidth="3" d="M13 159h101m26 0h64m-118 8h43m-70 9h44m-30 11h47m-64 14h43m-56-17h18m27 27h-8" />
        <path fill="#ffeed1" d="M145 166l-22-5 22-35Zm4-34 11 32h-11Z" />
        <path d="M121 166h46l-6 6h-33Z" fill="#ad3c22" />
      </g>
      <g className={styles.tag} stroke="#201f1b" strokeWidth="2.5">
        <path d="M-64 55-30 0H30L64 55V214L30 262H-30L-64 214Z" fill="#252620" />
        <path d="M-55 57-25 9H25L55 57V211L25 253H-25L-55 211Z" stroke="#fbdfae" />
        <circle r="13" cy="29" fill="#f6b251" />
        <circle r="7" cy="29" fill="#a34324" />
        <path d="M0 31C-46-53 20-98 17-154M0 31Q-18-108 41-154" strokeWidth="6" strokeLinecap="round" />
        <g stroke="#fbe0ae" strokeWidth="3" strokeLinecap="round">
          <path d="M-30 107h60m-55-6a25 25 0 0 1 50 0ZM0 76v-8m-4 0h8" />
          <path d="M-36 124H36m-72 62H36" strokeWidth="1.4" />
        </g>
        <text textAnchor="middle" y="172" fontSize="45" fill="#fff3da" stroke="none" fontFamily="Georgia, serif">204</text>
        <path d="M0 201q2 12 13 14-11 1-13 14-2-13-13-14 11-2 13-14" fill="#f96936" />
      </g>
    </>
  )
}

function TableSetting() {
  return (
    <g stroke="#29251c" strokeWidth="3" strokeLinejoin="round">
      <circle r="175" cx="310" cy="210" fill="#293b30" opacity=".24" stroke="none" />
      <circle r="175" cx="304" cy="200" fill="#fff9e7" />
      <circle r="160" cx="304" cy="200" stroke="#f46739" strokeWidth="6" />
      <circle r="145" cx="304" cy="200" stroke="#f46739" strokeWidth="2" />
      <circle r="124" cx="304" cy="200" fill="#f4e6c9" stroke="#dfd1b2" />
      <g fill="#fff9e7" transform="rotate(-9 75 171)">
        <path d="M60 53H66L68 108H72L74 52H80L82 108H86L88 52H94Q105 127 83 132L89 274Q89 294 77 294T65 274L71 132Q49 127 60 53Z" />
      </g>
      <g transform="rotate(9 518 197)" fill="#fff9e7">
        <path d="M506 202q-14-2-13-13 7-109 26-127 7-6 7 4l5 274q-9 17-23 0Z" />
        <path d="M498 193h27m-10 10v126" strokeWidth="2" />
      </g>
      {[[171, 84, -18], [443, 290, 13], [485, 340, -12]].map(([x, y, angle]) =>
        <g key={x} className={styles.coin} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <circle cy="5" r="34" fill="#c76a22" />
          <circle r="34" fill="#ffd237" />
          <circle r="27" stroke="#cb7425" strokeWidth="2" />
          <path d="M-12-15H3C16-15 16 0 3 0H-9M3 0C17 0 17 16 3 16H-12M-9-15V16M0-21V22" strokeWidth="4" />
        </g>
      )}
    </g>
  )
}

const artwork = {
  'Beat Deck': { scene: Studio, theme: styles.studio },
  'RSU Library': { scene: Library, theme: styles.library },
  'STAY/': { scene: Postcard, theme: styles.stay },
  Splitr: { scene: TableSetting, theme: styles.splitr },
}

export default function ProjectArtwork({ title, children }: { title: string; children: ReactNode }) {
  const art = artwork[title as keyof typeof artwork]
  if (!art) return <>{children}</>
  const { scene: Scene, theme } = art
  return (
    <div className={`${styles.scene} ${theme}`}>
      <svg viewBox="0 0 608 400" fill="none" aria-hidden="true" className={styles.drawing}>
        <Scene />
      </svg>
      {children}
    </div>
  )
}
