import { steps, stepTime } from './kit'

// Both live playback and WAV rendering use this same kit. Generate one reusable
// noise source per context, with a fixed seed so exports match live playback.
export function makeKit(ctx: BaseAudioContext) {
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .3), ctx.sampleRate)
  const channel = noise.getChannelData(0)
  let seed = 71
  for (let i = 0; i < channel.length; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0
    channel[i] = seed / 2147483648
  }

  function envelope(at: number, level: number, duration: number) {
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(level, at + .002)
    gain.gain.exponentialRampToValueAtTime(.0001, at + duration)
    gain.connect(ctx.destination)
    return gain
  }

  function tone(at: number, start: number, end: number, level: number, duration: number) {
    const osc = ctx.createOscillator()
    osc.frequency.setValueAtTime(start, at)
    osc.frequency.exponentialRampToValueAtTime(end, at + duration * .23)
    osc.connect(envelope(at, level, duration))
    osc.start(at)
    osc.stop(at + duration)
  }

  function hiss(at: number, highpass: number, level: number, duration: number) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = highpass
    source.connect(filter).connect(envelope(at, level, duration))
    source.start(at, 0, duration)
  }

  return [
    (t: number) => tone(t, 160, 45, .46, .44),
    (t: number) => { tone(t, 240, 142, .18, .14); hiss(t, 1500, .25, .24) },
    (t: number) => hiss(t, 7600, .16, .09),
    (t: number) => { for (const offset of [0, .013, .026]) hiss(t + offset, 950, .2, offset ? .16 : .05) },
    (t: number) => tone(t, 190, 102, .32, .38),
    (t: number) => { tone(t, 1020, 900, .13, .067); tone(t, 1620, 1540, .12, .045) },
  ]
}

export function playStep(kit: ReturnType<typeof makeKit>, rows: string[], step: number, time: number) {
  rows.forEach((row, i) => { if (row[step] === 'x') kit[i](time) })
}

export async function saveLoop(rows: string[], bpm: number) {
  const rate = 44100
  const frames = Math.round(rate * stepTime(bpm) * steps)
  // Warm up a full bar so tails from the last beat wrap into the first.
  const ctx = new OfflineAudioContext(1, frames * 2, rate)
  const kit = makeKit(ctx)
  for (let i = 0; i < steps * 2; i++) playStep(kit, rows, i % steps, i * frames / (rate * steps))
  const samples = (await ctx.startRendering()).getChannelData(0).subarray(frames)
  const wav = new DataView(new ArrayBuffer(44 + frames * 2))
  function label(offset: number, text: string) {
    for (let i = 0; i < text.length; i++) wav.setUint8(offset + i, text.charCodeAt(i))
  }
  label(0, 'RIFF')
  wav.setUint32(4, wav.byteLength - 8, true)
  label(8, 'WAVEfmt ')
  wav.setUint32(16, 16, true)
  wav.setUint16(20, 1, true)
  wav.setUint16(22, 1, true)
  wav.setUint32(24, rate, true)
  wav.setUint32(28, rate * 2, true)
  wav.setUint16(32, 2, true)
  wav.setUint16(34, 16, true)
  label(36, 'data')
  wav.setUint32(40, frames * 2, true)
  samples.forEach((s, i) => wav.setInt16(44 + 2 * i, Math.round(32767 * Math.max(-1, Math.min(1, s))), true))
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))
  link.download = 'beat-deck-' + bpm + 'bpm.wav'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
