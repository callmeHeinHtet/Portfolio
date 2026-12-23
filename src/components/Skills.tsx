'use client'

import { useState } from 'react'
import { FiCpu, FiLayers, FiServer } from 'react-icons/fi'
import DigitDemo from './DigitDemo'
import SpringDemo from './SpringDemo'
import BillDemo from './BillDemo'
import styles from './Skills.module.css'

const demos = [
  {
    field: 'AI', Icon: FiCpu, Demo: DigitDemo, color: '#fff3ab',
    name: 'Can I read your handwriting?',
    prompt: 'Draw a number from 0 to 9. A tiny neural network guesses the digit as you draw. Your handwriting stays on this device.',
    tech: 'Python, NumPy, TypeScript, Canvas',
    notes: 'I trained the model on pen strokes. The browser centers your drawing in a 16 × 16 grid and measures the ink in each cell. The network turns those 256 values into ten scores. The highest one wins, even if you doodle a cat.',
  },
  {
    field: 'Frontend', Icon: FiLayers, Demo: SpringDemo, color: '#dbe3ff',
    name: 'Put a little spring in it.',
    prompt: 'Grab the flower, pull it across the grid and let go. Turn up the bounce and try again.',
    tech: 'React, SVG, Web Animations API',
    notes: 'I track the pointer relative to the center of the grid. On release, a damped spring calculates the return path. The slider controls how quickly the motion loses energy. With reduced motion enabled, the flower snaps home.',
  },
  {
    field: 'Backend', Icon: FiServer, Demo: BillDemo, color: '#cfefdd',
    name: 'Where does the last satang go?',
    prompt: 'Split ฿100 between three people. The amounts still have to add up to exactly ฿100. Change either number and check the server’s response.',
    tech: 'Next.js, TypeScript, REST',
    notes: 'My API validates the amount and converts it into whole satang before dividing. If the shares leave a remainder, the first people each take one extra satang. Open the API response on the receipt to see the exact amounts.',
  },
]

export default function Skills() {
  const [index, setIndex] = useState(0)
  const { Demo, color, name, prompt, tech, notes } = demos[index]

  return (
    <section className={`chapter ${styles.chapter}`} id="skills">
      <div className="wrap">
        <div className={styles.heading}>
          <h2 className="section-title">Skill playground</h2>
          <div className={styles.switcher} role="group" aria-label="Choose a skill demo">
            {demos.map(({ field, Icon }, i) => (
              <button type="button" key={field} aria-pressed={i === index} onClick={() => setIndex(i)}>
                <Icon aria-hidden />{field}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.playground} key={name}>
          <div className={styles.explainer}>
            <h3 aria-live="polite">{name}</h3>
            <p>{prompt}</p>
            <p className={styles.tech}>{tech}</p>
            <details>
              <summary>Under the hood</summary>
              <p>{notes}</p>
            </details>
          </div>
          <div className={styles.demo} style={{ backgroundColor: color }}>
            <Demo />
          </div>
        </div>
      </div>
    </section>
  )
}
