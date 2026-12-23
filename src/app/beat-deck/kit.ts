export const voices = [
  { name: 'Kick', key: 'A', color: '#ff623b' },
  { name: 'Snare', key: 'S', color: '#ffb22e' },
  { name: 'Hat', key: 'D', color: '#cedc48' },
  { name: 'Clap', key: 'F', color: '#5bceac' },
  { name: 'Tom', key: 'G', color: '#69baff' },
  { name: 'Rim', key: 'H', color: '#c29aff' },
]

export const grooves = [
  { name: 'Night drive', bpm: 116, rows: [
    'x...x...x...x...', '....x.......x...', '..x...x...x...x.',
    '....x..x....x...', '..........x....x', '.x....x..x...x..',
  ] },
  { name: 'Boom bap', bpm: 88, rows: [
    'x..x......xx....', '....x.......x...', 'x.x.x.x.x.x.x.xx',
    '............x...', '.......x.......x', '......x..x......',
  ] },
  { name: 'Broken circuit', bpm: 138, rows: [
    'x.....x.x.x.....', '....x..x....x..x', 'x.xxx.x.x.xxx.x.',
    '....x.......x...', '...x.....x....x.', '..x..x.....x.x..',
  ] },
  { name: 'Island time', bpm: 102, rows: [
    'x..x..x...x..x..', '....x.......x...', 'x.x.x.x.x.x.x.x.',
    '...x...x...x...x', '..x..x..x......x', '.x....x..x..x...',
  ] },
]

export const steps = 16
export const stepTime = (bpm: number) => 15 / bpm
