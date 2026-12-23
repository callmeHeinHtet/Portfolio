import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, leap } from '../src/components/play/buddyMotion.ts'
import { createSpeech } from '../src/components/play/buddySpeech.ts'

const world = { left: 30, right: 950, top: 90, y: 790, ledges: [] }
const player = () => ({ x: 200, y: 150, facing: 1, vx: 0, vy: 0, support: null, sliding: false })
const step = 1 / 150

test('speech stays readable, leaves quiet gaps and skips recent lines', () => {
  for (const pose of ['idle', 'wave', 'held', 'air', 'slide', 'walk']) {
    const speak = createSpeech(0)
    const recent = []
    assert.equal(speak(999, pose, false, false), '')
    for (let time = 1600; time < 200000; time += 13200) {
      const line = speak(time, pose, pose === 'walk', false)
      assert.ok(line && !recent.includes(line))
      recent.unshift(line)
      recent.splice(3)
      assert.equal(speak(time + 3199, 'idle', false, false), line)
      assert.equal(speak(time + 3200, pose, false, false), '')
      assert.equal(speak(time + 8199, pose, false, false), '')
    }
  }
})

test('a nap delays speech and quiet mode interrupts it', () => {
  const speak = createSpeech(0)
  assert.equal(speak(2000, 'sleep', false, false), '')
  assert.ok(speak(4000, 'walk', false, false))
  assert.equal(speak(4200, 'walk', false, true), '')
  assert.equal(speak(4500, 'walk', false, false), '')
  assert.equal(speak(15000, 'walk', false, true), '')
  assert.ok(speak(16000, 'walk', false, false))
})

test('a sustained hover still has a random choice after three greetings', t => {
  let roll = 0
  t.mock.method(Math, 'random', () => roll)
  const greetings = [createSpeech(0), createSpeech(0)]
  for (const speak of greetings) {
    for (const time of [1600, 14800, 28000]) {
      speak(time, 'wave', false, false)
      speak(time + 3200, 'wave', false, false)
    }
  }
  const first = greetings[0](41200, 'wave', false, false)
  roll = .99
  assert.notEqual(greetings[1](41200, 'wave', false, false), first)
})

test('a line supports Hein until it is erased', () => {
  const b = player()
  const bridge = [[{ x: 110, y: 340 }, { x: 460, y: 340 }]]
  for (let i = 0; i < 250; i++) advance(b, world, bridge, 0, step)
  assert.equal(b.support, 'ink')
  assert.ok(Math.abs(b.y - 340) < 4)
  for (let i = 0; i < 200; i++) advance(b, world, [], 0, step)
  assert.equal(b.y, world.y)
})

test('gravity carries him down a drawn ramp without walking', () => {
  const b = player()
  const slope = [[{ x: 20, y: 180 }, { x: 900, y: 650 }]]
  for (let i = 0; i < 140; i++) advance(b, world, slope, 0, step)
  assert.equal(b.sliding, true)
  assert.ok(b.x > 280 && b.y > 300)
})

test('a fast throw cannot escape a hand-drawn box', () => {
  const box = [[{ x: 100, y: 100 }, { x: 480, y: 100 }, { x: 480, y: 520 },
    { x: 100, y: 520 }, { x: 100, y: 100 }]]
  for (const vx of [-1350, 1350]) {
    for (const vy of [-1250, 0, 1250]) {
      const b = { ...player(), y: 300, vx, vy }
      for (let i = 0; i < 400; i++) {
        advance(b, world, box, b.facing * 86, step)
        assert.ok(b.x > 100 && b.x < 480 && b.y > 100 && b.y < 520)
      }
    }
  }
})

test('a leap lands on the project card and walking off drops him', () => {
  const card = { left: 310, right: 490, y: 340 }
  const scene = { ...world, ledges: [card] }
  const b = { ...player(), y: 540 }
  leap(b, scene, card)
  for (let i = 0; i < 160 && !b.support; i++) advance(b, scene, [], 0, step)
  assert.equal(b.support, card)
  for (let i = 0; i < 200; i++) advance(b, scene, [], 210, step)
  assert.ok(b.x > card.right && b.y > card.y)
})
