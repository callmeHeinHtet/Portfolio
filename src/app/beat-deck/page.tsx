import { pageMetadata } from '@/lib/site'
import Deck from './Deck'

export const metadata = pageMetadata(
  '/beat-deck',
  'Beat Deck by Hein Htet Soe | Browser Drum Machine',
  'Make a beat in your browser with six synthesized drums, then download a seamless WAV loop.',
)

export default function Page() {
  return <Deck />
}
