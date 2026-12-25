import type { Pose } from './buddyArt'

const thoughts = [
  'Tiny legs. Big plans.',
  'Draw me a ramp?',
  'Has anyone seen my cat?',
  'I live in the margins.',
  'I can walk on ink!',
  'How tall am I in rem?',
  'Bet I can jump that.',
  'Tap me to jump!',
  'Do pixels get hungry?',
  'I hid a game in here.',
  'I coded my own shoes.',
  'Toss me up there!',
  'I need a tiny coffee.',
]

const reactions = {
  wave: ['Hey, you!', 'Nice to meet you!', 'High five!', 'Oh hey, a giant!', 'Your cursor tickles.'],
  held: ['Put me down gently?', 'I trust you…', 'Where are we going?', 'Aim for the letters!', 'Careful with the hair!'],
  air: ['Wheee!', 'Stick the landing…', 'Look, no wings!', 'Did you see that?', 'I can see my desk!'],
  slide: ['No brakes!', 'Faster!', 'What a ride!', 'Again, again!', 'This needs a loop!'],
  ink: ['Nice penmanship!', 'Is this ink dry?', 'You built this for me?', 'I like your bridge.', 'Can you draw stairs?'],
}

export function createSpeech(now: number) {
  const recent: string[] = []
  let line = ''
  let changeAt = now + 1000 + Math.random() * 600

  return (time: number, pose: Pose, onInk: boolean, quiet: boolean) => {
    if (line && (time >= changeAt || quiet)) {
      line = ''
      changeAt = time + 5000 + Math.random() * 5000
    }
    if (!line && time >= changeAt && !quiet && pose !== 'sleep') {
      const pool = pose === 'walk' || pose === 'idle' ? (onInk ? reactions.ink : thoughts) : reactions[pose]
      // Leave at least two choices even if a reaction list gets shorter.
      const skip = recent.slice(0, Math.max(0, pool.length - 2))
      const choices = pool.filter(text => !skip.includes(text))
      line = choices[Math.floor(Math.random() * choices.length)]
      recent.unshift(line)
      if (recent.length > 3) recent.pop()
      changeAt = time + 3200
    }
    return line
  }
}
