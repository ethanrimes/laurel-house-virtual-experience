import { material, shade, pi } from './mesh.mjs'
import { at, times, sides, hydrangeas, candle, books, topiary, bowl } from './boutique.mjs'
import { twinSconce, gardenArch } from './bistro.mjs'
import { archWindow } from './windows.mjs'
import { stack, porcelainLamp, hallSconce } from './hall.mjs'
import { plate, POWDER } from './restrooms.mjs'
import { runner, feature, joinery, wainscot, hallBase, hallRail } from './millwork.mjs'

// The Welcome Gallery: a broad, daylit promenade. Rugs, ceiling bays and
// seating break its length into rooms, and arched glass looks into the Boutique
// and Bistro. Coordinates here are final, after the plan adjustment in rooms.js.
export const NORTH = 33.075,
  SOUTH = 35.525,
  CENTER = 34.3
const BAY = 5.4

const white = material('f0eee4', 16),
  marble = material('ffffff', 23),
  oak = material('ab9373', 2),
  brass = material('cbb584', 3),
  velvet = material('5f6b48', 6),
  jute = material('d5d5cf', 6),
  sage = material('bdc3ab', 6),
  glow = material('fff0d4', 4),
  porcelain = material('f8f5ee')

// Slim oak console with a marble top, brass feet and an open lower shelf.
function console_(x, kind) {
  const F = at(x, NORTH),
    w = 1.45,
    top = 0.86
  F.solid(0, 0.22, w, 0.38)
  F.box(0, 0.22, top - 0.0175, w, 0.38, 0.035, marble)
  F.box(0, 0.22, top - 0.08, w - 0.07, 0.32, 0.09, oak)
  F.box(0, 0.22, 0.2, w - 0.1, 0.3, 0.03, oak)
  for (const s of sides) {
    for (const t of sides) {
      F.lathe(s * (w / 2 - 0.07), 0.22 + t * 0.125, 0.06, [[0.017, 0], [0.026, 0.68]], oak, 12)
      F.lathe(s * (w / 2 - 0.07), 0.22 + t * 0.125, 0, [[0.013, 0], [0.018, 0.062]], brass, 12)
    }
    F.ball(s * 0.32, 0.385, top - 0.08, 0.012, 0.012, 0.012, brass, 8)
  }
  const m = kind % 2 ? -1 : 1
  hydrangeas(F, m * 0.36, 0.22, top, 0.72, 9)
  // White porcelain lamp, with two framed prints and brass sconces above.
  stack(F, 0, 0.002, { z: 1.5, reach: 0.72 })
  porcelainLamp(F, m * -0.44, 0.22, top)
  const z = books(F, m * -0.08, 0.23, top, 2, { rot: 0.08, w: 0.26 }) ?? top + 0.07
  candle(F, m * -0.08, 0.23, z, 0.032, 0.09)
  F.lathe(0, 0.22, 0.215, bowl(0.17), porcelain, 28)
  books(F, 0.42, 0.22, 0.215, 3, { w: 0.28 })
  books(F, -0.42, 0.22, 0.215, 2, { w: 0.28 })
}
// A slender neoclassical leg: a square block with a brass rosette, a turned collar, a
// fluted taper and a small brass foot.
function flutedLeg(F, u, v, top, s) {
  F.box(u, v, top - 0.03, 0.054, 0.054, 0.062, oak)
  F.ball(u, v + s * 0.027, top - 0.03, 0.014, 0.006, 0.014, brass, 14)
  F.lathe(u, v, top - 0.088, [[0.016, 0], [0.024, 0.005], [0.024, 0.012], [0.017, 0.016], [0.021, 0.027]], oak, 20)
  const z1 = top - 0.086,
    z0 = 0.034
  F.sheet(64, 5, (i, j) => {
    const a = i * 2 * pi,
      r = (0.0125 + 0.0095 * j) * (1 - 0.13 * Math.abs(Math.cos(a * 5)))
    return [u + Math.cos(a) * r, v + Math.sin(a) * r, z0 + (z1 - z0) * j]
  }, oak, (i) => [Math.cos(i * 2 * pi), Math.sin(i * 2 * pi), 0])
  F.lathe(u, v, 0, [[0.009, 0], [0.015, 0.006], [0.0165, 0.016], [0.0125, 0.026], [0.0145, 0.03], [0.0145, 0.036], [0, 0.036]], brass, 18)
}
// Tufted bench in the Bistro's green velvet, on a moulded wood frame with fluted legs.
function bench(x, w = 1.36) {
  const F = at(x, SOUTH, pi)
  F.solid(0, 0.32, w, 0.44)
  F.box(0, 0.32, 0.326, w - 0.03, 0.41, 0.04, shade(velvet, 0.82))
  F.box(0, 0.32, 0.281, w - 0.05, 0.4, 0.05, oak)
  F.box(0, 0.32, 0.257, w - 0.035, 0.415, 0.009, oak)
  F.box(0, 0.32, 0.305, w - 0.028, 0.422, 0.008, brass)
  times(4, (i) => F.padded((i - 1.5) * (w / 4), 0.32, 0.4, w / 4 + 0.004, 0.44, 0.13, velvet, 0, 0.3))
  for (const s of sides) for (const t of sides) {
    flutedLeg(F, s * (w / 2 - 0.05), 0.32 + t * 0.178, 0.307, t)
  }
}
const rug = (x) => runner(at(x, CENTER), 0, 0, 4.5, 1.42)
function drum(x, z = 3.12, r = 0.3) {
  const F = at(x, CENTER)
  F.lathe(0, 0, 3.86, [[0.07, 0], [0.07, 0.012], [0.02, 0.03]], brass, 20)
  F.tube(0, 0, (z + 3.87) / 2, 0.008, 3.87 - z, brass, 0.008, 8)
  F.lathe(0, 0, z - 0.14, [[0, 0.004], [r * 0.97, 0.004], [r, 0], [r * 0.93, 0.28], [0, 0.281]], glow, 36)
  for (const [h, k] of [[-0.142, 1.012], [0.132, 0.942]]) F.lathe(0, 0, z + h, [[r * k, 0], [r * k + 0.004, 0.003], [r * k + 0.002, 0.014], [r * k * 0.97, 0.014]], brass, 36)
  F.light(0, 0, z - 0.22, 5.6, 6)
}
function endWall(x, turn, daylight, styled) {
  const F = at(x, CENTER, turn)
  F.box(0, 0.09, 1.72, SOUTH - NORTH, 0.2, 3.44, joinery)
  const half = (SOUTH - NORTH) / 2
  hallBase(F, -half, half, 0.19)
  wainscot(F, -0.95, 0.95, 0.19, 0.555)
  for (const s of sides) {
    const [p, q] = s < 0 ? [-half, -0.95] : [0.95, half]
    wainscot(F, p, q, 0.19)
    hallRail(F, p, q, 0.19)
  }
  const W = at(x - Math.sin(turn) * 0.19, CENTER, turn)
  if (daylight) archWindow(W, daylight, { half: 0.88, base: 0.62, spring: 2.18, rise: 0.88 })
  else gardenArch(W, material('f5f5f0', 21), { half: 0.88, base: 0.62, spring: 2.18, rise: 0.88, rows: 7 })
  W.box(0, 0.07, 0.575, 2.0, 0.17, 0.04, material('ffffff', 17))
  if (daylight) W.light(0, 0.5, 2.1, 8.7, 6.8, 1)
  else W.light(0, 0.9, 2.5, 2, 4.4)
  if (!styled) return
  // Round table with a tall arrangement: the view at the end of the walk.
  W.solid(0, 0.62, 0.66, 0.66)
  W.lathe(0, 0.62, 0, [[0.25, 0], [0.25, 0.02], [0.05, 0.07], [0.036, 0.12], [0.036, 0.6], [0.09, 0.68], [0.09, 0.7]], brass, 28)
  W.lathe(0, 0.62, 0.7, [[0, 0], [0.33, 0], [0.336, 0.012], [0.33, 0.032], [0.2, 0.032], [0, 0.032]], marble, 44)
  hydrangeas(W, 0, 0.62, 0.732, 0.95, 11)
  for (const s of sides) {
    W.solid(s * 0.94, 0.33, 0.36, 0.36)
    topiary(W, s * 0.94, 0.33, 0, 2.6)
  }
}

