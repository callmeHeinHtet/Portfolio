import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, leap } from '../src/components/play/buddyMotion.ts'

const world = { left: 30, right: 950, top: 90, y: 790, ledges: [] }
const player = () => ({ x: 200, y: 150, facing: 1, vx: 0, vy: 0, support: null, sliding: false })
const step = 1 / 150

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
