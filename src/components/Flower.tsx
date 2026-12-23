export default function Flower({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 80 80" fill="none">
      <path fill="currentColor" d="M20 23C6 7 31-11 38 14 46-10 69 1 58 22 81 8 87 34 64 38 92 46 75 68 57 55 72 79 45 86 40 64 33 91 10 75 22 57-3 71-5 45 15 40-9 31 3 11 20 23Z"/>
      <g transform="rotate(-11 40 40)">
        <g fill="#fff"><ellipse cx="33" cy="33" rx="2.7" ry="6.2"/><ellipse cx="46" cy="33" rx="2.7" ry="6.2"/></g>
        <path d="M26 44q14 19 28-1" stroke="white" strokeWidth="3.6" strokeLinecap="round"/>
      </g>
    </svg>
  )
}