export function gallery({ daylight }) {
  times(10, (i) => {
    const x = i < 9 ? BAY * (i + 0.5) : 50.4
    // One long runner passes the Salon doorway without a break.
    if (i < 8) rug(x)
    else if (i === 8) runner(at(47.7, CENTER), 0, 0, 8.1, 1.42)
    drum(x)
    if (!i) return
    // Shallow beams mark each bay without narrowing the walk.
    const F = at(BAY * i, CENTER)
    F.box(0, 0, 3.8, 0.3, SOUTH - NORTH, 0.2, white)
    F.box(0, 0, 3.725, 0.2, SOUTH - NORTH, 0.07, white)
  })
  ;[4.4, 10.2, 21.6, 33.35, 42.6, 49.9].forEach(console_)
  for (const x of [2.2, 7.03, 18.95, 27, 33.35]) bench(x)
  bench(46.25, 1.9)
  const north = at(27, NORTH)
  for (const x of [13.4, 19.2, 31.2]) twinSconce(north, x - 27)
  const south = at(27, SOUTH, pi)
  plate(at(27, NORTH - 0.08), (POWDER[0] + POWDER[1]) / 2 - 27, 'Powder Room')
  for (const x of [4.6, 9.4, 39.2, 50]) twinSconce(south, 27 - x)
  for (const x of [2.2, 7.03, 18.95, 27]) stack(south, 27 - x, 0.002, { z: 1.4 })
  // Across from the Salon doorway: a broad landscape above a bench, between sconces.
  feature(south, 'art', 27 - 46.25, 0.02, 2.14, 1.5, 3.1)
  south.box(27 - 46.25, 0.022, 2.295, 1.98, 0.03, 1.47, material('ffffff', 10))
  for (const [k, t, d, col] of [[0, 0.03, 0.05, brass], [0.028, 0.036, 0.07, shade(brass, 0.82)], [0.056, 0.024, 0.055, brass]])
    for (const s of sides) {
      south.box(27 - 46.25 + s * (0.99 + k), d / 2, 2.295, t, d, 1.47 + 2 * k + t, col)
      south.box(27 - 46.25, d / 2, 2.295 + s * (0.735 + k), 1.98 + 2 * k, d, t, col)
    }
  for (const s of sides) hallSconce(south, 27 - 46.25 + s * 1.36, 0.002)
  south.light(27 - 46.25, 0.8, 2.7, 0.7, 2.4)
  endWall(0.075, -pi / 2, daylight, true)
  // The Scullery passes behind the other end, so it has a mirror in the same arch, not a window.
  endWall(52.125, pi / 2, null, false)
}
