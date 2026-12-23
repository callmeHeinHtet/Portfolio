'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FiMinus, FiPlus } from 'react-icons/fi'
import styles from './BillDemo.module.css'

type Split = { totalSatang: number; sharesSatang: number[] }
type State = { loading?: boolean; error?: string; split?: Split }

function money(satang: number) {
  const fraction = satang % 100
  return `฿${((satang - fraction) / 100).toLocaleString('en-US')}.${String(fraction).padStart(2, '0')}`
}

export default function BillDemo() {
  const [amount, setAmount] = useState('100.00')
  const [people, setPeople] = useState(3)
  const [{ split, loading, error }, setState] = useState<State>({})
  const request = useRef<AbortController>()

  useEffect(() => () => {
    request.current?.abort()
    request.current = undefined
  }, [])

  function reset() {
    request.current?.abort()
    request.current = undefined
    setState({})
  }

  function step(delta: number) {
    reset()
    setPeople(count => Math.max(2, Math.min(8, count + delta)))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (loading) return
    const controller = new AbortController()
    request.current = controller
    const timer = setTimeout(() => controller.abort(), 10000)
    setState({ loading: true })
    try {
      const response = await fetch('/api/split', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, people }),
        signal: controller.signal,
      })
      const result = await response.json()
      if (request.current !== controller) return
      if (!response.ok || !Array.isArray(result.sharesSatang)) {
        setState({ error: typeof result.error === 'string' ? result.error : 'Could not split this bill. Please try again.' })
      } else {
        setState({ split: result })
      }
    } catch {
      if (request.current === controller) {
        setState({ error: 'Couldn’t reach the server. Check your connection and try again.' })
      }
    } finally {
      clearTimeout(timer)
      if (request.current === controller) request.current = undefined
    }
  }

  return (
    <form className={styles.receipt} onSubmit={submit} aria-label="Split a bill">
      <div className={styles.heading}>
        <strong>Split a bill</strong>
        <svg aria-hidden width="48" height="38" viewBox="0 0 48 38" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M6 18C8 2 30-3 39 10c9 13-4 26-18 25C9 34 3 26 6 18Z" />
          <path d="m17 15 .8-4m11 5 .9-4M14 21c4 7 12 8 18 2" />
        </svg>
      </div>
      <label className={styles.row}>
        Bill total
        <span className={styles.amount}>
          <span aria-hidden>฿</span>
          <input required inputMode="decimal" autoComplete="off" value={amount}
            aria-label="Bill total in baht"
            onChange={event => { reset(); setAmount(event.target.value) }} />
        </span>
      </label>
      <div className={styles.row}>
        People
        <div className={styles.stepper}>
          <button type="button" disabled={people === 2} onClick={() => step(-1)} aria-label="Fewer people">
            <FiMinus aria-hidden />
          </button>
          <output aria-label="Number of people">{people}</output>
          <button type="button" disabled={people === 8} onClick={() => step(1)} aria-label="More people">
            <FiPlus aria-hidden />
          </button>
        </div>
      </div>
      <button className={styles.submit} disabled={loading} type="submit">
        {loading ? 'Splitting…' : 'Split'}
      </button>
      <div aria-live="polite">
        {error && <p className={styles.error}>{error}</p>}
        {split && (
          <div className={styles.result}>
            {Array.from(new Set(split.sharesSatang)).map(share => {
              const count = split.sharesSatang.filter(value => value === share).length
              return (
                <div className={styles.row} key={share}>
                  {count === 1 ? '1 person' : `${count} people`}
                  <span>{money(share)}{count > 1 && ' each'}</span>
                </div>
              )
            })}
            <strong className={styles.row}>Total <span>{money(split.totalSatang)}</span></strong>
          </div>
        )}
      </div>
      {split && (
        <details className={styles.response}>
          <summary>API response</summary>
          <pre>{JSON.stringify(split, null, 2)}</pre>
        </details>
      )}
    </form>
  )
}
