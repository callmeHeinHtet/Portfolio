import { grooves, voices } from './kit'

export default function BeatDeckCover() {
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"
      style={{ display: 'block', width: '100%', height: '100%', fontFamily: 'var(--display)', background: '#234440' }}>
      <g transform="rotate(-4 400 250)" fill="#232520" fontWeight="800">
        <rect x="71" y="75" width="670" height="382" rx="21" fill="#0004" />
        <rect x="65" y="65" width="670" height="382" rx="21" fill="#9a998e" />
        <rect x="65" y="56" width="670" height="382" rx="21" fill="#eae6d7" stroke="#fff" strokeWidth="2" />
        <circle cx="116" cy="107" r="20" fill="#ff5a2e" />
        <text x="147" y="123" fontStyle="italic" fontSize="46" letterSpacing="-3">Beat Deck</text>
        <text x="352" y="122" fontSize="18">BD-16</text>
        {Array.from({ length: 5 }, (_, i) => (
          <path key={i} d={'M560 ' + (91 + i * 8) + 'h145'} stroke="#242520" strokeWidth="4" strokeDasharray="4 4" />
        ))}
        <path d="M95 143H705M95 201H705" stroke="currentColor" strokeWidth="2" />
        <rect x="96" y="155" width="75" height="34" rx="6" fill="#ff5a2e" />
        <path d="M112 165v14l12-7Z" />
        <text x="129" y="178" fontSize="16">Play</text>
        <rect x="184" y="155" width="88" height="34" rx="6" />
        <text x="194" y="179" fontSize="23" fontFamily="monospace" fill="#ffb22e">116<tspan fontSize="12"> BPM</tspan></text>
        <path d="M284 172h128" stroke="#242520" strokeWidth="5" />
        <circle cx="341" cy="172" r="10" />
        <rect x="429" y="155" width="148" height="34" rx="6" fill="#fffdf2" stroke="#222" />
        <text x="450" y="177" fontSize="16">Night drive ▾</text>
        <rect x="591" y="155" width="113" height="34" rx="6" />
        <text x="608" y="178" fontSize="16" fill="white">Save WAV</text>
        {voices.map(({ name, color }, v) => (
          <g transform={'translate(95 ' + (232 + 30 * v) + ')'} key={name}>
            <rect width="5" height="24" fill={color} />
            <text x="11" y="17" fontSize="14">{name}</text>
            {grooves[0].rows[v].split('').map((hit, i) => (
              <g key={i} transform={'translate(' + (69 + i * 34) + ')'}>
                {v === 0 && <text x="15" y="-8" fontSize="11" textAnchor="middle">{i + 1}</text>}
                <rect y="2" width="30" height="24" rx="5" />
                <rect width="30" height="23" rx="5" fill={hit === 'x' ? color : i % 4 ? '#393a38' : '#53544f'} stroke="#242520" />
                <rect x="11" y="5" width="8" height="3" rx="1.5" fill={hit === 'x' ? '#fff' : '#191917'} />
              </g>
            ))}
          </g>
        ))}
      </g>
    </svg>
  )
}
