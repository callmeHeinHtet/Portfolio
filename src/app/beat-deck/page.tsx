import type { Metadata } from 'next'
import Deck from './Deck'

export const metadata: Metadata = {
  title: 'Beat Deck • Hein Htet Soe',
  description: 'Make a beat in your browser with six synthesized drums, then download a seamless WAV loop.',
}

export default function Page() {
  return <Deck />
}
