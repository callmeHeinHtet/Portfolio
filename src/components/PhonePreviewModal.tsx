'use client'

import { useState } from 'react'
import styles from './Work.module.css'

// Shares the case study's native dialog so that the preview and the write-up
// have a single focus boundary and Escape always returns to the gallery.
export default function PhonePreview({ url, title }: { url: string; title: string }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <div className={styles.phone}>
      {!loaded && <span role="status">Loading preview…</span>}
      <iframe
        src={url}
        title={`${title} mobile preview`}
        allow="clipboard-write; camera"
        onLoad={() => setLoaded(true)}
      />
    </div>
  )
}
