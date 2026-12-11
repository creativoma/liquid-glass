import { describe, it, expect } from 'vitest'
import { createRefractionMap, type RefractionMap } from './refractionMap'

/**
 * Where feDisplacementMap will sample from, in px relative to (x, y),
 * following the SVG spec: scale * (channel / 255 - 0.5)
 */
const offsetAt = (map: RefractionMap, x: number, y: number) => {
  const i = (y * map.width + x) * 4
  const decode = (channel: number) => map.scale * (channel / 255 - 0.5)
  return { x: decode(map.pixels[i]), y: decode(map.pixels[i + 1]) }
}

const card = { width: 200, height: 120, radius: 24, strength: 1 }

describe('createRefractionMap', () => {
  it('leaves the centre of the glass undistorted', () => {
    const offset = offsetAt(createRefractionMap(card), 100, 60)
    expect(offset.x).toBeCloseTo(0, 0)
    expect(offset.y).toBeCloseTo(0, 0)
  })

  it('bends the left rim towards the centre', () => {
    const offset = offsetAt(createRefractionMap(card), 1, 60)
    expect(offset.x).toBeGreaterThan(8)
    expect(offset.y).toBeCloseTo(0, 0)
  })

  it('bends every rim by the same amount, always inwards', () => {
    const map = createRefractionMap(card)
    const left = offsetAt(map, 1, 60).x
    expect(offsetAt(map, 198, 60).x).toBeCloseTo(-left, 0)
    const top = offsetAt(map, 100, 1).y
    expect(top).toBeGreaterThan(8)
    expect(offsetAt(map, 100, 118).y).toBeCloseTo(-top, 0)
  })

  it('bends less the further from the edge', () => {
    const map = createRefractionMap(card)
    expect(offsetAt(map, 1, 60).x).toBeGreaterThan(offsetAt(map, 10, 60).x)
    expect(offsetAt(map, 40, 60).x).toBeCloseTo(0, 0)
  })

  it('bends diagonally along a rounded corner', () => {
    const offset = offsetAt(createRefractionMap(card), 9, 9)
    expect(offset.x).toBeGreaterThan(3)
    expect(offset.y).toBeCloseTo(offset.x, 0)
  })

  it('ignores pixels outside the rounded corner', () => {
    const offset = offsetAt(createRefractionMap(card), 0, 0)
    expect(offset.x).toBeCloseTo(0, 0)
    expect(offset.y).toBeCloseTo(0, 0)
  })

  it('bends proportionally to the strength', () => {
    const full = offsetAt(createRefractionMap(card), 1, 60).x
    const half = offsetAt(
      createRefractionMap({ ...card, strength: 0.5 }),
      1,
      60
    ).x
    expect(half).toBeCloseTo(full / 2, 0)
  })

  it.each([
    [-1, 0],
    [7, 1],
  ])('clamps a strength of %s to %s', (given, clamped) => {
    expect(createRefractionMap({ ...card, strength: given }).pixels).toEqual(
      createRefractionMap({ ...card, strength: clamped }).pixels
    )
  })
})
