import { height, lookout, sunset, width } from './landscape'

function paths() {
  const rows = sunset.map(() => '')
  for (let y = 0; y < height; y++) {
    let x = 0
    while (x < width) {
      const ink = lookout[y * width + x]
      const start = x++
      while (x < width && lookout[y * width + x] === ink) x++
      rows[ink] += `M${start} ${y}H${x}v1H${start}z`
    }
  }
  return rows.map((d, i) => <path key={i} fill={sunset[i]} d={d} />)
}

export default function PixelPressCover() {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 104" preserveAspectRatio="xMidYMid slice"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <g shapeRendering="crispEdges">{paths()}</g>
      <g textAnchor="middle" fill={sunset[0]} stroke={sunset[0]} strokeWidth="2.5"
        style={{ font: '22px "Jersey 10", sans-serif', paintOrder: 'stroke' }}>
        <text x="81" y="26">Pixel Press</text>
        <text x="80" y="24" fill="#fff5d4">Pixel Press</text>
      </g>
    </svg>
  )
}
